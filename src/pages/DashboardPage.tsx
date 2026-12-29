/**
 * صفحة لوحة اليوم: أول ما يراه المستخدم، وتلخّص يومه في مكان واحد.
 * أقسامها: الترحيب وسلسلة المذاكرة، بطاقة بداية للمستخدم الجديد،
 * إحصائيات الأسبوع، خطة اليوم، أقرب المهام، رسم آخر ٧ أيام، تقدّم الأهداف.
 */
import { useMemo } from 'react';
import { Check, Flame } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { EmptyState } from '../components/EmptyState';
import { ProgressBar } from '../components/ProgressBar';
import type { Task, TaskStatus } from '../domain/types';
import { findSubject } from '../domain/subjects';
import { toDateKey, weekKeyForDate, startOfWeekSaturday } from '../domain/dates';
import { formatDate, formatNumber, formatTime } from '../domain/format';
import { calculateGoalProgress, calculateStudyStreak, countTasksCompletedSince, studyMinutesThisWeek } from '../domain/stats';

/**
 * مكوّن لوحة اليوم.
 * المدخلات (props): go(view) للتنقّل لصفحة أخرى عند ضغط أزرار الإضافة في الحالات الفارغة.
 * المخرجات: واجهة العرض فقط. الأثر الجانبي الوحيد: تبديل حالة مهمة (toggleTask) وحفظها.
 */
export function DashboardPage({ go }: { go: (v: string) => void }) {
  const { data, text, lang, update, user } = useStore();
  const today = new Date().getDay();
  const todayKey = toDateKey();
  // --- تجهيز البيانات المعروضة (حسابات فقط، بلا حفظ) ---
  // خطة اليوم: دمج المواعيد الأسبوعية الواقعة اليوم مع الجلسات المؤرخة بتاريخ اليوم،
  // مرتبة بوقت البداية. useMemo يعيد الحساب فقط عند تغيّر البيانات أو اليوم.
  const plan = useMemo(() => {
    const weekly = data.slots.filter((s) => s.weekday === today)
      .map((s) => ({ id: s.id, subjectId: s.subjectId, start: s.start, end: s.end, title: '' }));
    const dated = data.dated.filter((s) => s.date === todayKey)
      .map((s) => ({ id: s.id, subjectId: s.subjectId, start: s.start, end: s.end, title: s.title ?? '' }));
    return [...weekly, ...dated].sort((a, b) => a.start.localeCompare(b.start));
  }, [data, today, todayKey]);
  // أقرب المهام غير المنجزة مرتبة بموعد الاستحقاق (بلا موعد يذهب للآخر).
  // الرقم 5 هو حدّ العرض في اللوحة؛ غيّره في slice أسفله إن أردت عددًا مختلفًا.
  const upcoming = data.tasks
    .filter((task) => task.status !== 'done')
    .sort((a, b) => (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity))
    .slice(0, 5);
  // إحصائيات الأسبوع وأهداف الفترة الحالية: الهدف اليومي يُقارن بمفتاح تاريخ اليوم،
  // والأسبوعي بمفتاح الأسبوع، فلا تظهر أهداف فترات سابقة.
  const weekMinutes = studyMinutesThisWeek(data);
  const doneThisWeek = countTasksCompletedSince(data, startOfWeekSaturday().getTime());
  const goals = data.goals.filter((goal) =>
    goal.periodKey === (goal.kind.includes('daily') || goal.kind === 'text-daily' ? todayKey : weekKeyForDate()));
  // دقائق المذاكرة في كل يوم من آخر ٧ أيام (من سجلات الجلسات logs) لرسم الأعمدة.
  // الحد الأدنى 60 دقيقة لمقياس الرسم حتى لا تبدو الأيام الخفيفة ضخمة؛ غيّره هنا.
  const lastSevenDays = Array.from({ length: 7 }, (_, i) => {
    const day = new Date(); day.setDate(day.getDate() - (6 - i));
    const key = toDateKey(day);
    const min = data.logs.filter((log) => toDateKey(new Date(log.endedAt)) === key)
      .reduce((total, log) => total + log.minutes, 0);
    return { key, min, label: text.daysShort[day.getDay()] };
  });
  const maxMinutes = Math.max(60, ...lastSevenDays.map((dayStat) => dayStat.min));
  const streakDays = calculateStudyStreak(data);
  const hasStudySession = data.logs.length > 0;

  // تبديل مهمة بين منجزة وغير منجزة مع ضبط وقت الإنجاز أو مسحه.
  // أثر جانبي: حفظ التغيير عبر update (ومنها إلى التخزين/المزامنة).
  const toggleTask = (task: Task) => update((current) => ({
    ...current,
    tasks: current.tasks.map((item) => item.id === task.id
      ? { ...item, status: item.status === 'done' ? 'todo' as TaskStatus : 'done' as TaskStatus, completedAt: item.status === 'done' ? null : Date.now() }
      : item),
  }));

  return (
    <div className="page">
      <header className="page-head ruled">
        <div>
          <p className="eyebrow">{formatDate(Date.now(), lang)}</p>
          <h1>{user?.displayName ? text.greeting(user.displayName) : text.dashboard}</h1>
        </div>
        {streakDays > 0 && (
          <div className="streak" title={text.streak}>
            <Flame size={18} aria-hidden />
            <span>{formatNumber(streakDays, lang)}</span>
            <small>{text.streak}</small>
          </div>
        )}
      </header>

      {/* بطاقة البداية: تظهر فقط لمن لا مواد ولا مهام عنده بعد */}
      {data.subjects.length === 0 && data.tasks.length === 0 && (
        <section className="card onboarding">
          <h2>{text.onboardTitle}</h2>
          <ol>
            <li>{text.onboard1}</li>
            <li>{text.onboard2}</li>
            <li>{text.onboard3}</li>
          </ol>
          <button className="btn primary" onClick={() => go('subjects')}>{text.addSubject}</button>
        </section>
      )}

      {/* إحصائيات الأسبوع: تظهر فقط بعد أول جلسة مذاكرة مسجلة */}
      {hasStudySession && (
      <section className="stats-row" aria-label="stats">
        <div className="stat"><strong>{text.duration(weekMinutes)}</strong><span>{text.weekStudy}</span></div>
        <div className="stat"><strong>{formatNumber(doneThisWeek, lang)}</strong><span>{text.doneTasksWeek}</span></div>
        <div className="stat"><strong>{formatNumber(data.logs.reduce((total, log) => total + log.minutes, 0), lang)}</strong><span>{text.totalMinutes}</span></div>
      </section>
      )}

      {/* صفّ: خطة اليوم بجانب أقرب المهام (مع حالة فارغة وزر إضافة لكلٍّ منهما) */}
      <div className="grid-2">
        <section className="card">
          <h2>{text.todayPlan}</h2>
          {plan.length === 0 ? (
            <EmptyState title={text.noPlanToday} hint={text.addSlotHint}
              action={<button className="btn primary" onClick={() => go('schedule')}>{text.addWeekly}</button>} />
          ) : (
            <ul className="plan-list">
              {plan.map((planItem) => {
                const subject = findSubject(data.subjects, planItem.subjectId);
                return (
                  <li key={planItem.id}>
                    <span className="tab-dot" style={{ background: subject?.color }} aria-hidden />
                    <div className="grow">
                      <strong>{subject?.name ?? '—'}{planItem.title ? ` · ${planItem.title}` : ''}</strong>
                      <small>{formatTime(planItem.start, lang)} – {formatTime(planItem.end, lang)}</small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2>{text.upcomingTasks}</h2>
          {upcoming.length === 0 ? (
            <EmptyState title={text.noUpcoming} hint={text.noTasksHint}
              action={<button className="btn primary" onClick={() => go('tasks')}>{text.addTask}</button>} />
          ) : (
            <ul className="task-mini">
              {upcoming.map((task) => {
                const subject = findSubject(data.subjects, task.subjectId);
                const overdue = task.dueAt !== null && task.dueAt < Date.now();
                return (
                  <li key={task.id} className={overdue ? 'is-overdue' : ''}>
                    <button className="check" onClick={() => toggleTask(task)} aria-label={text.stDone}>
                      <Check size={14} />
                    </button>
                    <div className="grow">
                      <span>{task.title}</span>
                      <small className={overdue ? 'overdue' : ''}>
                        {subject ? `${subject.name} · ` : ''}{task.dueAt ? formatDate(task.dueAt, lang) : ''}
                        {overdue ? ` · ${text.overdue}` : ''}
                      </small>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      {/* صفّ: رسم آخر ٧ أيام (بعد أول جلسة) بجانب تقدّم الأهداف.
          ارتفاع العمود حدّه الأدنى 3% ليبقى مرئيًا، ونسبة الهدف تُقصّ عند 100%. */}
      <div className="grid-2">
        {hasStudySession && (
        <section className="card">
          <h2>{text.weekChart}</h2>
          <div className="chart" role="img" aria-label={text.weekChart}>
            {lastSevenDays.map((dayStat) => (
              <div className="chart-col" key={dayStat.key}>
                <span className="chart-val">{dayStat.min ? formatNumber(dayStat.min, lang) : ''}</span>
                <div className="chart-bar" style={{ height: `${Math.max(3, (dayStat.min / maxMinutes) * 100)}%` }} />
                <span className="chart-label">{dayStat.label}</span>
              </div>
            ))}
          </div>
        </section>
        )}
        <section className={`card ${hasStudySession ? '' : 'span-full'}`}>
          <h2>{text.goalProgress}</h2>
          {goals.length === 0 ? (
            <EmptyState title={text.noGoals} hint={text.noGoalsHint}
              action={<button className="btn primary" onClick={() => go('goals')}>{text.addGoal}</button>} />
          ) : (
            <ul className="goal-mini">
              {goals.map((goal) => {
                const progress = calculateGoalProgress(data, goal);
                const label = goal.text ?? `${formatNumber(progress.value, lang)} / ${goal.kind.includes('hours') ? text.hoursWord(progress.target) : text.tasksWord(progress.target)}`;
                return (
                  <li key={goal.id}>
                    <div className="row-between"><span>{label}</span><small>{formatNumber(Math.min(100, (progress.value / progress.target) * 100), lang)}%</small></div>
                    <ProgressBar value={progress.value} target={progress.target} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
