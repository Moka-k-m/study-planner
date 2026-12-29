/**
 * نقطة تجميع اللغات: يربط كل لغة بقاموس نصوصها، والصفحات تستقبل القاموس المختار باسم text.
 * النصوص نفسها في ملفات كل صفحة داخل ar/ وen/ ويجمّعها ar.ts وen.ts، وقواعد الجمع في pluralization.ts.
 * لإضافة لغة: أنشئ ملف نصوص بنوع Texts، وأضف اللغة إلى نوع Lang، ثم أضفها هنا؛
 * اتجاه الصفحة (RTL/LTR) يُضبط خارج هذا الملف، فلا يكفي التعديل هنا وحده.
 */
import type { Lang } from '../domain/types';
import { ar, type Texts } from './ar';
import { en } from './en';

// إعادة تصدير النوع حتى تستورده الصفحات من هنا دون معرفة ملف اللغة المرجعية
export type { Texts };
/** قاموس النصوص حسب اللغة؛ Record يفرض وجود قاموس لكل قيمة في Lang، فلا تُنسى لغة جديدة. */
export const textsByLanguage: Record<Lang, Texts> = { ar, en };
