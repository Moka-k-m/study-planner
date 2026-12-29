// نصوص صفحة الأهداف: الأنواع اليومية والأسبوعية وكلمات العدّ وحذف الهدف.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/goals.ts وen/goals.ts).
export const goals = {
  goalsTitle: 'Your goals',
  daily: 'Daily',
  weekly: 'Weekly',
  addGoal: 'Add goal',
  goalKind: 'Goal type',
  goalTarget: 'Numeric target',
  goalText: 'Goal text',
  gDailyHours: 'Study hours today',
  gDailyTasks: 'Tasks done today',
  gWeeklyHours: 'Study hours this week',
  gWeeklyTasks: 'Tasks done this week',
  gTextDaily: 'Daily text goal',
  gTextWeekly: 'Weekly text goal',
  hoursWord: (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`,
  tasksWord: (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`,
  minutesWord: (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`,
  noGoals: 'No goals for this period.',
  noGoalsHint: 'Set a small, clear goal and start.',
  deleteGoalTitle: 'Delete goal?',
};
