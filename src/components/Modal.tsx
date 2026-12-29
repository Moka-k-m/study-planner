// نافذة حوارية عامة فوق الصفحة: طبقة معتمة وعنوان وزر إغلاق ومحتوى حر،
// مع إدارة تركيز لوحة المفاتيح (حبس Tab داخلها وإعادة التركيز عند الإغلاق).
import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

/** نافذة حوارية تحبس التركيز داخلها وتعيده لعنصر الفتح عند الإغلاق.
 * props: title للعنوان ووصف قارئ الشاشة، وonClose عند الإغلاق بأي طريقة،
 * وchildren محتوى النافذة.
 * آثار جانبية: نقل التركيز لأول عنصر قابل له، والاشتراك في keydown على window
 * (Escape للإغلاق وTab للحبس) مع إلغاء الاشتراك وإعادة التركيز عند الفك.
 * الأثر يعمل مرة واحدة عند الفتح فقط؛ onClose محفوظة في ref حتى لا يعيد
 * تغيّر هويتها (دالة سهمية inline) تشغيل الأثر فيسرق التركيز ويغلق الكيبورد. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  // أحدث onClose في ref: يستخدمها معالج المفاتيح دون أن تكون تبعية للأثر.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    // --- عند الفتح: حفظ عنصر التركيز الحالي ونقل التركيز لأول حقل أو زر ---
    const previouslyFocused = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>('input,select,textarea,button')?.focus();
    // --- معالج المفاتيح: Escape يغلق، وTab يدور داخل النافذة فقط ---
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { onCloseRef.current(); return; }
      if (e.key !== 'Tab' || !ref.current) return;
      // العناصر القابلة للتركيز داخل النافذة، دون المعطّلة منها.
      const focusables = [...ref.current.querySelectorAll<HTMLElement>(
        'button, input, select, textarea, [tabindex]:not([tabindex="-1"])')]
        .filter((el) => !el.hasAttribute('disabled'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    };
    // --- الاشتراك في مفاتيح النافذة، وتنظيفه وإعادة التركيز عند الإغلاق ---
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, []);
  return (
    // النقر على الطبقة المعتمة يغلق، والنقر داخل النافذة لا يصل إليها.
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} ref={ref} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          {/* وصف زر الإغلاق يتبع لغة الصفحة الحالية */}
          <button className="icon-btn" onClick={onClose} aria-label={document.documentElement.lang === 'en' ? 'Close' : 'إغلاق'}><X size={20} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}
