/**
 * مجمّع النصوص الإنجليزية: النصوص نفسها موزعة على ملفات لكل صفحة/قسم داخل مجلد en/
 * بنفس تقسيم ar/ ومفاتيحه تمامًا (common وauth وdashboard وsubjects وtasks وschedule
 * وtimer وgoals وsettings). لتعديل نص صفحة معينة افتح ملفها في en/ وعدّله هناك.
 * هذا الملف يدمج الأقسام في كائن واحد اسمه en، ونوع Texts يفرض تطابق المفاتيح مع العربية.
 */
import type { Texts } from './ar';
import { common } from './en/common';
import { auth } from './en/auth';
import { dashboard } from './en/dashboard';
import { subjects } from './en/subjects';
import { tasks } from './en/tasks';
import { schedule } from './en/schedule';
import { timer } from './en/timer';
import { goals } from './en/goals';
import { settings } from './en/settings';

/** كل نصوص الواجهة الإنجليزية مجمّعة من ملفات الأقسام، بنوع Texts حتى لا يُنسى مفتاح. */
export const en: Texts = {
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
