import { shallowRef } from 'vue'
import type { components } from '../features/core/account/core-account'
import type { LoginInput } from '../features/core/account/login'
import type { PanelOperator, PanelSession } from './session'

type TokenPair = components['schemas']['TokenPair']
type Profile = components['schemas']['OperatorProfile']

function sendCredentials(path: string, method: 'POST' | 'DELETE', body: LoginInput | { refresh_token: string }) {
  return fetch(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  })
}

async function dataOf<T>(response: Response): Promise<T> {
  const envelope = await response.json() as { success?: boolean; data?: T }
  if (!response.ok || envelope.success !== true || !envelope.data) {
    throw new Error('Invalid Core API response')
  }
  return envelope.data
}

async function tokenPair(response: Response) {
  const pair = await dataOf<TokenPair>(response)
  if (typeof pair.access_token !== 'string' || typeof pair.refresh_token !== 'string' ||
      !pair.access_token || !pair.refresh_token) {
    throw new Error('Invalid credential response')
  }
  return pair
}

export function createCoreSession() {
  const operator = shallowRef<PanelOperator | null>(null)
  let pair: TokenPair | null = null
  let rotating: Promise<TokenPair | null> | null = null
  let closing = false

  const clear = () => {
    pair = null
    operator.value = null
  }

  const get = (path: string, access: string, signal?: AbortSignal) =>
    fetch(path, { headers: { Authorization: `Bearer ${access}` }, signal, cache: 'no-store' })

  function rotate(expiredAccess: string): Promise<TokenPair | null> {
    const current = pair
    if (!current || closing) return Promise.resolve(null)
    if (current.access_token !== expiredAccess) return Promise.resolve(current)
    if (rotating) return rotating
    rotating = (async () => {
      const response = await sendCredentials('/admin/auth/refresh-tokens', 'POST', { refresh_token: current.refresh_token })
      if (response.status === 401) {
        clear()
        return null
      }
      pair = await tokenPair(response)
      return pair
    })().finally(() => { rotating = null })
    return rotating
  }

  const session: PanelSession = {
    operator,
    async signIn(input) {
      const response = await sendCredentials('/admin/auth/tokens', 'POST', input)
      if (response.status === 401) return { status: 'rejected', code: 'invalid_credentials' }
      const issued = await tokenPair(response)
      const profile = await dataOf<Profile>(await get('/admin/account/me', issued.access_token))
      const names = [profile.first_name, profile.last_name].filter(Boolean)
      const displayName = names.join(' ') || profile.username
      if (typeof profile.username !== 'string' || !displayName) throw new Error('Invalid account profile')
      pair = issued
      operator.value = { displayName, initials: (names.map(name => name[0]).join('') || profile.username.slice(0, 2)) }
      return { status: 'accepted' }
    },
    async signOut() {
      closing = true
      try {
        await rotating
        if (pair) {
          const response = await sendCredentials('/admin/auth/refresh-tokens', 'DELETE', { refresh_token: pair.refresh_token })
          if (!response.ok && response.status !== 401) throw new Error('Could not revoke session')
        }
        clear()
      } finally {
        closing = false
      }
    },
  }

  async function read(path: string, signal: AbortSignal) {
    const current = pair
    if (!current || closing) return new Response(null, { status: 401 })
    const response = await get(path, current.access_token, signal)
    if (response.status !== 401 || signal.aborted) return response
    const refreshed = await rotate(current.access_token)
    return refreshed ? get(path, refreshed.access_token, signal) : response
  }

  return { session, read }
}
