import { parse } from 'lossless-json'
import type { paths } from './core-operators'
import { isRecordId } from './operators'
import type { OperatorRecord, OperatorRole, OperatorsSource, ReadPage } from './operators'

type ReadRoute = keyof paths
export type ReadCore = (path: string, signal: AbortSignal) => Promise<Response>

export class OperatorReadError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code)
    this.name = 'OperatorReadError'
  }
}

function malformed(): never {
  throw new OperatorReadError(0, 'invalid_response')
}

function isObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function object(value: unknown): Record<string, unknown> {
  if (!isObject(value)) return malformed()
  return value
}

function text(value: unknown): string {
  if (typeof value !== 'string') return malformed()
  return value
}

function bool(value: unknown): boolean {
  if (typeof value !== 'boolean') return malformed()
  return value
}

function count(value: unknown): number {
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) return malformed()
  return value
}

function id(value: unknown): string {
  if (typeof value !== 'number' && typeof value !== 'bigint') return malformed()
  const result = String(value)
  if (!isRecordId(result)) return malformed()
  return result
}

function timestamp(value: unknown): string {
  const result = text(value)
  if (!Number.isFinite(Date.parse(result))) return malformed()
  return result
}

function operatorRecord(value: unknown): OperatorRecord {
  const row = object(value)
  return {
    id: id(row.id), firstName: text(row.first_name), lastName: text(row.last_name),
    username: text(row.username), email: row.email === null ? null : text(row.email),
    roleId: id(row.role_id), active: bool(row.is_active), superAdmin: bool(row.is_super_admin),
    createdAt: timestamp(row.created_at), updatedAt: timestamp(row.updated_at),
  }
}

function roleRecord(value: unknown): OperatorRole {
  const row = object(value)
  return { id: id(row.id), title: text(row.title) }
}

function page<T>(envelope: Record<string, unknown>, readRecord: (value: unknown) => T): ReadPage<T> {
  if (!Array.isArray(envelope.data)) return malformed()
  const meta = object(envelope.meta)
  return {
    records: envelope.data.map(readRecord), totalItems: count(meta.total_items),
    totalPages: count(meta.total_pages), hasPrev: bool(meta.has_prev), hasNext: bool(meta.has_next),
  }
}

function numericToken(value: string) {
  const number = Number(value)
  return /^-?\d+$/.test(value) && !Number.isSafeInteger(number) ? BigInt(value) : number
}

function requestPath(
  endpoint: ReadRoute,
  options: { id?: string; query?: Record<string, string | number | boolean | null | undefined> },
) {
  const url = endpoint.replace('{id}', () => {
    if (!isRecordId(options.id)) throw new OperatorReadError(400, 'invalid_id')
    return options.id
  })
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(options.query ?? {})) {
    if (value !== undefined && value !== null) query.set(key, String(value))
  }
  return query.size ? `${url}?${query}` : url
}

export function createOperatorsApi(read: ReadCore): OperatorsSource {
  async function request(endpoint: ReadRoute, signal: AbortSignal, options: Parameters<typeof requestPath>[1]) {
    const path = requestPath(endpoint, options)
    let response: Response
    try { response = await read(path, signal) } catch (error) {
      if (signal.aborted) throw error
      throw new OperatorReadError(0, 'connection_failed')
    }

    let envelope: Record<string, unknown>
    try { envelope = object(parse(await response.text(), null, { parseNumber: numericToken })) } catch (error) {
      if (signal.aborted) throw error
      if (!response.ok) throw new OperatorReadError(response.status, '')
      return malformed()
    }
    if (!response.ok || envelope.success !== true) {
      const issue = envelope.error
      const code = isObject(issue) ? issue.message_code : envelope.message_code
      if (response.ok && envelope.success !== false) return malformed()
      throw new OperatorReadError(response.status, typeof code === 'string' ? code : '')
    }
    return envelope
  }

  return {
    async list(criteria, signal) { return page(await request('/admin/users', signal, { query: { ...criteria } }), operatorRecord) },
    async operator(id, signal) { return operatorRecord((await request('/admin/users/{id}', signal, { id })).data) },
    async roles(criteria, signal) { return page(await request('/admin/roles', signal, { query: { ...criteria } }), roleRecord) },
    async role(id, signal) { return roleRecord((await request('/admin/roles/{id}', signal, { id })).data) },
  }
}
