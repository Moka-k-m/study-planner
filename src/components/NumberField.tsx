// حقل إدخال رقمي مشترك: يسمح بمسح الرقم كله أثناء الكتابة ثم كتابة رقم جديد،
// بدل أن يرجع الحقل فورًا لقيمة افتراضية فيمنع الحذف.
import { useEffect, useState } from 'react';

/**
 * حقل رقم قابل للمسح الكامل أثناء التحرير.
 * props: value القيمة المحفوظة، وmin/max حدود القيمة المقبولة،
 * وstep خطوة الأسهم (افتراضيًا 1)، وonCommit تُستدعى بالقيمة الجديدة.
 * أثناء الكتابة يحتفظ الحقل بنصّ مسودة محلي، فلا يُحفظ إلا رقم صالح
 * داخل الحدود؛ وعند الخروج من الحقل يُقصّ الرقم داخل الحدود،
 * وإن تُرك فارغًا يرجع لآخر قيمة محفوظة.
 */
export function NumberField({ value, min, max, step = 1, onCommit }: {
  value: number;
  min: number;
  max?: number;
  step?: number;
  onCommit: (next: number) => void;
}) {
  // نص المسودة كما يكتبه المستخدم (قد يكون فارغًا لحظيًا)، وحالة التركيز
  // حتى لا تطغى القيمة المحفوظة على ما يكتبه وهو داخل الحقل.
  const [draft, setDraft] = useState(String(value));
  const [focused, setFocused] = useState(false);

  // مزامنة المسودة مع القيمة المحفوظة عند تغيّرها من الخارج
  // (مثلًا تعديل نفس الإعداد من صفحة أخرى) ما دام الحقل غير مُركّز عليه.
  useEffect(() => {
    if (!focused) setDraft(String(value));
  }, [value, focused]);

  // قصّ الرقم داخل الحدود min وmax إن وُجد.
  const clamp = (n: number) => Math.max(min, max === undefined ? n : Math.min(max, n));

  return (
    <input
      type="number"
      inputMode="decimal"
      min={min}
      max={max}
      step={step}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        // الحفظ الفوري للأرقام الصالحة داخل الحدود فقط؛ الفراغ أو رقم
        // خارج الحدود يبقى مسودة حتى يخرج المستخدم من الحقل.
        const parsed = Number(raw);
        if (raw !== '' && Number.isFinite(parsed) && parsed === clamp(parsed)) onCommit(parsed);
      }}
      onBlur={() => {
        setFocused(false);
        const parsed = Number(draft);
        // فارغ أو غير صالح: الرجوع لآخر قيمة محفوظة. غير ذلك: قصّه داخل الحدود وحفظه.
        const next = draft === '' || !Number.isFinite(parsed) ? value : clamp(parsed);
        setDraft(String(next));
        if (next !== value) onCommit(next);
      }}
    />
  );
}
