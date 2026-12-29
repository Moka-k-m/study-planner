// نافذة تأكيد قبل إجراء لا رجعة فيه (حذف أو مسح)، مبنية على Modal العامة.
import { Modal } from './Modal';

/** تأكيد قبل إجراء حذف أو مسح.
 * props: title وbody ونصّا زري التأكيد والإلغاء، وonConfirm وonClose.
 * تنبيه: زر التأكيد يستدعي onConfirm فقط ولا يغلق بنفسه؛ الإغلاق مسؤولية المستدعي.
 * بلا حالة محلية أو آثار جانبية أخرى. */
export function ConfirmDialog({ title, body, confirmLabel, cancelLabel, onConfirm, onClose }: {
  title: string; body: string; confirmLabel: string; cancelLabel: string;
  onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal title={title} onClose={onClose}>
      <p className="confirm-body">{body}</p>
      <div className="form-actions">
        <button className="btn ghost" onClick={onClose}>{cancelLabel}</button>
        <button className="btn danger" onClick={onConfirm}>{confirmLabel}</button>
      </div>
    </Modal>
  );
}
