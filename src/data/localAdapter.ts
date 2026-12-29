/**
 * ملف المحول التجريبي المحلي: يحاكي المصادقة وحفظ البيانات داخل localStorage بالمتصفح.
 * يعمل فقط عند غياب إعدادات Firebase، وبياناته لا تغادر الجهاز ولا تصلح للإنتاج.
 */
import type { AuthUser, UserData } from '../domain/types';
import { createId, emptyData } from '../domain/types';
import { normalizeData, type DataAdapter } from './dataAdapter';

/** محول تجريبي محلي في localStorage، يعمل فقط عند غياب إعدادات Firebase. */
// شكل الحساب التجريبي المخزّن محليًا؛ pass مشوّشة فقط وليست حماية حقيقية.
interface LocalAccount { uid: string; email: string; pass: string; verified: boolean; name?: string }
// مفاتيح التخزين المحلي: الحسابات، والجلسة الحالية، وبيانات كل مستخدم بمفتاح مستقل.
// تغيير أي مفتاح يعني تجاهل البيانات القديمة المخزنة بالمفتاح السابق.
const LS_ACCOUNTS = 'zakerha.accounts';
const LS_SESSION = 'zakerha.session';
const lsDataKey = (id: string) => `zakerha.data.${id}`;
// Demo-only obfuscation, NOT security. Real auth is Firebase.
// تشويش بسيط لكلمة المرور التجريبية حتى لا تُقرأ مباشرة؛ ليس تشفيرًا ولا أمانًا.
const scramble = (s: string) => btoa(unescape(encodeURIComponent('demo:' + s)));

// تنفيذ DataAdapter بالكامل على localStorage، بنفس رموز الأخطاء القصيرة لتنفيذ Firebase
// حتى تتعامل شاشة الدخول مع الحالتين بنفس الطريقة.
export class LocalAdapter implements DataAdapter {
  readonly mode = 'demo' as const;
  // مستمعو تغيّر حالة الدخول المسجلون عبر onAuth داخل نفس التبويب.
  private listeners = new Set<(u: AuthUser | null) => void>();
  // قراءة الحسابات المخزنة؛ أي فساد في JSON يعيد قائمة فارغة بدل كسر التطبيق.
  private accounts(): LocalAccount[] {
    try { return JSON.parse(localStorage.getItem(LS_ACCOUNTS) || '[]'); } catch { return []; }
  }
  // كتابة قائمة الحسابات كاملة في التخزين المحلي.
  private setAccounts(a: LocalAccount[]) { localStorage.setItem(LS_ACCOUNTS, JSON.stringify(a)); }
  // المستخدم صاحب الجلسة المحفوظة حاليًا، أو null إن لم توجد جلسة/حساب مطابق.
  private current(): AuthUser | null {
    const id = localStorage.getItem(LS_SESSION);
    const acc = this.accounts().find((a) => a.uid === id);
    return acc ? { uid: acc.uid, email: acc.email, emailVerified: acc.verified, displayName: acc.name } : null;
  }
  // إشعار كل مستمعي onAuth بالحالة الحالية بعد أي تغيّر في الجلسة.
  private emit() { const u = this.current(); this.listeners.forEach((cb) => cb(u)); }
  // اشتراك في حالة الدخول: يستدعي cb فورًا بالحالة الحالية ثم عند كل تغيّر.
  // يعيد دالة لإلغاء الاشتراك.
  onAuth(cb: (u: AuthUser | null) => void) {
    this.listeners.add(cb); cb(this.current());
    return () => { this.listeners.delete(cb); };
  }
  // إنشاء حساب تجريبي غير موثّق وفتح جلسة له فورًا (كتابة في التخزين المحلي).
  // يرمي Error('exists') إن كان البريد مسجلًا؛ البريد يُحفظ بحروف صغيرة.
  async register(email: string, password: string, name?: string) {
    const accs = this.accounts();
    if (accs.some((a) => a.email === email.toLowerCase())) throw new Error('exists');
    const acc: LocalAccount = { uid: createId(), email: email.toLowerCase(), pass: scramble(password), verified: false, name: name?.trim() || undefined };
    this.setAccounts([...accs, acc]);
    localStorage.setItem(LS_SESSION, acc.uid);
    this.emit();
    return { uid: acc.uid, email: acc.email, emailVerified: false, displayName: acc.name };
  }
  // مطابقة البريد وكلمة المرور المشوّشة مع الحسابات المحلية وفتح جلسة عند النجاح.
  // يرمي Error('auth') عند عدم المطابقة.
  async login(email: string, password: string) {
    const acc = this.accounts().find((a) => a.email === email.toLowerCase() && a.pass === scramble(password));
    if (!acc) throw new Error('auth');
    localStorage.setItem(LS_SESSION, acc.uid);
    this.emit();
    return { uid: acc.uid, email: acc.email, emailVerified: acc.verified, displayName: acc.name };
  }
  // حذف الجلسة المحلية وإشعار المستمعين؛ الحسابات والبيانات تبقى محفوظة.
  async logout() { localStorage.removeItem(LS_SESSION); this.emit(); }
  // لا بريد حقيقي في الوضع التجريبي، فلا أثر لهذه الدالة.
  async resendVerification() { /* demo: nothing to send */ }
  // إعادة قراءة المستخدم الحالي من التخزين المحلي.
  async refreshUser() { return this.current(); }
  // محاكاة الضغط على رابط التحقق: تعليم الحساب الحالي كموثّق وإشعار المستمعين.
  // يعيد المستخدم بعد التحديث أو null إن لم توجد جلسة.
  async simulateVerify() {
    const id = localStorage.getItem(LS_SESSION);
    this.setAccounts(this.accounts().map((a) => (a.uid === id ? { ...a, verified: true } : a)));
    this.emit();
    return this.current();
  }
  // قراءة بيانات المستخدم فورًا ثم إعادة القراءة عند تغيّرها من تبويب آخر (حدث storage).
  // بيانات مفقودة/فاسدة تعني emptyData. يعيد دالة لإلغاء مستمع التخزين.
  subscribe(id: string, cb: (d: UserData) => void) {
    // --- قراءة واحدة من التخزين مع تطبيع الشكل قبل تمريره للواجهة ---
    const read = () => {
      try {
        const raw = localStorage.getItem(lsDataKey(id));
        cb(raw ? normalizeData(JSON.parse(raw)) : emptyData());
      } catch { cb(emptyData()); }
    };
    read();
    // --- مزامنة بين التبويبات: حدث storage لا يصل للتبويب الكاتب نفسه ---
    const onStorage = (e: StorageEvent) => { if (e.key === lsDataKey(id)) read(); };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }
  // حفظ بيانات المستخدم كاملة في مفتاحه المحلي؛ تبويبات أخرى تلتقطها عبر حدث storage.
  async save(id: string, data: UserData) { localStorage.setItem(lsDataKey(id), JSON.stringify(data)); }
}
