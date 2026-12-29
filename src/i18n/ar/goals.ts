// نصوص صفحة الأهداف: الأنواع اليومية والأسبوعية وكلمات العدّ وحذف الهدف.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/goals.ts وen/goals.ts).
import { arabicCount, arabicHours, arabicMinutes } from '../pluralization';
export const goals = {
  goalsTitle: 'أهدافك',
  daily: 'يومية',
  weekly: 'أسبوعية',
  addGoal: 'ضيف هدف',
  goalKind: 'نوع الهدف',
  goalTarget: 'الهدف الرقمي',
  goalText: 'نص الهدف',
  gDailyHours: 'ساعات مذاكرة اليوم',
  gDailyTasks: 'مهام مكتملة اليوم',
  gWeeklyHours: 'ساعات مذاكرة الأسبوع',
  gWeeklyTasks: 'مهام مكتملة الأسبوع',
  gTextDaily: 'هدف نصي يومي',
  gTextWeekly: 'هدف نصي أسبوعي',
  hoursWord: arabicHours,
  tasksWord: (n: number) => arabicCount(n, 'مهمة واحدة', 'مهمتين', 'مهام', 'مهمة'),
  minutesWord: arabicMinutes,
  noGoals: 'مفيش أهداف للفترة دي.',
  noGoalsHint: 'حدد هدف صغير واضح وابدأ.',
  deleteGoalTitle: 'حذف الهدف؟',
};
