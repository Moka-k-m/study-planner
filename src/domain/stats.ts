/**
 * ملف حسابات الإحصائيات الخالصة: دقائق المذاكرة وتقدّم الأهداف وسلسلة الأيام.
 * كلها دوال تأخذ UserData وتعيد أرقامًا بلا آثار جانبية، والأسبوع يبدأ السبت.
 */
import type { Goal, UserData } from './types';
import { startOfWeekSaturday, toDateKey } from './dates';

/** حسابات الإحصائيات والأهداف والسلسلة، منفصلة عن الواجهة حتى يسهل اختبارها وتعديلها. */
// مجموع دقائق جلسات المذاكرة المنتهية في يوم محدد بمفتاح yyyy-mm-dd.
// الاعتماد على endedAt يعني أن الجلسة تُحسب في يوم انتهائها لا بدايتها.
export const studyMinutesOnDate = (data: UserData, dateKey: string) =>
  data.logs
    .filter((log) => toDateKey(new Date(log.endedAt)) === dateKey)
    .reduce((total, log) => total + log.minutes, 0);

// مجموع دقائق المذاكرة منذ بداية الأسبوع الحالي (السبت 00:00) حتى الآن.
export const studyMinutesThisWeek = (data: UserData) => {
  const weekStart = startOfWeekSaturday().getTime();
  return data.logs
    .filter((log) => log.endedAt >= weekStart)
    .reduce((total, log) => total + log.minutes, 0);
};

// عدد المهام المنجزة منذ لحظة معينة (completedAt غير فارغ ولا يسبقها).
export const countTasksCompletedSince = (data: UserData, fromTimestamp: number) =>
  data.tasks.filter((task) => task.completedAt !== null && task.completedAt >= fromTimestamp).length;

// تقدّم هدف واحد: يعيد القيمة الحالية والهدف الرقمي بنفس الوحدة (ساعات أو مهام أو 0/1).
// الأهداف النصية (الافتراضية) تقدّمها done فقط: 1 عند الإنجاز و0 قبله.
export function calculateGoalProgress(data: UserData, goal: Goal): { value: number; target: number } {
  // --- كل نوع هدف يُحسب من مصدره: سجلات المذاكرة للساعات والمهام المنجزة للمهام ---
  switch (goal.kind) {
    case 'daily-hours':
      return { value: studyMinutesOnDate(data, toDateKey()) / 60, target: goal.target };
    case 'weekly-hours':
      return { value: studyMinutesThisWeek(data) / 60, target: goal.target };
    case 'daily-tasks': {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      return { value: countTasksCompletedSince(data, todayStart.getTime()), target: goal.target };
    }
    case 'weekly-tasks':
      return { value: countTasksCompletedSince(data, startOfWeekSaturday().getTime()), target: goal.target };
    default:
      return { value: goal.done ? 1 : 0, target: 1 };
  }
}

/** أيام متتالية فيها مذاكرة؛ اليوم الفارغ لا يكسر سلسلة الأمس قبل انتهائه. */
// عدد الأيام المتتالية ذات مذاكرة حتى اليوم أو أمس.
// اليوم الفارغ لا يكسر السلسلة قبل انتهائه، فيبدأ العدّ من أمس عندها.
export function calculateStudyStreak(data: UserData): number {
  let count = 0;
  const day = new Date();
  if (studyMinutesOnDate(data, toDateKey(day)) === 0) day.setDate(day.getDate() - 1);
  // --- الرجوع يومًا بيوم ما دام في اليوم مذاكرة، والتوقف عند أول يوم فارغ ---
  while (studyMinutesOnDate(data, toDateKey(day)) > 0) {
    count++;
    day.setDate(day.getDate() - 1);
  }
  return count;
}
