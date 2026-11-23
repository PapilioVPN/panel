import type { WorkspaceSection } from '../../shared/workspace/section'

export const coreSection = {
  id: 'core',
  description: { en: 'Manage who can access the panel and review system activity.', fa: 'دسترسی به پنل، نشست‌ها و فعالیت سیستم را بررسی کنید.' },
  pages: [
    {
      slug: 'operators',
      title: { en: 'Operators', fa: 'اپراتورها' },
      description: { en: 'Find operator accounts and review their access details.', fa: 'حساب اپراتورها، وضعیت و نقش آن‌ها را بررسی کنید.' },
    },
    {
      slug: 'roles',
      title: { en: 'Roles and permissions', fa: 'نقش‌ها و مجوزها' },
      description: { en: 'Review roles, access scopes, and their permissions.', fa: 'نقش‌ها، دامنه‌های دسترسی و مجوزهایشان را بررسی کنید.' },
    },
    {
      slug: 'profile',
      title: { en: 'My account', fa: 'حساب من' },
      description: { en: 'Review your operator profile and sign-in settings.', fa: 'پروفایل اپراتوری و تنظیمات ورود خود را بررسی کنید.' },
    },
    {
      slug: 'sessions',
      title: { en: 'Sessions', fa: 'نشست‌ها' },
      description: { en: 'Review active sign-ins for your account.', fa: 'ورودهای فعال حساب خود را بررسی کنید.' },
    },
    {
      slug: 'audit',
      title: { en: 'Audit log', fa: 'ممیزی' },
      description: { en: 'Trace access and session changes.', fa: 'تغییرهای دسترسی و نشست‌ها را پیگیری کنید.' },
    },
    {
      slug: 'health',
      title: { en: 'System health', fa: 'سلامت سیستم' },
      description: { en: 'Inspect the health of Core API and its dependencies.', fa: 'وضعیت Core API و وابستگی‌های آن را بررسی کنید.' },
    },
  ],
} satisfies WorkspaceSection
