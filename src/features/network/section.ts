import type { WorkspaceSection } from '../../shared/workspace/section'

export const networkSection = {
  id: 'network',
  description: { en: 'Inspect nodes, hosts, and the observed state of your network.', fa: 'نودها، میزبان‌ها و وضعیت مشاهده‌شدهٔ شبکه را بررسی کنید.' },
  pages: [
    {
      slug: 'nodes',
      title: { en: 'Nodes', fa: 'نودها' },
      description: { en: 'Review node locations, health, and recent observations.', fa: 'موقعیت، سلامت و آخرین مشاهدهٔ نودها را بررسی کنید.' },
    },
    {
      slug: 'hosts',
      title: { en: 'Hosts and inbounds', fa: 'میزبان‌ها و ورودی‌ها' },
      description: { en: 'Review how traffic enters the network.', fa: 'میزبان‌ها و مسیرهای ورود ترافیک را بررسی کنید.' },
    },
    {
      slug: 'engines',
      title: { en: 'Engine configuration', fa: 'پیکربندی موتورها' },
      description: { en: 'Review engine settings and configuration revisions.', fa: 'تنظیمات و نسخه‌های پیکربندی موتورهای شبکه را بررسی کنید.' },
    },
    {
      slug: 'synchronization',
      title: { en: 'Synchronization', fa: 'همگام‌سازی' },
      description: { en: 'Track where network changes have been applied.', fa: 'پیگیری کنید تغییرهای شبکه روی کدام نودها اعمال شده‌اند.' },
    },
  ],
} satisfies WorkspaceSection
