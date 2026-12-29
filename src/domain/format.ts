/**
 * ملف تنسيق العرض حسب لغة الواجهة: أرقام وتواريخ وأوقات عبر Intl.
 * دوال خالصة بلا آثار جانبية؛ لتغيير شكل العرض عدّل خيارات Intl هنا فقط.
 */
import type { Lang } from './types';

/** تنسيق الأرقام والتواريخ والأوقات حسب لغة الواجهة الحالية. */
// تنسيق رقم بأرقام عربية مشرقية في العربية (ar-EG) وغربية في الإنجليزية،
// بحد أقصى خانة عشرية واحدة حتى لا تطول الكسور في الإحصائيات.
export const formatNumber = (value: number, lang: Lang) =>
  new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US', { maximumFractionDigits: 1 }).format(value);

// تنسيق timestamp كيوم أسبوع مختصر ويوم وشهر مختصر بلغة الواجهة.
export const formatDate = (timestamp: number, lang: Lang) =>
  new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    weekday: 'short', day: 'numeric', month: 'short',
  }).format(timestamp);

// تحويل وقت نصي HH:mm (24 ساعة كما يُحفظ) إلى عرض محلي بلغة الواجهة (12 ساعة غالبًا).
// يبني تاريخ اليوم بهذا الوقت للتنسيق فقط، فلا يتأثر الناتج باليوم نفسه.
export const formatTime = (hhmm: string, lang: Lang) => {
  const [hours, minutes] = hhmm.split(':').map(Number);
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    hour: 'numeric', minute: '2-digit',
  }).format(date);
};
