import type { components } from './core-account'

export type LoginInput = components['schemas']['PasswordLogin']
export type LoginResult = { status: 'accepted' } | { status: 'rejected'; code: 'invalid_credentials' }
export type SignIn = (input: LoginInput) => Promise<LoginResult>

export function validUsername(value: string) {
  return /^[a-zA-Z0-9][a-zA-Z0-9._-]{2,63}$/.test(value)
}
