import type { paths } from './core-operators'

type UserQuery = NonNullable<paths['/admin/users']['get']['parameters']['query']>
type RoleQuery = NonNullable<paths['/admin/roles']['get']['parameters']['query']>

export type OperatorFilters = Required<Pick<UserQuery, 'page' | 'per_page'>> &
  Pick<UserQuery, 'q' | 'is_active'> & { role_id?: string }
export type RoleFilters = Required<Pick<RoleQuery, 'page' | 'per_page'>> & Pick<RoleQuery, 'title'>

export interface OperatorRole { id: string; title: string }

export interface OperatorRecord {
  id: string
  firstName: string
  lastName: string
  username: string
  email: string | null
  roleId: string
  active: boolean
  superAdmin: boolean
  createdAt: string
  updatedAt: string
}

export interface ReadPage<T> {
  records: T[]
  totalItems: number
  totalPages: number
  hasPrev: boolean
  hasNext: boolean
}

export interface OperatorsSource {
  list: (criteria: OperatorFilters, signal: AbortSignal) => Promise<ReadPage<OperatorRecord>>
  operator: (id: string, signal: AbortSignal) => Promise<OperatorRecord>
  roles: (criteria: RoleFilters, signal: AbortSignal) => Promise<ReadPage<OperatorRole>>
  role: (id: string, signal: AbortSignal) => Promise<OperatorRole>
}

const maxId = '9223372036854775807'

export function isRecordId(value: unknown): value is string {
  return typeof value === 'string' && /^[1-9][0-9]{0,18}$/.test(value) && (value.length < maxId.length || value <= maxId)
}

export const operatorKeys = {
  list: (criteria: OperatorFilters) => ['core', 'operators', 'list', criteria] as const,
  operator: (id: string) => ['core', 'operators', 'record', id] as const,
  roles: (criteria: RoleFilters) => ['core', 'operators', 'roles', criteria] as const,
  role: (id: string) => ['core', 'operators', 'role', id] as const,
}
