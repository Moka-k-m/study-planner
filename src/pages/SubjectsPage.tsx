/**
 * صفحة المواد الدراسية.
 * أقسامها: شبكة بطاقات المواد (مع عدد مهامها المفتوحة ومواعيدها الأسبوعية)،
 * نافذة إضافة/تعديل (اسم ولون وملاحظة)، وتأكيد حذف مع تراجع.
 */
import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { Modal } from '../components/Modal';
import { useToast } from '../components/Toast';
import type { Subject } from '../domain/types';
import { SUBJECT_COLORS, createId } from '../domain/types';

/**
 * مكوّن صفحة المواد. بلا مدخلات (props)؛ يقرأ البيانات والنصوص من المخزن.
 * المخرجات: الواجهة. الآثار الجانبية: حفظ مادة جديدة أو معدّلة، وحذف مادة
 * مع ما يرتبط بها (مع إشعار تراجع) — عبر update.
 */
export function SubjectsPage() {
  const { data, text, update } = useStore();
  const toast = useToast();
  // حالة الواجهة وحقول النموذج: المادة الجاري تعديلها أو 'new' للإضافة،
  // والمادة الجاري حذفها، والاسم واللون والملاحظة ورسالة الخطأ.
  const [editing, setEditing] = useState<Subject | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);
  const [name, setName] = useState(''); const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [note, setNote] = useState(''); const [error, setError] = useState('');

  // فتح نموذج الإضافة أو التعديل وملء حقوله. لون المادة الجديدة يدور على
  // قائمة SUBJECT_COLORS (معرّفة في domain/types) بحسب عدد المواد الحالي
  // حتى تختلف ألوان المواد المتتالية. تجهيز فقط، بلا حفظ.
  const open = (subjectOrNew: Subject | 'new') => {
    setEditing(subjectOrNew); setError('');
    setName(subjectOrNew === 'new' ? '' : subjectOrNew.name);
    setColor(subjectOrNew === 'new' ? SUBJECT_COLORS[data.subjects.length % SUBJECT_COLORS.length] : subjectOrNew.color);
    setNote(subjectOrNew === 'new' ? '' : subjectOrNew.note ?? '');
  };
  // حفظ المادة: الاسم مطلوب وإلا ظهر خطأ بلا حفظ. الملاحظة الفارغة تُحفظ
  // كقيمة غائبة (undefined). أثر جانبي: الإضافة أو التعديل عبر update وإغلاق النافذة.
  const save = () => {
    if (!name.trim()) { setError(text.errName); return; }
    update((current) => ({
      ...current,
      subjects: editing === 'new'
        ? [...current.subjects, { id: createId(), name: name.trim(), color, note: note.trim() || undefined, createdAt: Date.now() }]
        : current.subjects.map((subject) => subject.id === (editing as Subject).id ? { ...subject, name: name.trim(), color, note: note.trim() || undefined } : subject),
    }));
    setEditing(null);
  };
  // حذف المادة حذفًا متسلسلًا: تزول معها مهامها ومواعيدها الأسبوعية وجلساتها
  // المؤرخة (سجلات المذاكرة السابقة تبقى). يظهر إشعار تراجع يستعيد نسخة
  // البيانات كاملة كما كانت قبل الحذف. أثر جانبي: الحفظ عبر update.
  const remove = (subject: Subject) => {
    const snapshot = data;
    update((current) => ({
      ...current,
      subjects: current.subjects.filter((item) => item.id !== subject.id),
      tasks: current.tasks.filter((item) => item.subjectId !== subject.id),
      slots: current.slots.filter((item) => item.subjectId !== subject.id),
      dated: current.dated.filter((item) => item.subjectId !== subject.id),
    }));
    setDeleting(null);
    toast({ msg: text.deleted, undoLabel: text.undo, undo: () => update(() => snapshot) });
  };

  return (
    <div className="page">
      <header className="page-head ruled">
        <h1>{text.subjects}</h1>
        <button className="btn primary" onClick={() => open('new')}><Plus size={18} />{text.addSubject}</button>
      </header>
      {/* حالة فارغة، أو شبكة بطاقات المواد مع عدّادات المهام والمواعيد */}
      {data.subjects.length === 0 ? (
        <EmptyState title={text.noSubjects} hint={text.noSubjectsHint}
          action={<button className="btn primary" onClick={() => open('new')}>{text.addSubject}</button>} />
      ) : (
        <ul className="subject-grid">
          {data.subjects.map((subject) => {
            const taskCount = data.tasks.filter((item) => item.subjectId === subject.id && item.status !== 'done').length;
            const slotCount = data.slots.filter((item) => item.subjectId === subject.id).length;
            return (
              <li className="subject-card" key={subject.id} style={{ ['--tab' as string]: subject.color }}>
                <div className="grow">
                  <strong>{subject.name}</strong>
                  {subject.note && <small>{subject.note}</small>}
                  <small>{text.openTasksCount(taskCount)} · {text.weeklySlotsCount(slotCount)}</small>
                </div>
                <button className="icon-btn" onClick={() => open(subject)} aria-label={text.edit}><Pencil size={17} /></button>
                <button className="icon-btn" onClick={() => setDeleting(subject)} aria-label={text.delete}><Trash2 size={17} /></button>
              </li>
            );
          })}
        </ul>
      )}
      {/* نافذة الإضافة/التعديل: الاسم، اختيار اللون، ملاحظة اختيارية، ورسالة الخطأ */}
      {editing && (
        <Modal title={editing === 'new' ? text.addSubject : text.editSubject} onClose={() => setEditing(null)}>
          <form onSubmit={(e) => { e.preventDefault(); save(); }}>
            <label className="field"><span>{text.subjectName}</span>
              <input value={name} onChange={(e) => setName(e.target.value)} autoFocus /></label>
            <div className="field"><span>{text.color}</span>
              <div className="swatches" role="radiogroup" aria-label={text.color}>
                {SUBJECT_COLORS.map((c, i) => (
                  <button type="button" key={c} role="radio" aria-checked={color === c}
                    className={`swatch ${color === c ? 'sel' : ''}`} style={{ background: c }}
                    onClick={() => setColor(c)} aria-label={text.colorNames[i]} title={text.colorNames[i]} />
                ))}
              </div>
            </div>
            <label className="field"><span>{text.note}</span>
              <input value={note} onChange={(e) => setNote(e.target.value)} /></label>
            {error && <p className="form-err" role="alert">{error}</p>}
            <div className="form-actions">
              <button type="button" className="btn ghost" onClick={() => setEditing(null)}>{text.cancel}</button>
              <button className="btn primary">{text.save}</button>
            </div>
          </form>
        </Modal>
      )}
      {/* تأكيد الحذف: نصّه يذكر عدد المهام والمواعيد التي ستزول مع المادة */}
      {deleting && (
        <ConfirmDialog title={text.deleteSubjectTitle}
          body={text.deleteSubjectBody(deleting.name,
            data.tasks.filter((item) => item.subjectId === deleting.id).length,
            data.slots.filter((item) => item.subjectId === deleting.id).length +
            data.dated.filter((item) => item.subjectId === deleting.id).length)}
          confirmLabel={text.delete} cancelLabel={text.cancel}
          onConfirm={() => remove(deleting)} onClose={() => setDeleting(null)} />
      )}
    </div>
  );
}
