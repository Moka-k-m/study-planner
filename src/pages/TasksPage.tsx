/**
 * صفحة المهام.
 * أقسامها: بحث وفلاتر (بالحالة وبالمادة)، قائمة المهام مع تمييز المتأخرة،
 * نافذة إضافة/تعديل (عنوان ومادة وموعد وحالة وأولوية)، وتأكيد حذف مع تراجع.
 */
import { useState } from 'react';
import { Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import type { Priority, Task, TaskStatus } from '../domain/types';
import { createId } from '../domain/types';
import { findSubject } from '../domain/subjects';
import { toDateTimeLocalValue } from '../domain/dates';
import { formatDate } from '../domain/format';

/**
 * مكوّن صفحة المهام. بلا مدخلات (props)؛ يقرأ البيانات والنصوص من المخزن.
 * المخرجات: الواجهة. الآثار الجانبية: حفظ مهمة، تدوير حالتها بالضغط على
 * علامتها، وحذفها (مع إشعار تراجع) — عبر update.
 */
export function TasksPage() {
  const { data, text, lang, update } = useStore();
  const toast = useToast();
  // حالة الفلاتر (حالة ومادة ونص بحث) وحقول نموذج الإضافة/التعديل.
  // قيم النموذج الافتراضية لمهمة جديدة: حالة «لم تبدأ» وأولوية عادية وبلا مادة
  // (subjectId فارغة تعني مهمة عامة) وبلا موعد.
  const [statusFilter, setStatusFilter] = useState<TaskStatus | 'all'>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<Task | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const [title, setTitle] = useState(''); const [subjectId, setSubjectId] = useState('');
  const [due, setDue] = useState(''); const [status, setStatus] = useState<TaskStatus>('todo');
  const [priority, setPriority] = useState<Priority>('normal'); const [error, setError] = useState('');

  // القائمة المعروضة: فلترة بالحالة وبالمادة ('general' تعني بلا مادة) وبنص
  // البحث في العنوان دون حساسية لحالة الأحرف، ثم ترتيب: غير المنجزة أولًا،
  // وداخلها الأقرب استحقاقًا أولًا ومن لا موعد لها أخيرًا.
  const list = data.tasks
    .filter((task) => statusFilter === 'all' || task.status === statusFilter)
    .filter((task) => subjectFilter === 'all' || (subjectFilter === 'general' ? task.subjectId === null : task.subjectId === subjectFilter))
    .filter((task) => task.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => (a.status === 'done' ? 1 : 0) - (b.status === 'done' ? 1 : 0)
      || (a.dueAt ?? Infinity) - (b.dueAt ?? Infinity));

  // فتح نموذج الإضافة بقيم افتراضية أو التعديل بقيم المهمة الحالية. بلا حفظ.
  const open = (task: Task | 'new') => {
    setEditing(task); setError('');
    if (task === 'new') { setTitle(''); setSubjectId(''); setDue(''); setStatus('todo'); setPriority('normal'); }
    else {
      setTitle(task.title); setSubjectId(task.subjectId ?? '');
      setDue(task.dueAt ? toDateTimeLocalValue(task.dueAt) : '');
      setStatus(task.status); setPriority(task.priority);
    }
  };
  // حفظ المهمة: العنوان مطلوب وإلا ظهر خطأ بلا حفظ. الموعد يُحفظ كطابع زمني
  // أو null إن تُرك فارغًا، ووقت الإنجاز يُضبط عند اختيار «منجزة» (ويبقى
  // الأصلي عند تعديل مهمة منجزة أصلًا) ويُمسح عند غيرها. بعد إضافة مهمة
  // جديدة تُصفّر الفلاتر حتى تظهر المهمة فورًا. أثر جانبي: الحفظ عبر update.
  const save = () => {
    if (!title.trim()) { setError(text.errTitle); return; }
    const dueAt = due ? new Date(due).getTime() : null;
    update((current) => ({
      ...current,
      tasks: editing === 'new'
        ? [...current.tasks, { id: createId(), title: title.trim(), subjectId: subjectId || null, dueAt, status, priority, createdAt: Date.now(), completedAt: status === 'done' ? Date.now() : null }]
        : current.tasks.map((item) => item.id === (editing as Task).id
          ? { ...item, title: title.trim(), subjectId: subjectId || null, dueAt, status, priority, completedAt: status === 'done' ? (item.completedAt ?? Date.now()) : null }
          : item),
    }));
    if (editing === 'new') { setStatusFilter('all'); setSubjectFilter('all'); setQuery(''); }
    setEditing(null);
  };
  // تدوير حالة المهمة عند ضغط علامتها: لم تبدأ ← جارية ← منجزة ← لم تبدأ،
  // مع ضبط وقت الإنجاز أو مسحه. أثر جانبي: الحفظ عبر update.
  const cycleStatus = (task: Task) => {
    const next: TaskStatus = task.status === 'todo' ? 'doing' : task.status === 'doing' ? 'done' : 'todo';
    update((current) => ({ ...current, tasks: current.tasks.map((item) => item.id === task.id ? { ...item, status: next, completedAt: next === 'done' ? Date.now() : null } : item) }));
  };
  // حذف المهمة مع إشعار تراجع يستعيد نسخة البيانات كاملة كما كانت قبل الحذف.
  // أثر جانبي: الحفظ عبر update.
  const remove = (task: Task) => {
    const snapshot = data;
    update((current) => ({ ...current, tasks: current.tasks.filter((item) => item.id !== task.id) }));
    setDeleting(null);
    toast({ msg: text.deleted, undoLabel: text.undo, undo: () => update(() => snapshot) });
  };
  // ترجمة الحالة والأولوية إلى نصّيهما المعروضين حسب لغة الواجهة.
  const statusLabel = (s: TaskStatus) => s === 'todo' ? text.stTodo : s === 'doing' ? text.stDoing : text.stDone;
  const priorityLabel = (p: Priority) => p === 'low' ? text.prLow : p === 'high' ? text.prHigh : text.prNormal;

  return (
    <div className="page">
      <header className="page-head ruled">
        <h1>{text.tasks}</h1>
        <button className="btn primary" onClick={() => open('new')}><Plus size={18} />{text.addTask}</button>
      </header>
      {/* البحث وفلاتر الحالة والمادة */}
      <div className="filters">
        <label className="search-box">
          <Search size={17} aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={text.searchTasks} aria-label={text.searchTasks} />
        </label>
        <div className="chips" role="tablist" aria-label={text.status}>
          {(['all', 'todo', 'doing', 'done'] as const).map((s) => (
            <button key={s} role="tab" aria-selected={statusFilter === s}
              className={`chip ${statusFilter === s ? 'sel' : ''}`} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? text.all : statusLabel(s)}
            </button>
          ))}
        </div>
        <select value={subjectFilter} onChange={(e) => setSubjectFilter(e.target.value)} aria-label={text.subject} className="select">
          <option value="all">{text.all} · {text.subjects}</option>
          <option value="general">{text.general}</option>
          {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>
      {/* شارة توضح أن فلتر مادة مفعّل، مع زر لإلغائه بسرعة */}
      {subjectFilter !== 'all' && (
        <p className="filter-badge" role="status">
          <span>{text.subjectFilterActive(subjectFilter === 'general' ? text.general : findSubject(data.subjects, subjectFilter)?.name ?? '')}</span>
          <button type="button" className="filter-clear" onClick={() => setSubjectFilter('all')}
            aria-label={text.clearFilter} title={text.clearFilter}><X size={15} /></button>
        </p>
      )}
      {/* حالة فارغة، أو قائمة المهام مع تمييز المتأخرة عن موعدها */}
      {list.length === 0 ? (
        <EmptyState title={text.noTasks} hint={text.noTasksHint}
          action={<button className="btn primary" onClick={() => open('new')}>{text.addTask}</button>} />
      ) : (
        <ul className="task-list">
          {list.map((task) => {
            const sub = findSubject(data.subjects, task.subjectId);
            const overdue = task.status !== 'done' && task.dueAt !== null && task.dueAt < Date.now();
            return (
              <li key={task.id} className={`task-row ${task.status === 'done' ? 'done' : ''} ${overdue ? 'is-overdue' : ''}`}>
                <button className={`check ${task.status}`} onClick={() => cycleStatus(task)}
                  aria-label={`${text.status}: ${statusLabel(task.status)}`}>
                  {task.status === 'done' && <Check size={14} />}
                  {task.status === 'doing' && <span className="half" />}
                </button>
                <div className="grow">
                  <span className="task-title">{task.title}</span>
                  <small className={overdue ? 'overdue' : ''}>
                    {sub && <><span className="tab-dot inline" style={{ background: sub.color }} />{sub.name} · </>}
                    {task.dueAt ? formatDate(task.dueAt, lang) : ''}
                    {overdue ? ` · ${text.overdue}` : ''} · {priorityLabel(task.priority)}
                  </small>
                </div>
                <span className={`status-chip ${task.status}`}>{statusLabel(task.status)}</span>
                <button className="icon-btn" onClick={() => open(task)} aria-label={text.edit}><Pencil size={16} /></button>
                <button className="icon-btn" onClick={() => setDeleting(task)} aria-label={text.delete}><Trash2 size={16} /></button>
              </li>
            );
          })}
        </ul>
      )}
      {/* نافذة الإضافة/التعديل: العنوان والمادة والموعد والحالة والأولوية */}
      {editing && (
        <Modal title={editing === 'new' ? text.addTask : text.editTask} onClose={() => setEditing(null)}>
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="field"><span>{text.taskTitle}</span>
              <input value={title} onChange={(e) => setTitle(e.target.value)} autoFocus /></label>
            <label className="field"><span>{text.subject}</span>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                <option value="">{text.general}</option>
                {data.subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select></label>
            <label className="field"><span>{text.due}</span>
              <input type="datetime-local" value={due} onChange={(e) => setDue(e.target.value)} /></label>
            <div className="form-2col">
              <label className="field"><span>{text.status}</span>
                <select value={status} onChange={(e) => setStatus(e.target.value as TaskStatus)}>
                  <option value="todo">{text.stTodo}</option><option value="doing">{text.stDoing}</option><option value="done">{text.stDone}</option>
                </select></label>
              <label className="field"><span>{text.priority}</span>
                <select value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
                  <option value="low">{text.prLow}</option><option value="normal">{text.prNormal}</option><option value="high">{text.prHigh}</option>
                </select></label>
            </div>
            {error && <p className="form-err" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>{text.cancel}</button>
              <button className="btn primary">{text.save}</button>
            </div>
          </form>
        </Modal>
      )}
      {/* تأكيد حذف المهمة قبل تنفيذ remove */}
      {deleting && (
        <ConfirmDialog title={text.deleteTaskTitle} body={text.deleteConfirm}
          confirmLabel={text.delete} cancelLabel={text.cancel}
          onConfirm={() => remove(deleting)} onClose={() => setDeleting(null)} />
      )}
    </div>
  );
}
