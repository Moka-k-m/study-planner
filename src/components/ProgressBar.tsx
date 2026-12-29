// شريط تقدم بصري للأهداف والمهام، بلا حالة أو آثار جانبية.
/** شريط تقدم للأهداف؛ القيمة لا تتجاوز ١٠٠٪ بصريًا.
 * props: value المنجز، وtarget الهدف، وcolor اختياري (الافتراضي متغير --teal من CSS).
 * هدف صفر أو أقل يعطي شريطًا فارغًا بدل القسمة على صفر. */
export function ProgressBar({ value, target, color = 'var(--teal)' }: { value: number; target: number; color?: string }) {
  // النسبة مئوية ومقصوصة عند 100 حتى لا يفيض الشريط عند تجاوز الهدف.
  const pct = target > 0 ? Math.min(100, (value / target) * 100) : 0;
  return (
    <div className="progress" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className="progress-fill" style={{ width: `${pct}%`, background: color }} />
    </div>
  );
}
