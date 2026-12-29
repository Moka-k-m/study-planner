// نصوص صفحة المؤقت: مرحلتا المذاكرة والاستراحة والربط بمادة أو مهمة وإعدادات الدقائق والدورات.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/timer.ts وen/timer.ts).
export const timer = {
  focus: 'Focus',
  breakTime: 'Break',
  start: 'Start',
  pause: 'Pause',
  resume: 'Resume',
  reset: 'Reset',
  cycle: 'Cycle',
  of: 'of',
  linkSubject: 'Link a subject',
  linkTask: 'Link a task',
  none: 'None',
  focusMin: 'Focus minutes',
  breakMin: 'Break minutes',
  cycles: 'Cycles',
  sessionDone: 'Focus session done. Take your break.',
  breakDone: 'Break over. Back to it.',
  loggedMinutes: (m: number) => `${m} study ${m === 1 ? 'minute' : 'minutes'} logged to your stats.`,
  pomodoroSettings: 'Timer settings',
  timerSettingsNote: 'These are the same timer settings on both pages; a change here shows there right away.',
};
