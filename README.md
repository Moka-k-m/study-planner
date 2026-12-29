# ذاكرها صح — منصة تنظيم المذاكرة

منصة عربية (RTL) مع تبديل للإنجليزية: مواد، مهام، جدول أسبوعي، مؤقت بومودورو،
أهداف يومية وأسبوعية، إحصائيات، وسلسلة أيام التزام (streak).

**التقنية:** Vite + React + TypeScript — أبسط اختيار قابل للنشر على Vercel،
والباك إند Firebase (Auth + Firestore) من غير سيرفر خاص.
الهوية البصرية من دفتر المذاكرة: ورق أبيض بسطور خفيفة، فواصل مواد ملونة، حبر أخضر مزرق.
وضع فاتح فقط، موقع عادي بدون PWA أو طباعة أو تصدير.

## التشغيل محليًا

```bash
npm install
npm run dev
```

من غير إعدادات Firebase المنصة بتشتغل في **وضع تخزين محلي**:
الحسابات والبيانات في localStorage على نفس الجهاز، والطالب الجديد يبدأ فارغًا مع إرشاد بداية.
التحقق من الإيميل في الوضع المحلي بمحاكاة الضغط على رابط التفعيل،
وتقدر تمسح بيانات الحساب المحلي من الإعدادات وتبدأ من الصفر.

## ربط Firebase (خطوة بخطوة)

1. ادخل [Firebase Console](https://console.firebase.google.com) وأنشئ مشروعًا جديدًا.
2. **Build → Authentication → Get started** وفعّل مزوّد **Email/Password**.
3. **Build → Firestore Database → Create database** (وضع الإنتاج).
4. في Firestore افتح **Rules** والصق محتوى [`firestore.rules`](firestore.rules) وانشره.
   القواعد تسمح لكل طالب بمستنده هو بس (`users/{uid}`) وبعد تفعيل بريده.
5. **Project settings → Your apps**: أضف تطبيق ويب (</>) وانسخ قيم الإعدادات.
6. انسخ `.env.example` إلى `.env.local` وحط القيم الستة `VITE_FIREBASE_*`.
7. أعد تشغيل `npm run dev`؛ المنصة تتحول تلقائيًا لـFirebase:
   رابط تفعيل حقيقي للإيميل، الدخول مقفول لحد التفعيل، والبيانات تتزامن من Firestore.

> قيم `VITE_FIREBASE_*` إعدادات عميل عامة بطبيعتها؛ الحماية الحقيقية من قواعد Firestore وAuth.

## النشر على Vercel

1. ارفع المشروع على GitHub (أو `vercel` من CLI).
2. في [Vercel](https://vercel.com): **Add New → Project** واستورد الريبو (Vite يُكتشف تلقائيًا، و`vercel.json` جاهز).
3. **Settings → Environment Variables**: ضيف متغيرات `VITE_FIREBASE_*` الستة.
4. **Deploy** وخد الرابط المباشر.
5. في Firebase: **Authentication → Settings → Authorized domains** وضيف دومين Vercel
   عشان روابط تفعيل الإيميل تشتغل من الموقع المنشور.

## المميزات

- حسابات بإيميل وباسورد + تحقق إيميل قبل الدخول.
- مواد (اسم، لون، ملاحظات): إضافة/تعديل/حذف بتأكيد يعرض ما سيُحذف + تراجع.
- مهام بمادة أو عامة، موعد، حالة، أولوية، بحث وفلترة.
- جدول أسبوعي ثابت يبدأ السبت + جلسات بتاريخ، وكشف تعارض.
- بومودورو قابل للتعديل يرتبط بمادة/مهمة ويسجل الجلسات، صوت وإشعار اختياريان.
- أهداف رقمية بتقدم تلقائي + نصية، يومية وأسبوعية (الأسبوع من السبت).
- تنبيهات قبل مواعيد المذاكرة وتسليم المهام أثناء فتح المنصة، بتوقيت قابل للتعديل.
- لوحة تحكم: خطة اليوم، مهام قادمة، رسم آخر ٧ أيام، تقدم الأهداف، سلسلة الالتزام.
- بحث شامل، عربي RTL/إنجليزي LTR، متجاوب، تنقل سفلي موبايل وجانبي ديسكتوب.

## خريطة المشروع: كل ملف مسؤول عن إيه

```
src/main.tsx                 نقطة البداية: يركّب التطبيق والتنسيقات
src/app/App.tsx              يختار الشاشة حسب حالة الدخول والتفعيل
src/app/AuthPage.tsx         تسجيل الدخول وإنشاء الحساب
src/app/VerifyEmailPage.tsx  انتظار تفعيل البريد
src/app/AppShell.tsx         التنقل الجانبي/السفلي وتبديل الصفحات والبحث الشامل
src/app/SearchResults.tsx    نتائج البحث الشامل

src/pages/DashboardPage.tsx  لوحة اليوم والإحصائيات وتقدم الأهداف
src/pages/SubjectsPage.tsx   المواد
src/pages/TasksPage.tsx      المهام
src/pages/SchedulePage.tsx   الجدول الأسبوعي والجلسات بتاريخ
src/pages/TimerPage.tsx      مؤقت البومودورو
src/pages/GoalsPage.tsx      الأهداف والإحصائيات
src/pages/SettingsPage.tsx   اللغة والتنبيهات والمؤقت والحساب
src/pages/secondaryPages.tsx تجميع الصفحات الثانوية في حزمة كسولة واحدة للخفة

src/components/              مكونات مشتركة: Modal وConfirmDialog وToast
                             وEmptyState وProgressBar وLogo
src/state/StoreProvider.tsx  الحالة العامة: المستخدم والبيانات واللغة والحفظ
src/hooks/useReminders.ts    محرك تنبيهات المتصفح
src/hooks/useSearch.ts       البحث الشامل

src/domain/types.ts          أنواع البيانات والقيم الافتراضية وألوان المواد
src/domain/dates.ts          التاريخ والأسبوع من السبت وتعارض المواعيد
src/domain/stats.ts         حسابات الإحصائيات والأهداف والسلسلة
src/domain/format.ts         تنسيق الأرقام والتواريخ والأوقات
src/domain/subjects.ts       البحث عن مادة مرتبطة بعنصر

src/data/index.ts            اختيار مصدر البيانات الوحيد
src/data/dataAdapter.ts      عقد طبقة البيانات وتطبيع البيانات الناقصة
src/data/localAdapter.ts     حسابات وبيانات localStorage عند غياب Firebase
src/data/firebaseAdapter.ts  Firebase Auth وFirestore بتحميل كسول
src/data/firebaseConfig.ts   قراءة متغيرات بيئة Firebase

src/i18n/ar.ts               مجمّع النصوص العربية من ملفات الأقسام
src/i18n/ar/*.ts             نصوص كل صفحة/قسم عربيًا (common وauth وdashboard وsubjects وtasks وschedule وtimer وgoals وsettings)
src/i18n/en.ts               مجمّع النصوص الإنجليزية من ملفات الأقسام
src/i18n/en/*.ts             نصوص كل صفحة/قسم إنجليزيًا بنفس مفاتيح العربية
src/i18n/pluralization.ts    قواعد الجمع العربية وصياغة المدد
src/i18n/index.ts            قاموس النصوص حسب اللغة
src/styles/index.css         مجمّع الأنماط فقط: يستورد base ثم ملفات الصفحات بالترتيب
src/styles/base.css          المشترك: متغيرات :root والأزرار والنماذج والتنقل والنوافذ والـtoast
src/styles/*.css             شكل كل صفحة في ملفها: auth وdashboard وsubjects وtasks
                             وschedule وtimer وgoals وsettings (وتجاوبها مع الشاشات داخلها)
firestore.rules              قواعد أمان Firestore الجاهزة للنسخ
DESIGN.md                    وثيقة التصميم المعتمدة
design/mockups.html          نماذج الشاشات المعتمدة
```

## أين تعدّل إيه

- **الألوان والخط والمسافات:** متغيرات `:root` أعلى `src/styles/base.css`.
- **شكل صفحة بعينها (ترتيبها وتصميمها):** ملفها في `src/styles/` باسمها
  (`dashboard.css` للوحة اليوم، `tasks.css` للمهام... إلخ)، ونصوصها في
  `src/i18n/ar/` و`src/i18n/en/` بنفس الاسم. المشترك بين الصفحات في `base.css`،
  و`index.css` مجمّع استيراد فقط فلا تضف قواعد فيه.
- **أي نص ظاهر للمستخدم:** أضفه بمفتاح واحد في ملف صفحته داخل `src/i18n/ar/` وملفه المقابل داخل `src/i18n/en/` (والمشترك بين الصفحات في `common.ts`)،
  واستخدمه في الصفحة عبر `text.المفتاح`. لا تكتب نصًا ظاهرًا داخل الصفحات.
- **منطق الحسابات:** التاريخ في `src/domain/dates.ts`، والإحصائيات والأهداف
  والسلسلة في `src/domain/stats.ts`، بعيدًا عن الواجهة.
- **شكل البيانات المحفوظة:** `src/domain/types.ts`، مع تحديث `normalizeData`
  في `src/data/dataAdapter.ts` لو أضفت مجموعة أو حقلًا له قيمة افتراضية.
- **طريقة الحفظ والدخول:** `src/data/` فقط؛ الصفحات لا تعرف Firebase ولا localStorage.
- **الحالة العامة والحفظ المؤجل:** `src/state/StoreProvider.tsx`.

## إضافة صفحة جديدة خطوة بخطوة

1. أنشئ `src/pages/اسمPage.tsx` وصدّر مكوّنًا واحدًا باسم واضح.
2. أضف اسم الصفحة لنوع `View` في `src/app/AppShell.tsx`.
3. أضف عنصر تنقل في مصفوفة `nav` هناك، بنص من ملف صفحتها في `src/i18n/ar/` و`src/i18n/en/` (أو `common.ts` لعنصر التنقل) وأيقونة Lucide.
   على الموبايل الشريط السفلي خمسة عناصر فقط؛ الصفحات الإضافية تدخل قائمة «المزيد».
4. اعرض الصفحة في جسم `AppShell` عند تطابق `view`.
5. أنشئ `src/styles/اسمها.css` لشكلها واستورده في `src/styles/index.css` بعد `base.css`.
6. لو الصفحة ثانوية، صدّرها من `src/pages/secondaryPages.tsx` وحمّلها بـ`lazy`
   مثل الجدول والمؤقت، حتى لا تثقل شاشة الدخول.

## إضافة حقل جديد خطوة بخطوة

مثال: حقل «ملحوظة» جديد لأي عنصر.

1. أضف الحقل لنوع العنصر في `src/domain/types.ts`، واجعله اختياريًا (`?`)
   حتى لا تنكسر بيانات الطلاب المحفوظة قبل الإضافة.
2. لو له قيمة افتراضية لازمة، عالج غيابه في `normalizeData` أو عند القراءة في الصفحة.
3. أضف نص التسمية في ملف الصفحة المسؤولة داخل `src/i18n/ar/` و`src/i18n/en/`.
4. أضف حقل الإدخال في نموذج الصفحة المسؤولة، واحفظه عبر `update` من `useStore`.
5. اعرضه في قائمة الصفحة، ثم شغّل `npm run build` و`npm run lint`.

## الأداء

- شاشة الدخول تحمل الحزمة الأساسية فقط (React + الواجهة): نحو ٢٤٩KB قبل الضغط،
  وحوالي ٨٠KB بعد gzip، وCSS نحو ٣٫٨KB بعد gzip.
- باقي الشاشات مقسمة: AppShell نحو ٨٫٢KB والصفحات الثانوية نحو ٤٫٧KB بعد gzip،
  تتحمل عند الحاجة بعد الدخول.
- Firebase لا يدخل الحزمة الأولية أصلًا: Auth يتحمل عند فتح الموقع المربوط فقط،
  وFirestore يتحمل بعد تسجيل الدخول، وكلاهما خارج مسار الوضع التجريبي.
- خط واحد بثلاثة أوزان، أيقونات SVG خطية، ولا صور كبيرة في الواجهة.
