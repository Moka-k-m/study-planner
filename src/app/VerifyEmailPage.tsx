// شاشة انتظار تفعيل البريد: تظهر بعد إنشاء الحساب وقبل دخول المنصة،
// وتتيح التحقق من التفعيل أو إعادة إرسال الرسالة أو الخروج.
import { useState } from 'react';
import { MailCheck } from 'lucide-react';
import { adapter } from '../data';
import { useStore } from '../state/StoreProvider';

/** شاشة انتظار تفعيل البريد قبل دخول المنصة، بلا props.
 * تقرأ user وmode وrefreshAuth من المخزن، وحالتها المحلية رسالة الحالة message.
 * عند نجاح التفعيل تتغير حالة المستخدم في المخزن فيعرض App المنصة تلقائيًا. */
export function VerifyEmailPage() {
  const { text, user, mode, refreshAuth } = useStore();
  const [message, setMessage] = useState('');
  return (
    <main className="auth-page">
      <div className="auth-card center">
        {/* حجم الأيقونة 44 أكبر من أيقونات التنقل لأنها عنصر الشاشة الرئيسي */}
        <MailCheck size={44} className="verify-icon" aria-hidden />
        <h1>{text.verifyTitle}</h1>
        <p className="muted">{text.verifyBody}</p>
        <p dir="ltr" className="verify-email">{user?.email}</p>
        {message && <p className="notice" role="status">{message}</p>}
        {/* إعادة فحص حالة التفعيل من مصدر الحساب؛ إن لم يتم بعد تبقى الرسالة التوضيحية */}
        <button className="btn primary block" onClick={async () => {
          const u = await refreshAuth();
          if (!u?.emailVerified) setMessage(text.verifyBody);
        }}>{text.verifyCheck}</button>
        {/* إعادة إرسال رسالة التفعيل ثم تأكيد الإرسال للمستخدم */}
        <button className="btn ghost block" onClick={async () => {
          await adapter.resendVerification(); setMessage(text.verifyResend + ' ✓');
        }}>{text.verifyResend}</button>
        {/* في وضع التجربة فقط: محاكاة التفعيل دون بريد حقيقي إن دعمها المحوّل */}
        {mode === 'demo' && adapter.simulateVerify && (
          <button className="btn ghost block" onClick={() => void adapter.simulateVerify?.()}>
            {text.verifyDemo}
          </button>
        )}
        {/* الخروج للعودة لشاشة الدخول بحساب آخر */}
        <button className="btn link" onClick={() => void adapter.logout()}>{text.logout}</button>
      </div>
    </main>
  );
}
