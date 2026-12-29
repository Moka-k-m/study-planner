/**
 * مجمّع النصوص العربية: النصوص نفسها موزعة على ملفات لكل صفحة/قسم داخل مجلد ar/
 * (common للمشترك، وauth وdashboard وsubjects وtasks وschedule وtimer وgoals وsettings).
 * لتعديل نص صفحة معينة افتح ملفها في ar/ وعدّله هناك، وبنفس المفتاح في en/.
 * هذا الملف يدمج الأقسام في كائن واحد اسمه ar حتى تستعمله الصفحات كما هو دون تغيير،
 * وهو المرجع الذي يُشتق منه نوع Texts أسفل الملف.
 */
import { common } from './ar/common';
import { auth } from './ar/auth';
import { dashboard } from './ar/dashboard';
import { subjects } from './ar/subjects';
import { tasks } from './ar/tasks';
import { schedule } from './ar/schedule';
import { timer } from './ar/timer';
import { goals } from './ar/goals';
import { settings } from './ar/settings';

/** كل نصوص الواجهة العربية مجمّعة من ملفات الأقسام؛ ترتيب الدمج لا يهم ما دامت المفاتيح فريدة. */
export const ar = {
  ...common,
  ...auth,
  ...dashboard,
  ...subjects,
  ...tasks,
  ...schedule,
  ...timer,
  ...goals,
  ...settings,
};
/** شكل النصوص الذي يجب أن تلتزم به كل لغة؛ إضافة مفتاح في أي قسم عربي تُلزمك بإضافته
 * في قسمه الإنجليزي المقابل وإلا فشل فحص الأنواع. */
export type Texts = typeof ar;
