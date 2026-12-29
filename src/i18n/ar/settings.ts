// نصوص صفحة الإعدادات: اللغة والصوت والإشعارات والتنبيهات المسبقة والحساب ومسح البيانات التجريبية.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/settings.ts وen/settings.ts).
import { arabicMinutes } from '../pluralization';
export const settings = {
  language: 'اللغة',
  arabic: 'العربية',
  english: 'English',
  sound: 'صوت تنبيه عند انتهاء المؤقت',
  notify: 'إشعار متصفح عند انتهاء المؤقت',
  reminders: 'تنبيهات قبل مواعيد المذاكرة وتسليم المهام',
  reminderLead: 'التنبيه قبل الموعد بـ',
  reminderStudy: (n: string, m: number) => `مذاكرة ${n} بعد ${arabicMinutes(m)}`,
  reminderTask: (n: string, m: number) => `تسليم «${n}» بعد ${arabicMinutes(m)}`,
  clearDemo: 'مسح البيانات التجريبية والبدء من الصفر',
  clearDemoConfirm: 'هيتمسح كل اللي في الحساب التجريبي. متأكد؟',
  settingsSaved: 'اتحفظت الإعدادات.',
  notifications: 'التنبيهات',
  dataSection: 'البيانات',
  account: 'الحساب',
  notifyDenied: 'المتصفح رفض إذن التنبيهات. فعّله من إعدادات المتصفح لو حابب.',
};
