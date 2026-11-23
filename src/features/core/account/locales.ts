import type { PanelLocale } from '../../../shared/locale/i18n'

const en = {
  title: 'Sign in',
  description: 'Sign in with your operator account.',
  mobile: 'Mobile number',
  mobileHint: '09•••••••••',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  submit: 'Sign in',
  pending: 'Signing in…',
  mobileRequired: 'Enter your mobile number.',
  invalidMobile: 'Enter an 11-digit number starting with 09.',
  passwordRequired: 'Enter your password.',
  invalidCredentials: 'The mobile number or password is incorrect.',
  unexpected: 'Sign-in failed. Please try again.',
  unavailable: 'Sign-in is temporarily unavailable.',
}

const fa: typeof en = {
  title: 'ورود به پنل',
  description: 'با حساب اپراتوری‌تان وارد شوید.',
  mobile: 'شمارهٔ موبایل',
  mobileHint: '۰۹•••••••••',
  password: 'رمز عبور',
  showPassword: 'نمایش رمز عبور',
  hidePassword: 'پنهان کردن رمز عبور',
  submit: 'ورود',
  pending: 'در حال ورود…',
  mobileRequired: 'شمارهٔ موبایل را وارد کنید.',
  invalidMobile: 'شماره باید ۱۱ رقم باشد و با ۰۹ شروع شود.',
  passwordRequired: 'رمز عبور را وارد کنید.',
  invalidCredentials: 'شمارهٔ موبایل یا رمز عبور نادرست است.',
  unexpected: 'ورود انجام نشد. دوباره تلاش کنید.',
  unavailable: 'ورود موقتاً در دسترس نیست.',
}

export type LoginMessage = keyof typeof en
export const accountMessages = { fa: { account: fa }, en: { account: en } } satisfies Record<PanelLocale, { account: typeof en }>
