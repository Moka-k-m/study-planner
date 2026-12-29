/**
 * ملف عقد طبقة البيانات: يعرّف واجهة DataAdapter الموحّدة ودالة normalizeData.
 * الواجهة تتعامل مع العقد فقط، والتنفيذ الفعلي (محلي تجريبي أو Firebase) في ملفات أخرى.
 */
import type { AuthUser, UserData } from '../domain/types';
import { defaultSettings, emptyData } from '../domain/types';

/**
 * عقد طبقة البيانات الواحد.
 * الواجهة لا تعرف هل البيانات محلية تجريبية أم Firebase؛ الاختيار في index.ts.
 */
export interface DataAdapter {
  // وضع التشغيل الحالي؛ تستخدمه الواجهة لعرض تنبيه الوضع التجريبي مثلًا.
  readonly mode: 'demo' | 'firebase';
  // اشتراك في حالة تسجيل الدخول: يستدعي onChange عند كل تغيّر، ويعيد دالة لإلغاء الاشتراك.
  onAuth(onChange: (u: AuthUser | null) => void): () => void;
  // إنشاء حساب جديد (بريد/كلمة مرور/اسم اختياري) وإرسال رابط التحقق؛ يعيد المستخدم أو يرمي خطأ برمز قصير.
  register(email: string, password: string, name?: string): Promise<AuthUser>;
  // تسجيل الدخول بالبريد وكلمة المرور؛ يعيد المستخدم أو يرمي خطأ برمز قصير.
  login(email: string, password: string): Promise<AuthUser>;
  // إنهاء الجلسة الحالية.
  logout(): Promise<void>;
  // إعادة إرسال رسالة التحقق من البريد للمستخدم الحالي إن وُجد.
  resendVerification(): Promise<void>;
  // إعادة قراءة حالة المستخدم من المصدر (لمعرفة هل تحقّق البريد)؛ يعيد null لو لا جلسة.
  refreshUser(): Promise<AuthUser | null>;
  /** demo only: simulate clicking the email verification link */
  // تجريبي فقط: محاكاة الضغط على رابط التحقق؛ غير موجود في تنفيذ Firebase.
  simulateVerify?(): Promise<AuthUser | null>;
  // اشتراك حي في بيانات طالب: onData عند كل تحديث وonError عند فشل القراءة؛ يعيد دالة إلغاء.
  subscribe(userId: string, onData: (d: UserData) => void, onError?: () => void): () => void;
  // حفظ نسخة بيانات الطالب كاملة (استبدال المستند/القيمة المخزنة)؛ أثر جانبي: شبكة أو تخزين محلي حسب التنفيذ.
  save(userId: string, data: UserData): Promise<void>;
}

/** يملأ الحقول الناقصة من بيانات قديمة أو ناقصة بقيم افتراضية آمنة. */
// المدخل: أي قيمة خام من التخزين/الشبكة. المخرج: UserData مكتملة الحقول دائمًا.
// لا آثار جانبية؛ الحقول غير المصفوفات تُستبدل بمصفوفات فارغة والإعدادات تُدمج مع الافتراضية.
export function normalizeData(raw: unknown): UserData {
  // --- قيمة افتراضية آمنة عند غياب البيانات أو فساد شكلها ---
  const base = emptyData();
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<UserData>;
  // --- تطبيع كل قسم على حدة حتى لا يكسر حقل ناقص بقية البيانات ---
  return {
    subjects: Array.isArray(r.subjects) ? r.subjects : [],
    tasks: Array.isArray(r.tasks) ? r.tasks : [],
    slots: Array.isArray(r.slots) ? r.slots : [],
    dated: Array.isArray(r.dated) ? r.dated : [],
    logs: Array.isArray(r.logs) ? r.logs : [],
    goals: Array.isArray(r.goals) ? r.goals : [],
    settings: { ...defaultSettings, ...(r.settings ?? {}) },
  };
}
