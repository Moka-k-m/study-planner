// رسائل قصيرة أسفل الشاشة (Toast) متاحة لكل المكوّنات عبر سياق،
// مع زر تراجع اختياري يظهر غالبًا بعد الحذف.
import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from 'react';

/** شكل الرسالة: msg النص، وundo فعل التراجع الاختياري، وundoLabel نص زره. */
interface ToastState { msg: string; undo?: () => void; undoLabel?: string }
// القيمة الافتراضية دالة فارغة: useToast خارج المزود لا يفعل شيئًا بدل أن ينهار.
const ToastCtx = createContext<(t: ToastState) => void>(() => {});
// خطاف الاستخدام: يرجع دالة عرض الرسالة show(t) لأي مكوّن داخل المزود.
export const useToast = () => useContext(ToastCtx);

/** مزود الرسائل؛ props: children فقط، ويُركَّب مرة واحدة في App.
 * يعرض رسالة واحدة في كل مرة: الجديدة تستبدل السابقة وتعيد ضبط مؤقت الإخفاء. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState | null>(null);
  const timer = useRef<number>(0);
  // عرض رسالة وإخفاؤها تلقائيًا بعد 6 ثوانٍ؛ تغيير المدة يكون في الرقم 6000 هنا.
  // إلغاء المؤقت السابق يمنع إخفاء الرسالة الجديدة مبكرًا.
  const show = useCallback((t: ToastState) => {
    setToast(t);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 6000);
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {/* الرسالة الحالية وزر التراجع إن وُجد؛ النقر عليه ينفّذ التراجع ويخفي الرسالة */}
      {toast && (
        <div className="toast" role="status">
          <span>{toast.msg}</span>
          {toast.undo && (
            <button className="toast-undo" onClick={() => { toast.undo?.(); setToast(null); }}>
              {toast.undoLabel}
            </button>
          )}
        </div>
      )}
    </ToastCtx.Provider>
  );
}
