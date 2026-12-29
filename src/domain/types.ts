/**
 * ملف أنواع بيانات المنصة وشكلها كما تُحفظ لكل طالب، مع القيم الافتراضية وألوان المواد.
 * تغيير أي شكل هنا يعني تغيير البيانات المحفوظة؛ normalizeData يحمي من الحقول الناقصة.
 * الأسبوع يبدأ السبت، والمواعيد النصية بصيغة HH:mm، والتواريخ النصية yyyy-mm-dd.
 */
/** أنواع بيانات المنصة كما تُحفظ لكل طالب. الأسبوع يبدأ السبت، والمواعيد النصية بصيغة HH:mm. */
// لغة الواجهة، وحالة المهمة، وأولويتها: قيم نصية ثابتة تُحفظ كما هي.
export type Lang = 'ar' | 'en';
export type TaskStatus = 'todo' | 'doing' | 'done';
export type Priority = 'low' | 'normal' | 'high';

// مادة دراسية: اسم ولون عرض وملاحظة اختيارية؛ createdAt لحظة الإنشاء (timestamp).
export interface Subject { id: string; name: string; color: string; note?: string; createdAt: number }
// مهمة: subjectId=null لمهمة عامة، وdueAt=null بلا موعد نهائي،
// وcompletedAt يُضبط عند الإنجاز ويعود null عند إعادة الفتح.
export interface Task {
  id: string; title: string; subjectId: string | null; dueAt: number | null;
  status: TaskStatus; priority: Priority; createdAt: number; completedAt: number | null;
}
// موعد أسبوعي متكرر لمادة: weekday برقم JS (0=الأحد..6=السبت) وstart/end بصيغة HH:mm.
export interface WeeklySlot {
  id: string; subjectId: string; weekday: number; // 0=Sunday
  start: string; end: string; // "17:00"
}
// جلسة بتاريخ محدد مرة واحدة: date بصيغة yyyy-mm-dd وstart/end بصيغة HH:mm وعنوان اختياري.
export interface DatedSession {
  id: string; subjectId: string; date: string; // yyyy-mm-dd
  start: string; end: string; title?: string;
}
// سجل جلسة مذاكرة منجزة: مدتها بالدقائق ولحظة انتهائها، وربط اختياري بمادة/مهمة.
export interface StudyLog {
  id: string; subjectId: string | null; taskId: string | null;
  minutes: number; endedAt: number;
}
// أنواع الأهداف: ساعات/مهام يومية أو أسبوعية تُحسب تلقائيًا، ونصية تُعلَّم يدويًا.
export type GoalKind = 'daily-hours' | 'daily-tasks' | 'weekly-hours' | 'weekly-tasks' | 'text-daily' | 'text-weekly';
// هدف لفترة واحدة: target الرقم المطلوب (للساعات/المهام)، وperiodKey يميّز فترته
// (يوم yyyy-mm-dd أو أسبوع يبدأ السبت)، وdone للإنجاز اليدوي في الأهداف النصية.
export interface Goal {
  id: string; kind: GoalKind; target: number; text?: string;
  periodKey: string; // daily: yyyy-mm-dd, weekly: yyyy-Www (week starting Saturday)
  done: boolean; createdAt: number;
}
// إعدادات الطالب: اللغة، مؤقّت التركيز (focusMin/breakMin بالدقائق وcycles عدد الدورات)،
// الصوت والإشعارات، والتذكيرات مع مهلة التنبيه قبل الموعد بالدقائق (reminderLeadMin).
export interface Settings {
  lang: Lang;
  focusMin: number; breakMin: number; cycles: number;
  sound: boolean; notify: boolean;
  reminders: boolean; reminderLeadMin: number;
}
// حزمة بيانات الطالب الكاملة كما تُحفظ وتُزامَن دفعة واحدة.
export interface UserData {
  subjects: Subject[]; tasks: Task[]; slots: WeeklySlot[];
  dated: DatedSession[]; logs: StudyLog[]; goals: Goal[];
  settings: Settings;
}
// مستخدم مسجل كما تحتاجه الواجهة فقط، بصرف النظر عن مصدر المصادقة.
export interface AuthUser { uid: string; email: string; emailVerified: boolean; displayName?: string }

// الإعدادات الافتراضية لطالب جديد: عربي، تركيز 25 دقيقة وراحة 5 لأربع دورات،
// صوت مفعّل وإشعارات وتذكيرات معطّلة حتى يأذن بها، وتنبيه قبل الموعد بـ15 دقيقة.
// لتغيير الافتراضي عدّل هنا؛ لا يؤثر في إعدادات محفوظة أصلًا.
export const defaultSettings: Settings = {
  lang: 'ar', focusMin: 25, breakMin: 5, cycles: 4,
  sound: true, notify: false, reminders: false, reminderLeadMin: 15,
};
// بيانات فارغة لطالب جديد/قبل التحميل؛ نسخة إعدادات جديدة كل مرة حتى لا تُعدَّل الافتراضية.
export const emptyData = (): UserData => ({
  subjects: [], tasks: [], slots: [], dated: [], logs: [], goals: [],
  settings: { ...defaultSettings },
});
/** معرّف محلي قصير للعناصر الجديدة؛ ليس معرّف مستخدم Firebase. */
// معرّف محلي قصير عشوائي للعناصر الجديدة داخل بيانات الطالب؛ ليس معرّف مستخدم Firebase.
export const createId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
// لوحة ألوان المواد المعروضة عند الإنشاء/التعديل؛ لإضافة لون أو تغييره عدّل هذه القائمة.
// اللون المختار يُحفظ كنص hex داخل المادة نفسها، فحذف لون من هنا لا يغيّر مواد قديمة.
export const SUBJECT_COLORS = ['#0f766e', '#2563eb', '#9333ea', '#db2777', '#ea580c', '#ca8a04', '#16a34a', '#0891b2', '#dc2626', '#4f46e5'];
