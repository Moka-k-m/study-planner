// شاشة الدخول وإنشاء الحساب قبل دخول المنصة، مع تبديل اللغة وتنبيه وضع التجربة.
// نجاح الدخول لا ينقّل من هنا؛ تغيّر حالة المستخدم في المخزن يجعل App يعرض المنصة.
import { useState } from 'react';
import { adapter } from '../data';
import { useStore } from '../state/StoreProvider';
import { Logo } from '../components/Logo';

/** شاشة تسجيل الدخول وإنشاء الحساب، بلا props.
 * الحالة المحلية: التبويب الحالي وحقول النموذج ورسالة الخطأ وbusy أثناء الإرسال.
 * الأثر الجانبي الوحيد: استدعاء adapter.login/register وتبديل اللغة عبر المخزن. */
export function AuthPage() {
  const { text, lang, setLang, mode } = useStore();
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // إرسال النموذج: تحقق محلي أولًا، ثم استدعاء المحوّل، ثم ترجمة رمز الخطأ لنص.
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setError('');
    // تحقق شكلي بسيط للبريد (وجود @ ونقطة بعدها)؛ القبول النهائي عند المحوّل/الخادم.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError(text.errEmail); return; }
    // الحد الأدنى 6 أحرف؛ تغييره هنا يجب أن يطابق قاعدة المحوّل/الخادم.
    if (password.length < 6) { setError(text.errPassword); return; }
    // --- الاستدعاء الفعلي: الاسم اختياري عند إنشاء الحساب فقط ---
    setBusy(true);
    try {
      if (tab === 'register') await adapter.register(email.trim(), password, name.trim() || undefined);
      else await adapter.login(email.trim(), password);
    } catch (ex) {
      // المحوّل يرمي رموزًا قصيرة (exists/auth/email/password) وتُترجم هنا لنص اللغة الحالية.
      const code = ex instanceof Error ? ex.message : '';
      setError(code === 'exists' ? text.errExists : code === 'auth' ? text.errAuth : code === 'email' ? text.errEmail : code === 'password' ? text.errPassword : text.errGeneric);
    } finally { setBusy(false); }
  };

  return (
    <main className="auth-page">
      <div className="auth-card">
        {/* العلامة وتبويبا الدخول/إنشاء الحساب */}
        <div className="auth-brand"><Logo /><div><h1>{text.appName}</h1><p>{text.tagline}</p></div></div>
        <div className="chips auth-tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'login'} className={`chip ${tab === 'login' ? 'sel' : ''}`} onClick={() => setTab('login')}>{text.login}</button>
          <button role="tab" aria-selected={tab === 'register'} className={`chip ${tab === 'register' ? 'sel' : ''}`} onClick={() => setTab('register')}>{text.register}</button>
        </div>
        {/* النموذج: حقل الاسم يظهر عند إنشاء الحساب فقط، والزر يُعطَّل أثناء الإرسال */}
        <form onSubmit={submit}>
          {tab === 'register' && (
            <label className="field"><span>{text.nameOptional}</span>
              <input autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} /></label>
          )}
          <label className="field"><span>{text.email}</span>
            {/* تنظيف البريد أثناء الكتابة: بعض لوحات المفاتيح/الملء التلقائي تضيف مسافة أو علامة تنصيص مخفية فيرفضها المتصفح */}
            <input type="email" dir="ltr" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value.replace(/[\s"'“”‘’]/g, ''))} required /></label>
          <label className="field"><span>{text.password}</span>
            <input type="password" dir="ltr" autoComplete={tab === 'register' ? 'new-password' : 'current-password'}
              value={password} onChange={(e) => setPassword(e.target.value)} required /></label>
          {error && <p className="form-err" role="alert">{error}</p>}
          <button className="btn primary block" disabled={busy}>
            {tab === 'login' ? text.loginBtn : text.registerBtn}
          </button>
        </form>
        {/* تنبيه وضع التجربة المحلي فقط */}
        {mode === 'demo' && (
          <div className="demo-box">
            <p><strong>{text.demoMode}.</strong> {text.demoHint}</p>
          </div>
        )}
        {/* تبديل لغة الواجهة قبل الدخول */}
        <div className="auth-lang">
          <button className={lang === 'ar' ? 'sel' : ''} onClick={() => setLang('ar')}>العربية</button>
          <span aria-hidden>·</span>
          <button className={lang === 'en' ? 'sel' : ''} onClick={() => setLang('en')}>English</button>
        </div>
      </div>
    </main>
  );
}
