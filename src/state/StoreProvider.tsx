/**
 * ملف حالة التطبيق المركزية (Context): المستخدم وبياناته واللغة وحالة الحفظ.
 * الصفحات لا تتصل بمصدر البيانات مباشرة؛ كل قراءة وتعديل يمر من هنا ومن طبقة البيانات.
 */
import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ReactNode,
} from 'react';
import { adapter } from '../data';
import { textsByLanguage, type Texts } from '../i18n';
import type { AuthUser, Lang, UserData } from '../domain/types';
import { emptyData } from '../domain/types';

/** كل ما تحتاجه الصفحات من الحالة العامة. */
// شكل ما يصل إليه أي مكوّن عبر useStore: الحالة الحالية ودوال تعديلها.
interface StoreValue {
  // المستخدم الحالي أو null، وauthReady تعني انتهاء أول فحص لجلسة الدخول.
  user: AuthUser | null;
  authReady: boolean;
  // بيانات الطالب الحالية؛ فارغة قبل الدخول/التحقق من البريد.
  data: UserData;
  /** نصوص اللغة الحالية؛ كل نص ظاهر للمستخدم يأتي من هنا. */
  text: Texts;
  // اللغة الفعلية المعروضة، ووضع مصدر البيانات (تجريبي/حقيقي).
  lang: Lang;
  mode: 'demo' | 'firebase';
  /** يعدّل بيانات الطالب محليًا فورًا ثم يحفظها بعد مهلة قصيرة لتجميع التعديلات. */
  update: (change: (data: UserData) => UserData) => void;
  // تغيير لغة الواجهة وحفظها (في الإعدادات للموثّق، ومحليًا للزائر).
  setLang: (lang: Lang) => void;
  // إعادة فحص حالة المستخدم من المصدر، مثلًا بعد التحقق من البريد.
  refreshAuth: () => Promise<AuthUser | null>;
  // هل فشل آخر حفظ/اشتراك؟ تعرضه الواجهة تنبيهًا للطالب.
  saveError: boolean;
}

// سياق الحالة؛ null خارج المزوّد حتى يكشف useStore الخطأ مبكرًا.
const StoreContext = createContext<StoreValue | null>(null);

// الوصول لحالة التطبيق من أي مكوّن داخل StoreProvider.
// يرمي خطأ إن استُخدم خارجه بدل إعادة قيم فارغة تخفي المشكلة.
export const useStore = () => {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
};

/**
 * حالة التطبيق المركزية: المستخدم، بياناته، اللغة، والحفظ.
 * الصفحات لا تتصل بـFirebase مباشرة؛ كل شيء يمر من هنا ومن طبقة البيانات.
 */
// المزوّد الجذري: يشترك في المصادقة والبيانات، ويزامن اللغة واتجاه الصفحة،
// ويحفظ التعديلات مجمّعة بعد مهلة قصيرة. المدخل: children فقط.
export function StoreProvider({ children }: { children: ReactNode }) {
  // --- حالة الجلسة والبيانات وخطأ الحفظ ولغة الزائر قبل الدخول ---
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [data, setData] = useState<UserData>(emptyData());
  const [saveError, setSaveError] = useState(false);
  // لغة الزائر محفوظة محليًا بمفتاح zakerha.lang، والافتراضي العربية.
  const [guestLang, setGuestLang] = useState<Lang>(
    () => (localStorage.getItem('zakerha.lang') as Lang) || 'ar');
  // أحدث بيانات في ref حتى تعدّل update على النسخة الحالية دون انتظار إعادة الرسم.
  const dataRef = useRef(data);
  dataRef.current = data;
  // مؤقّت تأجيل الحفظ لتجميع التعديلات المتتالية في حفظ واحد.
  const saveTimer = useRef<number>(0);

  // --- الاشتراك في حالة تسجيل الدخول طوال عمر التطبيق ---
  // أول ردّ منه يعني أن فحص الجلسة انتهى (authReady) أيًّا كانت النتيجة.
  useEffect(() => adapter.onAuth((authUser) => {
    setUser(authUser);
    setAuthReady(true);
  }), []);

  useEffect(() => {
    // --- الاشتراك الحي في بيانات الطالب الموثّق فقط ---
    // بلا مستخدم/تحقق تُصفَّر البيانات، وفشل الاشتراك يظهر كخطأ حفظ،
    // وتغيّر المستخدم أو حالة تحققه يعيد الاشتراك من جديد.
    if (!user || !user.emailVerified) { setData(emptyData()); return; }
    return adapter.subscribe(
      user.uid,
      (nextData) => { setData(nextData); setSaveError(false); },
      () => setSaveError(true),
    );
  }, [user?.uid, user?.emailVerified]);

  // اللغة الفعلية: من إعدادات الطالب الموثّق، وإلا لغة الزائر المحلية.
  const lang: Lang = user?.emailVerified ? data.settings.lang : guestLang;
  useEffect(() => {
    // مزامنة لغة المستند واتجاهه (rtl للعربية) وحفظ الاختيار محليًا للزيارة القادمة.
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('zakerha.lang', lang);
  }, [lang]);

  // تعديل بيانات الطالب: يطبّق change على أحدث نسخة ويعرضها فورًا، ثم يحفظ بعد
  // 250 مللي ثانية من آخر تعديل (debounce) حتى لا يُرسل كل ضغطة حفظًا مستقلًا.
  // لتغيير مهلة التجميع عدّل الرقم هنا؛ فشل الحفظ يضبط saveError.
  const update = useCallback((change: (data: UserData) => UserData) => {
    if (!user) return;
    const nextData = change(dataRef.current);
    setData(nextData);
    dataRef.current = nextData;
    // --- إلغاء الحفظ المجدول السابق وجدولة حفظ واحد بأحدث نسخة ---
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => {
      adapter.save(user.uid, nextData)
        .then(() => setSaveError(false))
        .catch(() => {
          // إعادة محاولة واحدة بعد ثانيتين بأحدث نسخة قبل إظهار خطأ الحفظ،
          // فقد يكون الفشل عابرًا (شبكة لحظية أو تجديد رمز الهوية).
          window.setTimeout(() => {
            adapter.save(user.uid, dataRef.current)
              .then(() => setSaveError(false))
              .catch(() => setSaveError(true));
          }, 2000);
        });
    }, 250);
  }, [user]);

  // تغيير اللغة: تُحفظ محليًا دائمًا، وللموثّق تُحفظ أيضًا داخل إعداداته عبر update
  // فتنتقل معه بين الأجهزة.
  const setLang = useCallback((nextLang: Lang) => {
    setGuestLang(nextLang);
    if (user?.emailVerified) {
      update((current) => ({ ...current, settings: { ...current.settings, lang: nextLang } }));
    }
  }, [user, update]);

  // إعادة قراءة المستخدم من مصدر البيانات وتحديث الحالة إن وُجد؛ يعيد النتيجة للمستدعي.
  const refreshAuth = useCallback(async () => {
    const refreshedUser = await adapter.refreshUser();
    if (refreshedUser) setUser(refreshedUser);
    return refreshedUser;
  }, []);

// قيمة السياق محفوظة بـuseMemo فلا تُبنى من جديد إلا عند تغيّر أحد مكوّناتها.
  const value = useMemo<StoreValue>(() => ({
    user,
    authReady,
    data,
    text: textsByLanguage[lang],
    lang,
    mode: adapter.mode,
    update,
    setLang,
    refreshAuth,
    saveError,
  }), [user, authReady, data, lang, update, setLang, refreshAuth, saveError]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}
