/**
 * صفحة الأهداف والإحصائيات.
 * أقسامها: إحصائيات الأسبوع، قائمة أهداف الفترة الحالية مع أشرطة تقدّم،
 * نافذة إضافة هدف، وتأكيد حذف مع تراجع.
 * الأهداف نوعان: رقمية تُحسب تلقائيًا (ساعات/مهام)، ونصية يعلّمها المستخدم يدويًا.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { NumberField } from '../components/NumberField';
import { ProgressBar } from '../components/ProgressBar';
import { useToast } from '../components/Toast';
import type { Goal, GoalKind } from '../domain/types';
import { createId } from '../domain/types';
import { toDateKey, weekKeyForDate, startOfWeekSaturday } from '../domain/dates';
import { formatNumber } from '../domain/format';
import { calculateGoalProgress, calculateStudyStreak, countTasksCompletedSince, studyMinutesThisWeek } from '../domain/stats';

/**
 * مكوّن صفحة الأهداف. بلا مدخلات (props)؛ يقرأ البيانات والنصوص من المخزن.
 * المخرجات: الواجهة. الآثار الجانبية: حفظ هدف جديد، تبديل إنجاز هدف نصي،
 * حذف هدف (مع إشعار تراجع) — كلها عبر update.
 */
export function GoalsPage() {
  const { data, text, lang, update } = useStore();
  const toast = useToast();
  // حالة الواجهة: الهدف الجاري حذفه، فتح نافذة الإضافة، وحقول النموذج.
  // القيمة الافتراضية للهدف الرقمي 2 (ساعتان أو مهمتان)؛ غيّرها هنا.
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [adding, setAdding] = useState(false);
  const [kind, setKind] = useState<GoalKind>('daily-hours');
  const [target, setTarget] = useState(2);
  const [goalText, setGoalText] = useState('');
  // مفتاح الفترة يفصل أهداف كل يوم/أسبوع عن غيرها: اليومي بمفتاح التاريخ
  // والأسبوعي بمفتاح الأسبوع، فتختفي أهداف الفترة الماضية من القائمة تلقائيًا.
  const isText = kind.startsWith('text');
  const periodKey = kind.includes('weekly') ? weekKeyForDate() : toDateKey();
  const current = data.goals.filter((goal) => goal.periodKey === (goal.kind.includes('weekly') ? weekKeyForDate() : toDateKey()));
  // ترجمة نوع الهدف إلى نصّه المعروض حسب لغة الواجهة الحالية.
  const kindLabel = (k: GoalKind) => ({
    'daily-hours': text.gDailyHours, 'daily-tasks': text.gDailyTasks,
    'weekly-hours': text.gWeeklyHours, 'weekly-tasks': text.gWeeklyTasks,
    'text-daily': text.gTextDaily, 'text-weekly': text.gTextWeekly,
  }[k]);

  // حفظ هدف جديد للفترة الحالية ثم إغلاق النافذة ومسح النص.
  // الهدف النصي هدفه الرقمي 1 وإنجازه يدوي، والرقمي حدّه الأدنى 0.5
  // (غيّر الحد هنا وفي min/step بحقل الإدخال معًا). لا حفظ إن كان النص فارغًا.
  // أثر جانبي: إضافة الهدف وحفظه عبر update.
  const save = () => {
    if (isText && !goalText.trim()) return;
    update((current) => ({
      ...current,
      goals: [...current.goals, { id: createId(), kind, target: isText ? 1 : Math.max(0.5, target), text: isText ? goalText.trim() : undefined, periodKey, done: false, createdAt: Date.now() }],
    }));
    setAdding(false); setGoalText('');
  };

  return (
    <div className="page">
      <header className="page-head ruled">
        <h1>{text.goalsTitle}</h1>
        <button className="btn primary" onClick={() => setAdding(true)}><Plus size={18} />{text.addGoal}</button>
      </header>
      {/* إحصائيات الأسبوع: تظهر فقط بعد أول جلسة مذاكرة مسجلة */}
      {data.logs.length > 0 && (
      <section className="stats-row" aria-label="stats">
        <div className="stat"><strong>{text.duration(studyMinutesThisWeek(data))}</strong><span>{text.weekStudy}</span></div>
        <div className="stat"><strong>{formatNumber(countTasksCompletedSince(data, startOfWeekSaturday().getTime()), lang)}</strong><span>{text.doneTasksWeek}</span></div>
        <div className="stat"><strong>{formatNumber(calculateStudyStreak(data), lang)}</strong><span>{text.streak}</span></div>
      </section>
      )}
      {/* قائمة أهداف الفترة الحالية أو حالة فارغة؛ الهدف النصي له مفتاح إنجاز يدوي
          يُحفظ فور تبديله، والرقمي تقدّمه محسوب من الجلسات والمهام */}
      {current.length === 0 ? (
        <EmptyState title={text.noGoals} hint={text.noGoalsHint}
          action={<button className="btn primary" onClick={() => setAdding(true)}>{text.addGoal}</button>} />
      ) : (
        <ul className="goal-list">
          {current.map((goal) => {
            const progress = calculateGoalProgress(data, goal);
            return (
              <li className="card goal-card" key={goal.id}>
                <div className="row-between">
                  <strong>{goal.text ?? kindLabel(goal.kind)}</strong>
                  <small>{formatNumber(progress.value, lang)} / {goal.kind.includes('hours') ? text.hoursWord(progress.target) : goal.kind.includes('tasks') ? text.tasksWord(progress.target) : formatNumber(progress.target, lang)}</small>
                </div>
                <ProgressBar value={progress.value} target={progress.target} />
                <div className="goal-actions">
                  <small>{goal.kind.includes('weekly') ? text.weekly : text.daily}</small>
                  {goal.kind.startsWith('text') && (
                    <label className="switch-row">
                      <input type="checkbox" checked={goal.done}
                        onChange={() => update((current) => ({ ...current, goals: current.goals.map((item) => item.id === goal.id ? { ...item, done: !item.done } : item) }))} />
                      <span>{text.stDone}</span>
                    </label>
                  )}
                  <button className="icon-btn" aria-label={text.delete} onClick={() => setDeleting(goal)}>
                    <Trash2 size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {/* تأكيد الحذف: عند التأكيد يُحذف الهدف ويظهر إشعار تراجع
          يستعيد نسخة البيانات كاملة كما كانت قبل الحذف */}
      {deleting && (
        <ConfirmDialog title={text.deleteGoalTitle} body={text.deleteConfirm}
          confirmLabel={text.delete} cancelLabel={text.cancel}
          onConfirm={() => {
            const snapshot = data;
            update((current) => ({ ...current, goals: current.goals.filter((item) => item.id !== deleting.id) }));
            setDeleting(null);
            toast({ msg: text.deleted, undoLabel: text.undo, undo: () => update(() => snapshot) });
          }}
          onClose={() => setDeleting(null)} />
      )}
      {/* نافذة إضافة هدف: اختيار النوع، ثم نصّ حر أو قيمة رقمية بخطوة 0.5
          (تسمح بأنصاف الساعات) حسب النوع المختار */}
      {adding && (
        <Modal title={text.addGoal} onClose={() => setAdding(false)}>
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="field"><span>{text.goalKind}</span>
              <select value={kind} onChange={(e) => setKind(e.target.value as GoalKind)}>
                {(['daily-hours', 'daily-tasks', 'weekly-hours', 'weekly-tasks', 'text-daily', 'text-weekly'] as GoalKind[])
                  .map((goalKind) => <option key={goalKind} value={goalKind}>{kindLabel(goalKind)}</option>)}
              </select></label>
            {isText ? (
              <label className="field"><span>{text.goalText}</span>
                <input value={goalText} onChange={(e) => setGoalText(e.target.value)} autoFocus /></label>
            ) : (
              <label className="field"><span>{text.goalTarget}</span>
                <NumberField min={0.5} step={0.5} value={target}
                  onCommit={setTarget} /></label>
            )}
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={() => setAdding(false)}>{text.cancel}</button>
              <button className="btn primary">{text.save}</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
