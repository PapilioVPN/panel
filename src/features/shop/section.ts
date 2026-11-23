import type { WorkspaceSection } from '../../shared/workspace/section'

export const shopSection = {
  id: 'shop',
  description: { en: 'Organize what you sell and follow orders and payments.', fa: 'سرویس‌ها و شرایط عرضه را تنظیم و سفارش‌ها و پرداخت‌ها را پیگیری کنید.' },
  pages: [
    {
      slug: 'services',
      title: { en: 'Services', fa: 'سرویس‌ها' },
      description: { en: 'Define the services available for retail sale.', fa: 'سرویس‌های قابل عرضه در فروشگاه را تعریف کنید.' },
    },
    {
      slug: 'catalogs',
      title: { en: 'Catalogs and offers', fa: 'کاتالوگ و پیشنهادها' },
      description: { en: 'Set prices, volume, expiry, and publication status for offers.', fa: 'قیمت، حجم، مدت و وضعیت انتشار پیشنهادها را تنظیم کنید.' },
    },
    {
      slug: 'terms',
      title: { en: 'Offer terms', fa: 'شرایط فروش' },
      description: { en: 'Define fixed volumes, durations, and custom volume ranges.', fa: 'حجم‌ها، مدت‌ها و بازه‌های حجم سفارشی را تعریف کنید.' },
    },
    {
      slug: 'customers',
      title: { en: 'Customers', fa: 'مشتریان' },
      description: { en: 'Find customers and review their purchase history.', fa: 'مشتریان و سابقهٔ خریدشان را پیدا کنید.' },
    },
    {
      slug: 'orders',
      title: { en: 'Orders', fa: 'سفارش‌ها' },
      description: { en: 'Follow purchases, renewals, and fulfillment.', fa: 'خرید، تمدید و آماده‌سازی سفارش‌ها را پیگیری کنید.' },
    },
    {
      slug: 'payments',
      title: { en: 'Payments', fa: 'پرداخت‌ها' },
      description: { en: 'Review payment status and payment methods.', fa: 'وضعیت و روش‌های پرداخت را بررسی کنید.' },
    },
  ],
} satisfies WorkspaceSection
