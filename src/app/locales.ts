import type { PanelLocale } from '../shared/locale/i18n'

const en = {
  name: 'PapilioVPN Panel', language: 'Panel language, {language}', lightTheme: 'Switch to light mode', darkTheme: 'Switch to dark mode',
  overview: 'Overview', workspace: 'Workspace', apps: 'Applications', core: 'Core', shop: 'Shop', vpn: 'VPN', network: 'Network',
  dealers: 'Dealers', telegram: 'Telegram', operator: 'Operator', signOut: 'Sign out', signOutFailed: 'Could not sign out. Try again.', openNavigation: 'Open navigation',
  closeNavigation: 'Close navigation', skipNavigation: 'Skip to content', sectionNavigation: '{section} pages', sectionPending: 'This page is not available yet.',
}
const fa: typeof en = {
  name: 'پنل PapilioVPN', language: 'زبان پنل، {language}', lightTheme: 'تغییر به حالت روشن', darkTheme: 'تغییر به حالت تیره',
  overview: 'نمای کلی', workspace: 'فضای کاری', apps: 'اپ‌ها', core: 'هسته', shop: 'فروشگاه', vpn: 'وی‌پی‌ان', network: 'شبکه',
  dealers: 'نمایندگان', telegram: 'تلگرام', operator: 'اپراتور', signOut: 'خروج', signOutFailed: 'خروج انجام نشد. دوباره تلاش کنید.', openNavigation: 'باز کردن ناوبری',
  closeNavigation: 'بستن ناوبری', skipNavigation: 'رفتن به محتوای اصلی', sectionNavigation: 'صفحه‌های {section}', sectionPending: 'این صفحه هنوز فعال نیست.',
}

export const appMessages = { fa: { app: fa }, en: { app: en } } satisfies Record<PanelLocale, { app: typeof en }>
