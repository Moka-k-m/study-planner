/**
 * ملف نقطة اختيار مصدر البيانات الوحيدة: يصدّر نسخة adapter واحدة لبقية التطبيق.
 * Firebase عند اكتمال إعداداته، وإلا المحول المحلي التجريبي.
 */
import type { DataAdapter } from './dataAdapter';
import { isFirebaseConfigured } from './firebaseConfig';
import { FirebaseAdapter } from './firebaseAdapter';
import { LocalAdapter } from './localAdapter';

// إعادة تصدير نوع العقد حتى تستورده بقية الملفات من هنا دون معرفة التنفيذ.
export type { DataAdapter };

/** نقطة اختيار مصدر البيانات الوحيدة في التطبيق كله. */
// النسخة الوحيدة المستخدمة في التطبيق كله؛ تُنشأ مرة واحدة عند تحميل الملف.
// لتغيير مصدر البيانات غيّر إعدادات Firebase (firebaseConfig.ts) لا هذا السطر.
export const adapter: DataAdapter = isFirebaseConfigured ? new FirebaseAdapter() : new LocalAdapter();
