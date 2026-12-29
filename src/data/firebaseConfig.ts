/**
 * ملف إعدادات Firebase العامة المقروءة من متغيرات البيئة وقت البناء (VITE_FIREBASE_*).
 * لتغيير مشروع Firebase عدّل قيم هذه المتغيرات في بيئة البناء/النشر، لا القيم هنا.
 * هذه القيم ظاهرة في المتصفح بطبيعتها؛ الحماية الفعلية من Auth وقواعد Firestore.
 */
// إعدادات عميل Firebase العامة من متغيرات البيئة؛ الحماية من Auth وقواعد Firestore.
export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY as string | undefined,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN as string | undefined,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID as string | undefined,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET as string | undefined,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID as string | undefined,
  appId: import.meta.env.VITE_FIREBASE_APP_ID as string | undefined,
};
// يعتبر Firebase مهيّأً فقط بوجود apiKey وprojectId وappId معًا؛ غياب أيٍّ منها
// يجعل التطبيق يعمل بالوضع التجريبي المحلي (الاختيار في index.ts).
export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId);
