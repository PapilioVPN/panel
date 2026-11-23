import type { PanelLocale } from '../../shared/locale/i18n'

const en = {
  title: 'Overview', description: 'Network activity, subscriptions, and sales at a glance.',
  periodLabel: 'Reporting period', days7: '7 days', days30: '30 days',
  subscribers: 'Active subscriptions', subscribersChange: 'vs. the previous week', onlineNodes: 'Online nodes',
  countriesCount: '{count} countries', totalTraffic: 'Total traffic', totalSales: 'Sales',
  lastDays: 'In the last {count} days', download: 'Download', upload: 'Upload',
  traffic: 'Traffic over time', trafficDescription: 'Daily traffic across the network.', trafficData: 'Traffic data',
  sampleFeed: 'Simulated feed', feedPaused: 'Updates paused', pauseFeed: 'Pause network updates', resumeFeed: 'Resume network updates',
  nodeMap: 'Network locations', nodeMapDescription: 'Nodes by country.', mapError: 'The map could not be loaded.', retry: 'Try again',
  onlineCount: '{online} of {total} online', region: 'Country',
  loadingChart: 'Loading traffic chart…', chartError: 'The chart could not be rendered.', date: 'Date', updated: 'Updated {time}', gb: 'GB', tb: 'TB', irr: 'IRR',
}
const fa: typeof en = {
  title: 'نمای کلی', description: 'فعالیت شبکه، اشتراک‌ها و فروش در یک نگاه.',
  periodLabel: 'بازهٔ گزارش', days7: '۷ روز', days30: '۳۰ روز',
  subscribers: 'اشتراک‌های فعال', subscribersChange: 'نسبت به هفتهٔ قبل', onlineNodes: 'نودهای آنلاین',
  countriesCount: '{count} کشور', totalTraffic: 'ترافیک کل', totalSales: 'فروش',
  lastDays: 'در {count} روز گذشته', download: 'دریافت', upload: 'ارسال',
  traffic: 'روند ترافیک', trafficDescription: 'ترافیک روزانهٔ شبکه.', trafficData: 'داده‌های ترافیک',
  sampleFeed: 'دادهٔ زندهٔ نمونه', feedPaused: 'به‌روزرسانی متوقف است', pauseFeed: 'توقف به‌روزرسانی شبکه', resumeFeed: 'ادامهٔ به‌روزرسانی شبکه',
  nodeMap: 'پراکندگی نودها', nodeMapDescription: 'نودهای شبکه به‌تفکیک کشور.', mapError: 'نقشه بارگیری نشد.', retry: 'تلاش دوباره',
  onlineCount: '{online} از {total} آنلاین', region: 'کشور',
  loadingChart: 'در حال بارگیری نمودار ترافیک…', chartError: 'نمودار نمایش داده نشد.', date: 'تاریخ', updated: 'به‌روزرسانی {time}', gb: 'گیگابایت', tb: 'ترابایت', irr: 'ریال',
}

export const overviewMessages = { fa: { overview: fa }, en: { overview: en } } satisfies Record<PanelLocale, { overview: typeof en }>
