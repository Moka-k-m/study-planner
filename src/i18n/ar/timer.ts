// نصوص صفحة المؤقت: مرحلتا المذاكرة والاستراحة والربط بمادة أو مهمة وإعدادات الدقائق والدورات.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/timer.ts وen/timer.ts).
import { arabicMinutes } from '../pluralization';
export const timer = {
  focus: 'مذاكرة',
  breakTime: 'استراحة',
  start: 'ابدأ',
  pause: 'إيقاف مؤقت',
  resume: 'كمّل',
  reset: 'تصفير',
  cycle: 'الدورة',
  of: 'من',
  linkSubject: 'اربط بمادة',
  linkTask: 'اربط بمهمة',
  none: 'بدون',
  focusMin: 'دقائق المذاكرة',
  breakMin: 'دقائق الاستراحة',
  cycles: 'عدد الدورات',
  sessionDone: 'خلصت جلسة المذاكرة. خد استراحتك.',
  breakDone: 'الاستراحة خلصت. يلا نكمل.',
  loggedMinutes: (m: number) => `اتسجلت ${arabicMinutes(m)} مذاكرة في إحصائياتك.`,
  pomodoroSettings: 'إعدادات المؤقت',
  timerSettingsNote: 'دي نفس إعدادات المؤقت في الصفحتين؛ أي تعديل هنا ينعكس هناك على طول.',
};
