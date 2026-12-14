import type { PanelLocale } from '../../../shared/locale/i18n'

const en = {
  title: 'Sign in',
  description: 'Sign in with your operator account.',
  username: 'Username',
  usernameHint: 'operator',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  submit: 'Sign in',
  pending: 'Signing in…',
  usernameRequired: 'Enter your username.',
  invalidUsername: 'Use 3 to 64 letters, digits, dots, underscores or hyphens.',
  passwordRequired: 'Enter your password.',
  invalidCredentials: 'The username or password is incorrect.',
  unexpected: 'Sign-in failed. Please try again.',
  unavailable: 'Sign-in is temporarily unavailable.',
}

const fa: typeof en = {
  title: 'ورود به پنل',
  description: 'با حساب اپراتوری‌تان وارد شوید.',
  username: 'نام کاربری',
  usernameHint: 'operator',
  password: 'رمز عبور',
  showPassword: 'نمایش رمز عبور',
  hidePassword: 'پنهان کردن رمز عبور',
  submit: 'ورود',
  pending: 'در حال ورود…',
  usernameRequired: 'نام کاربری را وارد کنید.',
  invalidUsername: 'از ۳ تا ۶۴ حرف لاتین، عدد، نقطه، زیرخط یا خط تیره استفاده کنید.',
  passwordRequired: 'رمز عبور را وارد کنید.',
  invalidCredentials: 'نام کاربری یا رمز عبور نادرست است.',
  unexpected: 'ورود انجام نشد. دوباره تلاش کنید.',
  unavailable: 'ورود موقتاً در دسترس نیست.',
}

export type LoginMessage = keyof typeof en
export const accountMessages = { fa: { account: fa }, en: { account: en } } satisfies Record<PanelLocale, { account: typeof en }>
