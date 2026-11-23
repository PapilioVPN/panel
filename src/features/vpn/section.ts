import type { WorkspaceSection } from '../../shared/workspace/section'

export const vpnSection = {
  id: 'vpn',
  description: { en: 'Manage subscriber access, plans, quotas, and usage.', fa: 'دسترسی مشترکان، اشتراک‌ها، سهمیه و مصرف را مدیریت کنید.' },
  pages: [
    {
      slug: 'subscribers',
      title: { en: 'Subscribers', fa: 'مشترکان' },
      description: { en: 'Find VPN accounts and review their access status.', fa: 'حساب‌های وی‌پی‌ان و وضعیت دسترسی آن‌ها را بررسی کنید.' },
    },
    {
      slug: 'subscriptions',
      title: { en: 'Subscriptions', fa: 'اشتراک‌ها' },
      description: { en: 'Review subscription quotas, expiry, and lifecycle.', fa: 'سهمیه، انقضا و وضعیت اشتراک‌ها را بررسی کنید.' },
    },
    {
      slug: 'groups',
      title: { en: 'Access groups', fa: 'گروه‌های دسترسی' },
      description: { en: 'Organize subscribers by access group.', fa: 'دسترسی مشترکان را با گروه‌بندی سازمان‌دهی کنید.' },
    },
    {
      slug: 'templates',
      title: { en: 'Subscription templates', fa: 'قالب‌های اشتراک' },
      description: { en: 'Set reusable terms for subscriptions.', fa: 'شرایط قابل‌استفادهٔ مجدد برای اشتراک‌ها را تنظیم کنید.' },
    },
    {
      slug: 'usage',
      title: { en: 'Usage', fa: 'مصرف' },
      description: { en: 'Review traffic usage and quota consumption.', fa: 'مصرف ترافیک و سهمیه را بررسی کنید.' },
    },
  ],
} satisfies WorkspaceSection
