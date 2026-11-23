import type { WorkspaceSection } from '../../shared/workspace/section'

export const dealersSection = {
  id: 'dealers',
  description: { en: 'Manage dealer agreements, wholesale pricing, and allocations.', fa: 'توافق‌ها، قیمت عمده و تخصیص‌های نمایندگان را مدیریت کنید.' },
  pages: [
    {
      slug: 'accounts',
      title: { en: 'Dealer accounts', fa: 'حساب نمایندگان' },
      description: { en: 'Find dealers and review their account status.', fa: 'نمایندگان و وضعیت حسابشان را بررسی کنید.' },
    },
    {
      slug: 'agreements',
      title: { en: 'Agreements', fa: 'توافق‌ها' },
      description: { en: 'Review commercial terms agreed with each dealer.', fa: 'شرایط فروش توافق‌شده با هر نماینده را بررسی کنید.' },
    },
    {
      slug: 'pricing',
      title: { en: 'Wholesale pricing', fa: 'قیمت عمده' },
      description: { en: 'Review wholesale pricing and the agreements it applies to.', fa: 'قیمت‌های عمده و توافق‌های مشمول آن‌ها را بررسی کنید.' },
    },
    {
      slug: 'allocations',
      title: { en: 'Allocations', fa: 'تخصیص‌ها' },
      description: { en: 'Review allocated subscriptions and shared quota.', fa: 'اشتراک‌ها و سهمیه‌های تخصیص‌یافته را بررسی کنید.' },
    },
  ],
} satisfies WorkspaceSection
