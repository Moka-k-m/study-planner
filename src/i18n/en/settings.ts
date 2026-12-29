// نصوص صفحة الإعدادات: اللغة والصوت والإشعارات والتنبيهات المسبقة والحساب ومسح البيانات التجريبية.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/settings.ts وen/settings.ts).
export const settings = {
  language: 'Language',
  arabic: 'العربية',
  english: 'English',
  sound: 'Sound when the timer ends',
  notify: 'Browser notification when the timer ends',
  reminders: 'Reminders before study slots and task deadlines',
  reminderLead: 'Remind me before by',
  reminderStudy: (n: string, m: number) => `${n} study in ${m} ${m === 1 ? 'minute' : 'minutes'}`,
  reminderTask: (n: string, m: number) => `"${n}" is due in ${m} ${m === 1 ? 'minute' : 'minutes'}`,
  clearDemo: 'Clear demo data and start fresh',
  clearDemoConfirm: 'Everything in the demo account will be deleted. Sure?',
  settingsSaved: 'Settings saved.',
  notifications: 'Notifications',
  dataSection: 'Data',
  account: 'Account',
  notifyDenied: 'The browser blocked notifications. Allow them in browser settings if you want them.',
};
