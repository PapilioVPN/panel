import type { WorkspaceSection } from '../../shared/workspace/section'

export const telegramSection = {
  id: 'telegram',
  description: { en: 'Set up bots and shape the Telegram sales experience.', fa: 'بات‌ها و تجربهٔ خرید در تلگرام را مدیریت کنید.' },
  pages: [
    {
      slug: 'bots',
      title: { en: 'Bots', fa: 'بات‌ها' },
      description: { en: 'Review bot settings and availability.', fa: 'تنظیمات و وضعیت دسترسی بات‌ها را بررسی کنید.' },
    },
    {
      slug: 'menus',
      title: { en: 'Bot menus', fa: 'منوهای بات' },
      description: { en: 'Organize menu entries and customer actions.', fa: 'گزینه‌های منو و کارهایی را که مشتری می‌تواند انجام دهد تنظیم کنید.' },
    },
    {
      slug: 'media',
      title: { en: 'Media', fa: 'رسانه' },
      description: { en: 'Manage the media shown in bot conversations.', fa: 'رسانه‌های نمایش‌داده‌شده در گفت‌وگوی بات را مدیریت کنید.' },
    },
    {
      slug: 'mini-app',
      title: { en: 'Mini App', fa: 'مینی‌اپ' },
      description: { en: 'Review the appearance and entry points of the Mini App.', fa: 'ظاهر و مسیرهای ورود به مینی‌اپ را بررسی کنید.' },
    },
  ],
} satisfies WorkspaceSection
