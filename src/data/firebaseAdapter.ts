/**
 * ملف تنفيذ Firebase الحقيقي لعقد DataAdapter: مصادقة بالبريد وحفظ بيانات كل طالب في Firestore.
 * المكتبات تُحمّل كسولًا (dynamic import)؛ لا يُحمّل Firestore إلا عند الحاجة للبيانات.
 */
import type { AuthUser, UserData } from '../domain/types';
import { emptyData } from '../domain/types';
import { normalizeData, type DataAdapter } from './dataAdapter';
import { firebaseConfig } from './firebaseConfig';

// أنواع مكتبات Firebase تُستورد كنوع فقط، فلا تدخل الحزمة؛ التحميل الفعلي كسول أسفل.
// أنواع الوحدات/الكائنات مشتقة من المكتبات نفسها دون استيرادها فعليًا في الحزمة الأولية.
type FirebaseAppModule = typeof import('firebase/app');
type FirebaseAuthModule = typeof import('firebase/auth');
type FirestoreModule = typeof import('firebase/firestore');
type FirebaseApp = ReturnType<FirebaseAppModule['initializeApp']>;
type FirebaseAuth = ReturnType<FirebaseAuthModule['getAuth']>;
type Firestore = ReturnType<FirestoreModule['getFirestore']>;

/**
 * محول Firebase الحقيقي.
 * Auth يُحمّل أولًا حتى تبقى شاشة الدخول خفيفة، وFirestore بعد تسجيل الدخول فقط.
 * بيانات كل طالب مستند واحد: users/{uid}.
 */
export class FirebaseAdapter implements DataAdapter {
  // يميّز هذا التنفيذ عن الوضع التجريبي المحلي.
  readonly mode = 'firebase' as const;
  // وعود تهيئة محفوظة (cache) حتى لا تُهيّأ Firebase أكثر من مرة؛ null يعني لم تبدأ بعد.
  private authReady: Promise<{ auth: FirebaseAuth; authModule: FirebaseAuthModule; app: FirebaseApp }> | null = null;
  private dbReady: Promise<{ db: Firestore; firestoreModule: FirestoreModule }> | null = null;

  // تهيئة كسولة للمصادقة: تحمّل firebase/app وfirebase/auth عند أول استخدام.
  // تعيد نفس الوعد في كل مرة، فلا تتكرر التهيئة.
  private initAuth() {
    if (!this.authReady) {
      this.authReady = (async () => {
        const appModule = await import('firebase/app');
        const authModule = await import('firebase/auth');
        const app = appModule.initializeApp(firebaseConfig as Record<string, string>);
        return { auth: authModule.getAuth(app), authModule, app };
      })();
    }
    return this.authReady;
  }

  // تهيئة كسولة لـFirestore بعد تهيئة التطبيق؛ تُستدعى فقط عند الاشتراك/الحفظ.
  // تعيد نفس الوعد في كل مرة.
  private initDb() {
    if (!this.dbReady) {
      this.dbReady = (async () => {
        const { app } = await this.initAuth();
        const firestoreModule = await import('firebase/firestore');
        return { db: firestoreModule.getFirestore(app), firestoreModule };
      })();
    }
    return this.dbReady;
  }

  // اشتراك في تغيّرات تسجيل الدخول عبر Firebase Auth (أثر جانبي: مستمع جلسة/شبكة).
  // المدخل: ردّ يُستدعى بالمستخدم أو null. المخرج: دالة إلغاء الاشتراك.
  onAuth(onChange: (user: AuthUser | null) => void) {
    let unsubscribe = () => {};
    // التهيئة غير متزامنة، لذا يُربط المستمع الحقيقي عند اكتمالها ويُحفظ ملغي الاشتراك.
    this.initAuth().then(({ auth, authModule }) => {
      unsubscribe = authModule.onAuthStateChanged(auth, (firebaseUser) =>
        onChange(firebaseUser
          ? {
              uid: firebaseUser.uid,
              email: firebaseUser.email ?? '',
              emailVerified: firebaseUser.emailVerified,
              displayName: firebaseUser.displayName ?? undefined,
            }
          : null));
    });
    return () => unsubscribe();
  }

  // إنشاء حساب بالبريد وكلمة المرور، وضبط الاسم إن أُعطي، ثم إرسال رسالة التحقق (شبكة).
  // يعيد AuthUser بحالة غير موثّقة، أو يرمي Error برمز قصير: exists/password/email/generic.
  async register(email: string, password: string, name?: string) {
    const { auth, authModule } = await this.initAuth();
    try {
      // --- إنشاء الحساب ثم الاسم الاختياري ثم رسالة التحقق ---
      const credential = await authModule.createUserWithEmailAndPassword(auth, email, password);
      if (name?.trim()) await authModule.updateProfile(credential.user, { displayName: name.trim() });
      await authModule.sendEmailVerification(credential.user);
      return { uid: credential.user.uid, email, emailVerified: false, displayName: name?.trim() || undefined };
    } catch (error) {
      // نحوّل أكواد Firebase لأسباب بسيطة تفهمها شاشة الدخول وتعرض نصها المترجم.
      const code = (error as { code?: string })?.code;
      throw new Error(
        code === 'auth/email-already-in-use' ? 'exists'
          : code === 'auth/weak-password' ? 'password'
            : code === 'auth/invalid-email' ? 'email' : 'generic',
      );
    }
  }

  // تسجيل الدخول بالبريد وكلمة المرور عبر Firebase Auth (شبكة).
  // يعيد AuthUser، أو يرمي Error برمز email لبريد غير صالح وauth لغير ذلك.
  async login(email: string, password: string) {
    const { auth, authModule } = await this.initAuth();
    try {
      const credential = await authModule.signInWithEmailAndPassword(auth, email, password);
      return {
        uid: credential.user.uid,
        email,
        emailVerified: credential.user.emailVerified,
        displayName: credential.user.displayName ?? undefined,
      };
    } catch (error) {
      const code = (error as { code?: string })?.code;
      throw new Error(code === 'auth/invalid-email' ? 'email' : 'auth');
    }
  }

  // تسجيل الخروج من Firebase Auth وإنهاء الجلسة المحفوظة في المتصفح.
  async logout() {
    const { auth, authModule } = await this.initAuth();
    await authModule.signOut(auth);
  }

  // إعادة إرسال رسالة التحقق للمستخدم الحالي فقط؛ لا شيء إن لم توجد جلسة.
  async resendVerification() {
    const { auth, authModule } = await this.initAuth();
    if (auth.currentUser) await authModule.sendEmailVerification(auth.currentUser);
  }

  // تجديد رمز الهوية قسرًا حتى يحمل أحدث المطالبات (مثل email_verified بعد التحقق).
  // بدون هذا يبقى الرمز القديم بلا تحقق، فترفض قواعد Firestore الحفظ رغم توثيق البريد.
  private async forceTokenRefresh() {
    const { auth } = await this.initAuth();
    if (auth.currentUser) await auth.currentUser.getIdToken(true);
  }

  // هل الخطأ رفض صلاحيات من Firestore؟ يحدث غالبًا برمز هوية قديم قبل التحقق.
  private isPermissionDenied(error: unknown) {
    return (error as { code?: string })?.code === 'permission-denied';
  }

  // إعادة تحميل بيانات المستخدم من Firebase لالتقاط تحقّق البريد حديثًا (شبكة).
  // يعيد AuthUser المحدّث أو null إن لم توجد جلسة.
  async refreshUser() {
    const { auth, authModule } = await this.initAuth();
    if (!auth.currentUser) return null;
    await authModule.reload(auth.currentUser);
    // reload وحده لا يجدّد رمز الهوية؛ نجبر تجديده حتى ترى Firestore التحقق فورًا.
    await auth.currentUser.getIdToken(true);
    const firebaseUser = auth.currentUser;
    return {
      uid: firebaseUser.uid,
      email: firebaseUser.email ?? '',
      emailVerified: firebaseUser.emailVerified,
      displayName: firebaseUser.displayName ?? undefined,
    };
  }

  // اشتراك حي في مستند users/{userId} في Firestore: onData عند كل تغيّر، وonError عند الفشل.
  // مستند غير موجود يعني طالبًا جديدًا فيُمرَّر emptyData. المخرج: دالة إلغاء الاشتراك.
  subscribe(userId: string, onData: (data: UserData) => void, onError?: () => void) {
    let unsubscribe = () => {};
    let cancelled = false;
    // ربط المستمع؛ عند رفض الصلاحيات نجدّد رمز الهوية مرة واحدة ونعيد الربط،
    // لأن السبب الغالب رمز قديم صدر قبل التحقق من البريد في نفس الجلسة.
    const attach = (retried: boolean) => {
      this.initDb().then(({ db, firestoreModule }) => {
        if (cancelled) return;
        unsubscribe = firestoreModule.onSnapshot(
          firestoreModule.doc(db, 'users', userId),
          (snapshot) => onData(snapshot.exists() ? normalizeData(snapshot.data()) : emptyData()),
          (error) => {
            if (!retried && this.isPermissionDenied(error)) {
              this.forceTokenRefresh()
                .then(() => { if (!cancelled) attach(true); })
                .catch(() => onError?.());
            } else onError?.();
          },
        );
      }).catch(() => onError?.());
    };
    attach(false);
    return () => { cancelled = true; unsubscribe(); };
  }

  // حفظ بيانات الطالب كاملة في مستند users/{userId} (استبدال كامل، شبكة).
  // لا قيمة معادة؛ فشل الشبكة/الصلاحيات يظهر كرفض للوعد.
  async save(userId: string, data: UserData) {
    const { db, firestoreModule } = await this.initDb();
    // JSON round-trip يحذف undefined حتى لا يرفض Firestore الحفظ.
    const payload = JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
    try {
      await firestoreModule.setDoc(firestoreModule.doc(db, 'users', userId), payload);
    } catch (error) {
      // رفض الصلاحيات غالبًا رمز هوية قديم قبل التحقق؛ نجدّده ونعيد المحاولة مرة واحدة.
      if (!this.isPermissionDenied(error)) throw error;
      await this.forceTokenRefresh();
      await firestoreModule.setDoc(firestoreModule.doc(db, 'users', userId), payload);
    }
  }
}
