import type { Texts } from './ar';
import { englishDuration } from './pluralization';

/** كل نصوص الواجهة الإنجليزية، بنفس مفاتيح ar.ts وترتيبها تمامًا؛ نوع Texts يفرض التطابق.
 * الجمع الإنجليزي هنا بسيط: صيغة للمفرد عند 1 وصيغة للجمع فيما عداه (بما فيه الصفر)،
 * إلا العدّادات التي لها صياغة خاصة للصفر. بعض مدخلات الدوال بلا نوع مكتوب لأنها موروثة من Texts. */
export const en: Texts = {
  // الهوية والدخول والتفعيل
  appName: 'Zakerha Sah', tagline: 'Your digital study notebook',
  login: 'Sign in', register: 'Create account', email: 'Email', password: 'Password',
  // greeting(n): تحية باسم المستخدم n
  loginBtn: 'Sign in', registerBtn: 'Create account', nameOptional: 'Your name (optional)', greeting: (n: string) => `Hi, ${n}`,
  demoMode: 'Local demo mode', demoHint: 'Data stays on this device until Firebase is connected.',
  verifyTitle: 'Verify your email', verifyBody: 'We sent a verification link to your email. Open it, then come back.',
  verifyResend: 'Resend link', verifyCheck: "I've verified, let me in", verifyDemo: 'Simulate clicking the verification link (demo)',
  // التنقل الرئيسي والبحث العام وبحث المهام
  logout: 'Sign out', dashboard: 'Today', subjects: 'Subjects', tasks: 'Tasks', schedule: 'Schedule',
  timer: 'Timer', goals: 'Goals', settings: 'Settings', more: 'More', search: 'Search subjects or tasks…', searchTasks: 'Search your tasks only…',
  // subjectFilterActive(n): شارة توضح أن المهام معروضة لمادة اسمها n
  subjectFilterActive: (n: string) => `Showing tasks: ${n}`, clearFilter: 'Clear filter',
  // لوحة اليوم؛ duration(min) دالة مدة إنجليزية من pluralization.ts
  today: 'Today', todayPlan: "Today's plan", upcomingTasks: 'Upcoming tasks', weekStudy: 'Study this week', duration: englishDuration,
  doneTasksWeek: 'Tasks done this week', goalProgress: 'Goal progress', noPlanToday: 'No study slots today.',
  addSlotHint: 'Add a slot from the schedule to see it here.', noUpcoming: 'No upcoming tasks. All clear.',
  // المواد، ومعها أفعال عامة تُستخدم في نوافذ أخرى أيضًا
  addSubject: 'Add subject', editSubject: 'Edit subject', subjectName: 'Subject name', color: 'Color', note: 'Note (optional)',
  save: 'Save', cancel: 'Cancel', delete: 'Delete', edit: 'Edit', add: 'Add',
  // deleteSubjectBody(n, t, s): اسم المادة وعدد مهامها وعدد مواعيدها
  deleteSubjectTitle: 'Delete subject?', deleteSubjectBody: (n, t, s) => `"${n}" will be deleted with ${t} ${t === 1 ? 'task' : 'tasks'} and ${s} study ${s === 1 ? 'slot' : 'slots'}. You can undo right after deleting.`,
  // عدّادات بطاقة المادة؛ الصفر له صياغة خاصة بدل «0 tasks»
  openTasksCount: (n: number) => n === 0 ? 'No open tasks' : `${n} open ${n === 1 ? 'task' : 'tasks'}`,
  weeklySlotsCount: (n: number) => n === 0 ? 'No weekly slots' : `${n} weekly ${n === 1 ? 'slot' : 'slots'}`,
  // أسماء ألوان المواد بنفس ترتيب ar.ts تمامًا حتى يقابل الفهرس اللون نفسه
  colorNames: ['Teal', 'Blue', 'Purple', 'Pink', 'Orange', 'Gold', 'Green', 'Cyan', 'Red', 'Indigo'],
  noSubjects: 'No subjects yet.', noSubjectsHint: 'Add your first subject to build your schedule and tasks on it.',
  // المهام: النموذج والحالات والأولويات والمرشحات والحذف
  addTask: 'Add task', editTask: 'Edit task', taskTitle: 'Task title', subject: 'Subject', general: 'General (no subject)',
  due: 'Due date', status: 'Status', priority: 'Priority',
  stTodo: 'Not started', stDoing: 'In progress', stDone: 'Done',
  prLow: 'Low', prNormal: 'Normal', prHigh: 'High',
  all: 'All', noTasks: 'No tasks here.', noTasksHint: 'Add your first task and set its due date.',
  overdue: 'Overdue', deleteTaskTitle: 'Delete task?', deleteConfirm: 'It will be deleted, and you can undo right after. Sure?',
  // الجدول: مواعيد أسبوعية ثابتة وجلسات بتاريخ، مع رسالتي التعارض ومدى الوقت
  weeklySchedule: 'Weekly schedule', addWeekly: 'Recurring weekly slot', addDated: 'One-off dated session',
  weekday: 'Day', date: 'Date', from: 'From', to: 'To', sessionTitle: 'Session title (optional)',
  conflict: 'This slot overlaps an existing one at the same time.',
  invalidRange: 'End time must be after start time.',
  noSchedule: 'Schedule is empty.', noScheduleHint: 'Add your fixed weekly slots and one-off dated sessions.',
  datedSessions: 'Upcoming one-off sessions', deleteSlotTitle: 'Delete slot?',
  // أسماء الأيام تبدأ بالأحد كما في ar.ts، والفهرس نفسه يعني اليوم نفسه في اللغتين
  days: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  daysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
  // المؤقت: مرحلتا المذاكرة والاستراحة، والربط بمادة أو مهمة، وإعدادات الدقائق والدورات
  focus: 'Focus', breakTime: 'Break', start: 'Start', pause: 'Pause', resume: 'Resume', reset: 'Reset',
  cycle: 'Cycle', of: 'of', linkSubject: 'Link a subject', linkTask: 'Link a task', none: 'None',
  focusMin: 'Focus minutes', breakMin: 'Break minutes', cycles: 'Cycles',
  sessionDone: 'Focus session done. Take your break.', breakDone: 'Break over. Back to it.',
  // loggedMinutes(m): تأكيد تسجيل m دقيقة مذاكرة بعد انتهاء الجلسة
  loggedMinutes: (m) => `${m} study ${m === 1 ? 'minute' : 'minutes'} logged to your stats.`,
  // الأهداف اليومية والأسبوعية: أنواع رقمية (ساعات/مهام) ونصية حرة
  goalsTitle: 'Your goals', daily: 'Daily', weekly: 'Weekly', addGoal: 'Add goal',
  goalKind: 'Goal type', goalTarget: 'Numeric target', goalText: 'Goal text',
  gDailyHours: 'Study hours today', gDailyTasks: 'Tasks done today',
  gWeeklyHours: 'Study hours this week', gWeeklyTasks: 'Tasks done this week',
  gTextDaily: 'Daily text goal', gTextWeekly: 'Weekly text goal',
  // كلمات العدّ للأهداف، كلها بصيغة المفرد عند 1 والجمع فيما عداه
  hoursWord: (n: number) => `${n} ${n === 1 ? 'hour' : 'hours'}`, tasksWord: (n: number) => `${n} ${n === 1 ? 'task' : 'tasks'}`, minutesWord: (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'}`, noGoals: 'No goals for this period.', noGoalsHint: 'Set a small, clear goal and start.',
  // الإعدادات: اللغة والصوت والإشعارات والتنبيهات المسبقة ومسح البيانات التجريبية
  language: 'Language', arabic: 'العربية', english: 'English',
  sound: 'Sound when the timer ends', notify: 'Browser notification when the timer ends',
  reminders: 'Reminders before study slots and task deadlines', reminderLead: 'Remind me before by',
  // نصا التنبيه المسبق: reminderStudy(n, m) لمادة وreminderTask(n, m) لمهمة، قبل الموعد بـm دقيقة
  reminderStudy: (n, m) => `${n} study in ${m} ${m === 1 ? 'minute' : 'minutes'}`,
  reminderTask: (n, m) => `"${n}" is due in ${m} ${m === 1 ? 'minute' : 'minutes'}`,
  clearDemo: 'Clear demo data and start fresh', clearDemoConfirm: 'Everything in the demo account will be deleted. Sure?',
  // نتائج البحث ورسائل الأخطاء والتراجع بعد الحذف
  searchResults: 'Search results', noResults: 'No matching results.',
  errEmail: 'Enter a valid email address.', errPassword: 'Password must be at least 6 characters.',
  errAuth: 'Wrong email or password.', errExists: 'This email is already registered. Try signing in.',
  errGeneric: 'Something went wrong. Try again.', errName: 'Enter the subject name.', errTitle: 'Enter the task title.',
  undo: 'Undo', deleted: 'Deleted.',
  // إحصاءات إضافية وأقسام الإعدادات وتنبيه الحاجة لمادة أولًا
  weekChart: 'Last 7 days of study', totalMinutes: 'Total study minutes',
  streak: 'Day study streak', settingsSaved: 'Settings saved.',
  pomodoroSettings: 'Timer settings', timerSettingsNote: 'These are the same timer settings on both pages; a change here shows there right away.', notifications: 'Notifications', dataSection: 'Data',
  needSubjectFirst: 'Add a subject first to create a study slot.',
  // خطوات البداية للمستخدم الجديد، بترتيب تنفيذها
  onboardTitle: 'Welcome to your new notebook',
  onboard1: 'Add your subjects and pick a color for each.',
  onboard2: 'Put your weekly study times in the schedule.',
  onboard3: 'Add your tasks, set a daily goal, and start the timer.',
  // حالات عامة: الحساب والتحميل وفشل الحفظ ورفض إذن التنبيهات وحذف الهدف
  account: 'Account', loading: 'Loading…',
  saveError: 'We could not save right now. Check your connection and try again.',
  notifyDenied: 'The browser blocked notifications. Allow them in browser settings if you want them.',
  deleteGoalTitle: 'Delete goal?',
};
