// بوابة التطبيق: تركيب المزودات واختيار الشاشة حسب حالة تسجيل الدخول
// (جارٍ التحقق / دخول / تفعيل بريد / المنصة نفسها).
import { lazy, Suspense } from 'react';
import { StoreProvider, useStore } from '../state/StoreProvider';
import { ToastProvider } from '../components/Toast';
import { Logo } from '../components/Logo';
import { AuthPage } from './AuthPage';
import { VerifyEmailPage } from './VerifyEmailPage';

// هيكل المنصة نفسه كسول: شاشة الدخول لا تحمل صفحات الداخل.
const AppShell = lazy(() => import('./AppShell').then((module) => ({ default: module.AppShell })));

// بلا props؛ تقرأ من المخزن: user وauthReady ونصوص اللغة الحالية.
// المخرجات شاشة واحدة من الأربع حسب الحالة، وبلا أثر جانبي هنا:
// متابعة حالة الدخول نفسها مسؤولية StoreProvider.
function Root() {
  const { user, authReady, text } = useStore();
  // ترتيب الفحوص مقصود: لا نعرض شاشة الدخول قبل معرفة الجلسة حتى لا تومض.
  if (!authReady) return <main className="auth-page"><div className="auth-card center"><Logo /></div></main>;
  if (!user) return <AuthPage />;
  if (!user.emailVerified) return <VerifyEmailPage />;
  return (
    <Suspense fallback={<main className="auth-page"><div className="auth-card center"><Logo /><p className="muted">{text.loading}</p></div></main>}>
      <AppShell />
    </Suspense>
  );
}

/** جذر التطبيق بلا props.
 * الترتيب مهم: StoreProvider بالخارج لأن ToastProvider وRoot يقرآن منه،
 * وToastProvider يغلّف Root حتى تصل رسائله لكل الشاشات. */
export default function App() {
  return (
    <StoreProvider>
      <ToastProvider>
        <Root />
      </ToastProvider>
    </StoreProvider>
  );
}
