import type { components } from './core-account'

export type LoginInput = components['schemas']['PasswordLogin']
export type LoginResult = { status: 'accepted' } | { status: 'rejected'; code: 'invalid_credentials' }
export type SignIn = (input: LoginInput) => Promise<LoginResult>

export function validMobile(value: string) {
  return /^09[0-9]{9}$/.test(value)
}
