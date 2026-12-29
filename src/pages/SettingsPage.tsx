/**
 * صفحة الإعدادات.
 * أقسامها: لغة الواجهة، التنبيهات (صوت وإشعارات وتذكيرات ومهلة التذكير)،
 * أوقات مؤقّت البومودورو، الحساب وتسجيل الخروج، ومسح البيانات التجريبية.
 * كل تغيير يُحفظ فورًا عند تعديله، بلا زر حفظ.
 */
import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { adapter } from '../data';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../components/Toast';
import { emptyData } from '../domain/types';

/**
 * مكوّن صفحة الإعدادات. بلا مدخلات (props)؛ يقرأ الإعدادات والحساب من المخزن.
 * المخرجات: الواجهة. الآثار الجانبية: حفظ كل إعداد فور تغييره، طلب إذن
 * إشعارات المتصفح عند التفعيل، تسجيل الخروج، ومسح البيانات التجريبية.
 */
export function SettingsPage() {
  const { data, text, lang, update, setLang, mode, user } = useStore();
  const toast = useToast();
  const [confirmClear, setConfirmClear] = useState(false);
  const settings = data.settings;
  // حفظ تعديل جزئي على الإعدادات: يدمج الحقول المعدّلة فقط ويبقي الباقي.
  // كل حقول الصفحة تمر من هنا، فالحفظ فوري عبر update.
  const updateSettings = (patch: Partial<typeof settings>) =>
    update((current) => ({ ...current, settings: { ...current.settings, ...patch } }));
  const [notifyMsg, setNotifyMsg] = useState('');
  // التأكد من إذن إشعارات المتصفح قبل تفعيل أي تنبيه: يطلبه إن لم يُحسم بعد.
  // المخرجات: true إن كان مسموحًا، وfalse مع رسالة توضيحية إن رُفض أو لم يدعمه المتصفح.
  // لا يحفظ إعدادًا بنفسه.
  const ensurePermission = async (): Promise<boolean> => {
    if (!('Notification' in window)) { setNotifyMsg(text.notifyDenied); return false; }
    if (Notification.permission === 'default') await Notification.requestPermission();
    if (Notification.permission !== 'granted') { setNotifyMsg(text.notifyDenied); return false; }
    setNotifyMsg('');
    return true;
  };
  // تفعيل إشعارات انتهاء الجلسة أو إيقافها؛ التفعيل مشروط بإذن المتصفح،
  // فإن رُفض يبقى الإعداد مغلقًا ويُحفظ كذلك حتى لا يظهر مفعّلًا بلا إذن.
  const askNotify = async (on: boolean) => {
    if (on && !(await ensurePermission())) { updateSettings({ notify: false }); return; }
    updateSettings({ notify: on });
  };
  // مثل askNotify لكن لتذكيرات المواعيد القادمة.
  const askReminders = async (on: boolean) => {
    if (on && !(await ensurePermission())) { updateSettings({ reminders: false }); return; }
    updateSettings({ reminders: on });
  };

  return (
    <div className="page narrow">
      <header className="page-head ruled"><h1>{text.settings}</h1></header>
      {/* لغة الواجهة: التبديل فوري ويُحفظ عبر setLang */}
      <section className="card settings-card">
        <h2>{text.language}</h2>
        <div className="chips">
          <button className={`chip ${lang === 'ar' ? 'sel' : ''}`} onClick={() => setLang('ar')}>{text.arabic}</button>
          <button className={`chip ${lang === 'en' ? 'sel' : ''}`} onClick={() => setLang('en')}>{text.english}</button>
        </div>
      </section>
      {/* التنبيهات: صوت الانتهاء، إشعارات المتصفح، تذكيرات المواعيد،
          ومهلة التذكير قبل الموعد. خيارات المهلة بالدقائق [5، 10، 15، 30، 60]
          وتُضمّ إليها القيمة الحالية إن كانت خارجها حتى لا تضيع؛ غيّر الخيارات هنا.
          قائمة المهلة معطّلة ما دامت التذكيرات مغلقة. */}
      <section className="card settings-card">
        <h2>{text.notifications}</h2>
        <label className="switch-row">
          <input type="checkbox" checked={settings.sound} onChange={(e) => updateSettings({ sound: e.target.checked })} />
          <span>{text.sound}</span>
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={settings.notify} onChange={(e) => void askNotify(e.target.checked)} />
          <span>{text.notify}</span>
        </label>
        <label className="switch-row">
          <input type="checkbox" checked={settings.reminders} onChange={(e) => void askReminders(e.target.checked)} />
          <span>{text.reminders}</span>
        </label>
        {notifyMsg && <p className="form-err" role="alert">{notifyMsg}</p>}
        <label className="field inline-field"><span>{text.reminderLead}</span>
          <select value={settings.reminderLeadMin} disabled={!settings.reminders}
            onChange={(e) => updateSettings({ reminderLeadMin: Number(e.target.value) })}>
            {[...new Set([5, 10, 15, 30, 60, settings.reminderLeadMin])].sort((a, b) => a - b)
              .map((m) => <option key={m} value={m}>{text.minutesWord(m)}</option>)}
          </select>
        </label>
      </section>
      {/* أوقات البومودورو وحدودها: تركيز 1–180 دقيقة، استراحة 1–60، دورات 1–12.
          الإدخال الفارغ أو غير الصالح يرجع لقيمة احتياطية (25/5/4 على الترتيب).
          لتغيير حدّ عدّله هنا وفي min/max بالحقل، ووحّده مع صفحة المؤقّت. */}
      <section className="card settings-card">
        <h2>{text.pomodoroSettings}</h2>
        <div className="form-3col">
          <label className="field"><span>{text.focusMin}</span>
            <input type="number" min={1} max={180} value={settings.focusMin}
              onChange={(e) => updateSettings({ focusMin: Math.max(1, Math.min(180, Number(e.target.value) || 25)) })} /></label>
          <label className="field"><span>{text.breakMin}</span>
            <input type="number" min={1} max={60} value={settings.breakMin}
              onChange={(e) => updateSettings({ breakMin: Math.max(1, Math.min(60, Number(e.target.value) || 5)) })} /></label>
          <label className="field"><span>{text.cycles}</span>
            <input type="number" min={1} max={12} value={settings.cycles}
              onChange={(e) => updateSettings({ cycles: Math.max(1, Math.min(12, Number(e.target.value) || 4)) })} /></label>
        </div>
        <p className="muted">{text.timerSettingsNote}</p>
      </section>
      {/* الحساب: الاسم والبريد وشارة الوضع التجريبي، وزر تسجيل الخروج
          (أثره الجانبي إنهاء الجلسة عبر adapter.logout) */}
      <section className="card settings-card">
        <h2>{text.account}</h2>
        {user?.displayName && <p><strong>{user.displayName}</strong></p>}
        <p className="muted" dir="ltr">{user?.email}</p>
        {mode === 'demo' && <p><span className="demo-badge">{text.demoMode}</span></p>}
        <div>
          <button className="btn ghost" onClick={() => void adapter.logout()}>
            <LogOut size={16} />{text.logout}
          </button>
        </div>
      </section>
      {/* مسح البيانات التجريبية: يظهر في الوضع التجريبي فقط */}
      {mode === 'demo' && (
        <section className="card settings-card">
          <h2>{text.dataSection}</h2>
          <p className="muted">{text.demoHint}</p>
          <button className="btn danger-ghost" onClick={() => setConfirmClear(true)}>{text.clearDemo}</button>
        </section>
      )}
      {/* تأكيد المسح: يستبدل كل البيانات ببيانات فارغة مع إبقاء الإعدادات كما هي،
          ويعرض إشعارًا بلا تراجع؛ لذا لا يتم إلا بعد هذا التأكيد */}
      {confirmClear && (
        <ConfirmDialog title={text.clearDemo} body={text.clearDemoConfirm}
          confirmLabel={text.delete} cancelLabel={text.cancel}
          onConfirm={() => {
            update(() => ({ ...emptyData(), settings: { ...settings } }));
            setConfirmClear(false);
            toast({ msg: text.deleted });
          }}
          onClose={() => setConfirmClear(false)} />
      )}
    </div>
  );
}
