// نصوص صفحة المواد: النموذج وعدّادات البطاقة وأسماء الألوان وحذف المادة.
// عدّل نصوص هذا القسم هنا فقط، وبنفس المفتاح في ملف اللغة الأخرى (ar/subjects.ts وen/subjects.ts).
export const subjects = {
  addSubject: 'Add subject',
  editSubject: 'Edit subject',
  subjectName: 'Subject name',
  color: 'Color',
  note: 'Note (optional)',
  deleteSubjectTitle: 'Delete subject?',
  deleteSubjectBody: (n: string, t: number, s: number) => `"${n}" will be deleted with ${t} ${t === 1 ? 'task' : 'tasks'} and ${s} study ${s === 1 ? 'slot' : 'slots'}. You can undo right after deleting.`,
  openTasksCount: (n: number) => n === 0 ? 'No open tasks' : `${n} open ${n === 1 ? 'task' : 'tasks'}`,
  weeklySlotsCount: (n: number) => n === 0 ? 'No weekly slots' : `${n} weekly ${n === 1 ? 'slot' : 'slots'}`,
  colorNames: ['Teal', 'Blue', 'Purple', 'Pink', 'Orange', 'Gold', 'Green', 'Cyan', 'Red', 'Indigo'],
  noSubjects: 'No subjects yet.',
  noSubjectsHint: 'Add your first subject to build your schedule and tasks on it.',
  errName: 'Enter the subject name.',
};
