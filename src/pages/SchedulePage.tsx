/**
 * صفحة الجدول الأسبوعي والجلسات المؤرخة.
 * أقسامها: شبكة أيام الأسبوع (السبت إلى الجمعة) بالمواعيد الثابتة،
 * قائمة الجلسات القادمة بتاريخ محدد، نافذة إضافة، وتأكيد حذف مع تراجع.
 * الإضافة تتحقق من تعارض الوقت مع المواعيد القائمة قبل الحفظ.
 */
import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import { createId } from '../domain/types';
import { findSubject } from '../domain/subjects';
import { timeRangesOverlap, toDateKey } from '../domain/dates';
import { formatDate, formatTime } from '../domain/format';

/**
 * مكوّن صفحة الجدول. بلا مدخلات (props)؛ يقرأ البيانات والنصوص من المخزن.
 * المخرجات: الواجهة. الآثار الجانبية: حفظ موعد جديد أو حذف موعد
 * (مع إشعار تراجع) عبر update.
 */
export function SchedulePage() {
  const { data, text, lang, update } = useStore();
  const toast = useToast();
  // حالة الواجهة وحقول النموذج. اليوم الافتراضي السبت (6) لأنه بداية الأسبوع هنا،
  // والوقت الافتراضي 17:00–18:00؛ غيّر هذه القيم الابتدائية هنا.
  // ترقيم أيام جافاسكربت: الأحد 0 حتى السبت 6.
  const [adding, setAdding] = useState<'weekly' | 'dated' | null>(null);
  const [deleting, setDeleting] = useState<{ kind: 'slot' | 'dated'; id: string } | null>(null);
  const [subjectId, setSubjectId] = useState('');
  const [weekday, setWeekday] = useState(6); // السبت: بداية الأسبوع
  const [date, setDate] = useState(toDateKey());
  const [start, setStart] = useState('17:00'); const [end, setEnd] = useState('18:00');
  const [title, setTitle] = useState(''); const [error, setError] = useState('');
  // ترتيب أعمدة الأسبوع في العرض: السبت ثم الأحد حتى الجمعة.
  const weekdayOrder = [6, 0, 1, 2, 3, 4, 5];
  const today = new Date().getDay();

  // فتح نافذة الإضافة بالنوع المطلوب (أسبوعي ثابت أو جلسة بتاريخ) مع تصفير
  // العنوان والخطأ واختيار أول مادة افتراضيًا. تجهيز فقط، بلا حفظ.
  const open = (kind: 'weekly' | 'dated') => {
    setAdding(kind); setError(''); setTitle(''); setWeekday(6);
    setSubjectId(data.subjects[0]?.id ?? '');
  };
  // التحقق ثم الحفظ: يلزم اختيار مادة ونهاية بعد البداية، وألا يتعارض الوقت
  // مع موعد قائم — والفحص متبادل بين الأسبوعي والمؤرخ (عند إضافة أسبوعي تُفحص
  // الجلسات المؤرخة القادمة الواقعة في اليوم نفسه). إضافة T12:00 للتاريخ تمنع
  // انزياح اليوم بسبب المنطقة الزمنية. عند أي خطأ يظهر تنبيه ولا يُحفظ شيء.
  // أثر جانبي عند النجاح: حفظ الموعد عبر update وإغلاق النافذة.
  const save = () => {
    if (!subjectId) { setError(text.needSubjectFirst); return; }
    if (end <= start) { setError(text.invalidRange); return; }
    const conflict = adding === 'weekly'
      ? data.slots.some((entry) => entry.weekday === weekday && timeRangesOverlap(start, end, entry.start, entry.end))
        || data.dated.some((entry) => new Date(entry.date + 'T12:00').getDay() === weekday && timeRangesOverlap(start, end, entry.start, entry.end) && entry.date >= toDateKey())
      : data.dated.some((entry) => entry.date === date && timeRangesOverlap(start, end, entry.start, entry.end))
        || data.slots.some((entry) => entry.weekday === new Date(date + 'T12:00').getDay() && timeRangesOverlap(start, end, entry.start, entry.end));
    if (conflict) { setError(text.conflict); return; }
    update((current) => adding === 'weekly'
      ? { ...current, slots: [...current.slots, { id: createId(), subjectId, weekday, start, end }] }
      : { ...current, dated: [...current.dated, { id: createId(), subjectId, date, start, end, title: title.trim() || undefined }] });
    setAdding(null);
  };
  // حذف الموعد المؤكد حذفه حسب نوعه، مع إشعار تراجع يستعيد نسخة البيانات
  // كاملة كما كانت قبل الحذف. أثر جانبي: الحفظ عبر update.
  const remove = () => {
    if (!deleting) return;
    const snapshot = data;
    update((current) => deleting.kind === 'slot'
      ? { ...current, slots: current.slots.filter((entry) => entry.id !== deleting.id) }
      : { ...current, dated: current.dated.filter((entry) => entry.id !== deleting.id) });
    setDeleting(null);
    toast({ msg: text.deleted, undoLabel: text.undo, undo: () => update(() => snapshot) });
  };
  // الجلسات المؤرخة من اليوم فصاعدًا فقط، مرتبة بالتاريخ ثم وقت البداية.
  const upcomingDated = data.dated.filter((entry) => entry.date >= toDateKey())
    .sort((a, b) => (a.date + a.start).localeCompare(b.date + b.start));

  return (
    <div className="page">
      <header className="page-head ruled">
        <h1>{text.weeklySchedule}</h1>
        <div className="head-actions">
          <button className="btn ghost" onClick={() => open('dated')}><Plus size={17} />{text.addDated}</button>
          <button className="btn primary" onClick={() => open('weekly')}><Plus size={17} />{text.addWeekly}</button>
        </div>
      </header>
      {/* تنبيه عند غياب المواد، لأن كل موعد يجب أن يرتبط بمادة */}
      {data.subjects.length === 0 && <p className="notice">{text.needSubjectFirst}</p>}
      {/* حالة فارغة، أو شبكة الأسبوع وبعدها قائمة الجلسات المؤرخة القادمة */}
      {data.slots.length === 0 && upcomingDated.length === 0 ? (
        <EmptyState title={text.noSchedule} hint={text.noScheduleHint}
          action={<button className="btn primary" onClick={() => open('weekly')}>{text.addWeekly}</button>} />
      ) : (
        <>
          <div className="week-grid">
            {weekdayOrder.map((day) => (
              <section key={day} className={`day-col ${day === today ? 'today' : ''}`}>
                <h3>{text.days[day]}{day === today ? ` · ${text.today}` : ''}</h3>
                {data.slots.filter((entry) => entry.weekday === day)
                  .sort((a, b) => a.start.localeCompare(b.start))
                  .map((entry) => {
                    const subject = findSubject(data.subjects, entry.subjectId);
                    return (
                      <div className="slot" key={entry.id} style={{ ['--tab' as string]: subject?.color }}>
                        <strong>{subject?.name ?? '—'}</strong>
                        <small>{formatTime(entry.start, lang)} – {formatTime(entry.end, lang)}</small>
                        <button className="icon-btn slot-del" aria-label={text.delete}
                          onClick={() => setDeleting({ kind: 'slot', id: entry.id })}><Trash2 size={14} /></button>
                      </div>
                    );
                  })}
              </section>
            ))}
          </div>
          {/* الجلسات المؤرخة القادمة (تظهر فقط إن وُجدت) */}
          {upcomingDated.length > 0 && (
            <section className="card">
              <h2>{text.datedSessions}</h2>
              <ul className="plan-list">
                {upcomingDated.map((entry) => {
                  const subject = findSubject(data.subjects, entry.subjectId);
                  return (
                    <li key={entry.id}>
                      <span className="tab-dot" style={{ background: subject?.color }} aria-hidden />
                      <div className="grow">
                        <strong>{subject?.name ?? '—'}{entry.title ? ` · ${entry.title}` : ''}</strong>
                        <small>{formatDate(new Date(entry.date + 'T12:00').getTime(), lang)} · {formatTime(entry.start, lang)} – {formatTime(entry.end, lang)}</small>
                      </div>
                      <button className="icon-btn" aria-label={text.delete}
                        onClick={() => setDeleting({ kind: 'dated', id: entry.id })}><Trash2 size={16} /></button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </>
      )}
      {/* نافذة الإضافة: مادة، ثم يوم أسبوع أو تاريخ وعنوان اختياري حسب النوع،
          ووقتا البداية والنهاية، ورسالة الخطأ إن وُجدت */}
      {adding && (
        <Modal title={adding === 'weekly' ? text.addWeekly : text.addDated} onClose={() => setAdding(null)}>
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="field"><span>{text.subject}</span>
              <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
                {data.subjects.map((subjectOption) => <option key={subjectOption.id} value={subjectOption.id}>{subjectOption.name}</option>)}
              </select></label>
            {adding === 'weekly' ? (
              <div className="field"><span>{text.weekday}</span>
                <div className="chips" role="radiogroup" aria-label={text.weekday}>
                  {weekdayOrder.map((weekdayOption) => (
                    <button type="button" key={weekdayOption} role="radio" aria-checked={weekday === weekdayOption}
                      className={`chip ${weekday === weekdayOption ? 'sel' : ''}`} onClick={() => setWeekday(weekdayOption)}>
                      {text.days[weekdayOption]}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <label className="field"><span>{text.date}</span>
                  <input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></label>
                <label className="field"><span>{text.sessionTitle}</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} /></label>
              </>
            )}
            <div className="form-2col">
              <label className="field"><span>{text.from}</span>
                <input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></label>
              <label className="field"><span>{text.to}</span>
                <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></label>
            </div>
            {error && <p className="form-err" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={() => setAdding(null)}>{text.cancel}</button>
              <button className="btn primary">{text.save}</button>
            </div>
          </form>
        </Modal>
      )}
      {/* تأكيد حذف الموعد قبل تنفيذ remove */}
      {deleting && (
        <ConfirmDialog title={text.deleteSlotTitle} body={text.deleteConfirm}
          confirmLabel={text.delete} cancelLabel={text.cancel}
          onConfirm={remove} onClose={() => setDeleting(null)} />
      )}
    </div>
  );
}
