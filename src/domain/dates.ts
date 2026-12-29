/**
 * ملف أدوات التاريخ الخالصة (بلا آثار جانبية): مفاتيح أيام وأسابيع وفحص تداخل المواعيد.
 * قاعدة ثابتة في المنصة كلها: الأسبوع يبدأ يوم السبت، وكل الحساب بالتوقيت المحلي.
 */
/** أدوات التاريخ. ملحوظة مهمة: أسبوع المنصة يبدأ يوم السبت. */
// تحويل تاريخ إلى مفتاح نصي yyyy-mm-dd بالتوقيت المحلي (الافتراضي: اليوم).
// يُستخدم مفتاحًا لليوم في الأهداف اليومية والسلسلة والتذكيرات.
export const toDateKey = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

/** مفتاح أسبوع ثابت بصيغة Wyyyy-mm-dd، حيث التاريخ هو سبت بداية الأسبوع. */
// مفتاح أسبوع بصيغة Wyyyy-mm-dd حيث التاريخ هو سبت بداية أسبوع التاريخ المعطى.
// ثابت طوال الأسبوع، فيصلح مفتاحًا للأهداف الأسبوعية.
export function weekKeyForDate(date = new Date()): string {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  // getDay: الأحد=0..السبت=6؛ ‏(+1)%7 يحوّلها لعدد الأيام منذ آخر سبت.
  const daysSinceSaturday = (copy.getDay() + 1) % 7;
  copy.setDate(copy.getDate() - daysSinceSaturday);
  return 'W' + toDateKey(copy);
}

// لحظة بداية الأسبوع (السبت 00:00 محليًا) للتاريخ المعطى أو اليوم.
// تُستخدم حدًّا فاصلًا في حسابات «هذا الأسبوع».
export function startOfWeekSaturday(date = new Date()): Date {
  const copy = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  copy.setDate(copy.getDate() - ((copy.getDay() + 1) % 7));
  copy.setHours(0, 0, 0, 0);
  return copy;
}

/** تحويل timestamp لقيمة حقل datetime-local بالتوقيت المحلي، لا UTC. */
// تحويل timestamp إلى قيمة حقل datetime-local (yyyy-mm-ddTHH:mm) بالتوقيت المحلي.
// مهم: toISOString يعطي UTC فيزيح الوقت المعروض في الحقل.
export const toDateTimeLocalValue = (timestamp: number) => {
  const date = new Date(timestamp);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
};

/** هل يتداخل نطاقان زمنيان HH:mm؟ الموعدان المتجاوران لا يتعارضان. */
// هل يتداخل نطاقا وقت نصيان بصيغة HH:mm (مقارنة نصية صحيحة لأن الصيغة ثابتة الطول)؟
// الموعدان المتجاوران (نهاية أحدهما = بداية الآخر) لا يُعدّان متعارضين.
export const timeRangesOverlap = (aStart: string, aEnd: string, bStart: string, bEnd: string) =>
  aStart < bEnd && bStart < aEnd;
