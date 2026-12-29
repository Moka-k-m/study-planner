// حالة فارغة موحّدة للقوائم الخالية: رسم خطوط بسيط وعنوان وشرح وزر فعل اختياري.
import type { ReactNode } from 'react';

/** حالة فارغة مرشدة.
 * props: title وhint نصّان جاهزان بلغة الواجهة، وaction اختياري (زر إنشاء غالبًا).
 * بلا حالة أو آثار جانبية؛ الخطوط الثلاثة زخرفة مخفية عن قارئ الشاشة. */
export function EmptyState({ title, hint, action }: { title: string; hint: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <div className="empty-lines" aria-hidden="true"><span /><span /><span /></div>
      <p className="empty-title">{title}</p>
      <p className="empty-hint">{hint}</p>
      {action}
    </div>
  );
}
