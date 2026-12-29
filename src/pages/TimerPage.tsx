/**
 * صفحة مؤقّت البومودورو: جلسات تركيز واستراحة متناوبة لعدد دورات محدد.
 * أقسامها: حلقة تقدّم والوقت المتبقي، أزرار بدء/إيقاف مؤقت وإعادة،
 * ربط الجلسة بمادة ومهمة اختياريًا، وحقول تعديل الأوقات والدورات.
 * عند انتهاء مرحلة: صوت وإشعار (إن فُعّلا)، وتسجيل جلسة التركيز في السجل،
 * ثم انتقال تلقائي للمرحلة التالية.
 */
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useStore } from '../state/StoreProvider';
import { useToast } from '../components/Toast';
import { createId } from '../domain/types';
import { formatNumber } from '../domain/format';

/**
 * صوت تنبيه واضح وعالٍ عند انتهاء مرحلة، عبر WebAudio مباشرة دون ملف صوتي.
 * بلا مدخلات ولا مخرجات؛ أثره الجانبي أربع نبضات متناوبة التردد
 * (880 ثم 1174 هرتز) على مدى نحو 2.5 ثانية بشدّة 0.5 مع غلاف صوتي
 * (صعود وهبوط تدريجي) حتى لا يتشوّه الصوت — غيّر الترددات وعدد
 * النبضات والشدّة هنا. إن منع المتصفح الصوت يُتجاهل الخطأ.
 */
function beep() {
  try {
    const ctx = new AudioContext();
    // أربع نبضات: كل نبضة 0.45 ثانية وبينها فاصل قصير، بترددين متناوبين.
    [880, 1174, 880, 1174].forEach((freq, i) => {
      const start = ctx.currentTime + i * 0.6;
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      // غلاف: صعود سريع لشدّة 0.5 ثم هبوط تدريجي لآخر النبضة.
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.5, start + 0.03);
      gain.gain.setValueAtTime(0.5, start + 0.32);
      gain.gain.linearRampToValueAtTime(0, start + 0.45);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(start); osc.stop(start + 0.45);
    });
  } catch { /* no audio */ }
}

/**
 * مكوّن صفحة المؤقّت. بلا مدخلات (props)؛ يقرأ أوقات التركيز والاستراحة
 * وعدد الدورات وإعدادَي الصوت والإشعارات من إعدادات المخزن (تُضبط أيضًا
 * من صفحة الإعدادات). المخرجات: الواجهة. الآثار الجانبية: عدّاد زمني أثناء
 * التشغيل، صوت وإشعار عند الانتهاء، تسجيل جلسة التركيز المنتهية في logs،
 * وحفظ أي تعديل على الأوقات في الإعدادات.
 */
export function TimerPage() {
  const { data, text, lang, update } = useStore();
  const toast = useToast();
  const settings = data.settings;
  // حالة المؤقّت: المرحلة الحالية (تركيز/استراحة)، رقم الدورة بدءًا من 1،
  // هل يعمل، والثواني المتبقية، والمادة والمهمة المرتبطتان بالجلسة
  // (قيمة فارغة تعني بلا ربط). total هو مدّة المرحلة الحالية بالثواني.
  const [phase, setPhase] = useState<'focus' | 'break'>('focus');
  const [cycle, setCycle] = useState(1);
  const [running, setRunning] = useState(false);
  const [remain, setRemain] = useState(settings.focusMin * 60);
  const [subjectId, setSubjectId] = useState('');
  const [taskId, setTaskId] = useState('');
  const total = (phase === 'focus' ? settings.focusMin : settings.breakMin) * 60;
  // مراجع لا تُعيد رسم الواجهة: stateRef يحمل أحدث مرحلة ودورة وربط ليقرأها
  // معالج الانتهاء كما هي لحظة الانتهاء (فيُلتقط آخر اختيار للمادة/المهمة)،
  // وdeadlineRef طابع زمني لموعد انتهاء المرحلة، وstartedRef هل بدأت الجلسة.
  const stateRef = useRef({ phase, cycle, subjectId, taskId });
  stateRef.current = { phase, cycle, subjectId, taskId };
  const deadlineRef = useRef(0);
  const startedRef = useRef(false);

  // تغيير الأوقات في الإعدادات يعيد ضبط المؤقّت فقط إن لم يبدأ بعد،
  // حتى لا يفسد جلسة جارية أو موقوفة مؤقتًا في منتصفها.
  useEffect(() => {
    if (!startedRef.current) setRemain((phase === 'focus' ? settings.focusMin : settings.breakMin) * 60);
  }, [settings.focusMin, settings.breakMin, phase]);

  // العدّ أثناء التشغيل: كل 250 مللي ثانية تُعاد حساب الثواني المتبقية من
  // موعد الانتهاء بدل إنقاصها واحدًا واحدًا، فتبقى دقيقة حتى لو نام التبويب
  // أو تأخرت المؤقّتات. غيّر فترة التحديث 250 هنا (أصغر = سلاسة أكثر واستهلاك أعلى).
  // عند الإيقاف أو مغادرة الصفحة يُلغى المؤقّت الدوري.
  useEffect(() => {
    if (!running) return;
    const tick = () => setRemain(Math.max(0, Math.ceil((deadlineRef.current - Date.now()) / 1000)));
    tick();
    const iv = window.setInterval(tick, 250);
    return () => window.clearInterval(iv);
  }, [running]);

  // زر البدء/الإيقاف المؤقت: عند البدء أو الاستئناف يُضبط موعد الانتهاء
  // على الآن + المتبقي، وعند الإيقاف يتجمد المتبقي كما هو.
  const toggle = () => {
    if (running) { setRunning(false); return; }
    startedRef.current = true;
    deadlineRef.current = Date.now() + remain * 1000;
    setRunning(true);
  };
  // إعادة المؤقّت لبدايته (تركيز، دورة 1) دون تسجيل أي جلسة.
  const reset = () => {
    setRunning(false); startedRef.current = false;
    setPhase('focus'); setCycle(1); setRemain(settings.focusMin * 60);
  };

  // معالج انتهاء مرحلة (المتبقي صفر والمؤقّت يعمل): صوت إن فُعّل، وإشعار
  // متصفح إن فُعّل وكان الإذن ممنوحًا. انتهاء التركيز يسجّل جلسة في logs
  // بمدّة التركيز كاملة مرتبطة بالمادة/المهمة المختارتين ويعرض إشعارًا، ثم
  // ينتقل للاستراحة تلقائيًا أو ينهي ويعيد الضبط إن كانت آخر دورة. انتهاء
  // الاستراحة يعرض إشعارًا ويبدأ تركيز الدورة التالية تلقائيًا.
  useEffect(() => {
    if (remain > 0 || !running) return;
    const { phase: finishedPhase, cycle: finishedCycle, subjectId: linkedSubjectId, taskId: linkedTaskId } = stateRef.current;
    if (settings.sound) beep();
    if (settings.notify && 'Notification' in window && Notification.permission === 'granted') {
      new Notification(text.appName, { body: finishedPhase === 'focus' ? text.sessionDone : text.breakDone });
    }
    if (finishedPhase === 'focus') {
      update((current) => ({
        ...current,
        logs: [...current.logs, { id: createId(), subjectId: linkedSubjectId || null, taskId: linkedTaskId || null, minutes: settings.focusMin, endedAt: Date.now() }],
      }));
      toast({ msg: `${text.sessionDone} ${text.loggedMinutes(settings.focusMin)}` });
      if (finishedCycle >= settings.cycles) { setRunning(false); startedRef.current = false; setPhase('focus'); setCycle(1); setRemain(settings.focusMin * 60); }
      else { deadlineRef.current = Date.now() + settings.breakMin * 60000; setPhase('break'); setRemain(settings.breakMin * 60); }
    } else {
      toast({ msg: text.breakDone });
      deadlineRef.current = Date.now() + settings.focusMin * 60000;
      setCycle(finishedCycle + 1); setPhase('focus'); setRemain(settings.focusMin * 60);
    }
  }, [remain, running, settings, text, update, toast]);

  // تجهيز العرض: الوقت بصيغة دقائق:ثوانٍ برقمين، ونسبة التقدّم لحلقة SVG.
  // نصف قطر الحلقة 84 داخل مساحة رسم 200×200؛ غيّره مع إحداثيات الحلقة معًا.
  const minutesText = String(Math.floor(Math.max(0, remain) / 60)).padStart(2, '0');
  const secondsText = String(Math.max(0, remain) % 60).padStart(2, '0');
  const progressPercent = total > 0 ? ((total - remain) / total) * 100 : 0;
  const ringRadius = 84; const ringCircumference = 2 * Math.PI * ringRadius;

  return (
    <div className="page narrow">
      <header className="page-head ruled"><h1>{text.timer}</h1></header>
      <section className="card timer-card">
        <p className="timer-phase">{phase === 'focus' ? text.focus : text.breakTime} · {text.cycle} {formatNumber(cycle, lang)} {text.of} {formatNumber(settings.cycles, lang)}</p>
        <div className="timer-ring">
          <svg viewBox="0 0 200 200" aria-hidden>
            <circle cx="100" cy="100" r={ringRadius} className="ring-bg" />
            <circle cx="100" cy="100" r={ringRadius} className="ring-fg"
              strokeDasharray={ringCircumference} strokeDashoffset={ringCircumference - (progressPercent / 100) * ringCircumference} />
          </svg>
          <span className="timer-time" dir="ltr">{minutesText}:{secondsText}</span>
        </div>
        {/* أزرار إعادة الضبط والبدء/الإيقاف المؤقت/الاستئناف */}
        <div className="timer-controls">
          <button className="btn ghost" onClick={reset}>
            <RotateCcw size={17} />{text.reset}
          </button>
          <button className="btn primary big" onClick={toggle}>
            {running ? <Pause size={19} /> : <Play size={19} />}
            {running ? text.pause : remain < total ? text.resume : text.start}
          </button>
        </div>
        {/* ربط الجلسة بمادة ومهمة اختياريًا (المهمات المعروضة غير المنجزة فقط)؛
            يُحفظ الربط مع سجل الجلسة عند انتهاء التركيز */}
        <div className="form-2col">
          <label className="field"><span>{text.linkSubject}</span>
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              <option value="">{text.none}</option>
              {data.subjects.map((subjectOption) => <option key={subjectOption.id} value={subjectOption.id}>{subjectOption.name}</option>)}
            </select></label>
          <label className="field"><span>{text.linkTask}</span>
            <select value={taskId} onChange={(e) => setTaskId(e.target.value)}>
              <option value="">{text.none}</option>
              {data.tasks.filter((taskOption) => taskOption.status !== 'done').map((taskOption) => <option key={taskOption.id} value={taskOption.id}>{taskOption.title}</option>)}
            </select></label>
        </div>
        {/* تعديل أوقات التركيز والاستراحة والدورات وحفظها فورًا في الإعدادات.
            حدود الحقول المعروضة: تركيز 1–180، استراحة 1–60، دورات 1–12،
            لكن التقييد البرمجي هنا للحد الأدنى 1 فقط، والإدخال الفارغ يرجع
            لاحتياطي 25/5/4. وحّد أي تغيير للحدود مع صفحة الإعدادات. */}
        <div className="form-3col">
          <label className="field"><span>{text.focusMin}</span>
            <input type="number" min={1} max={180} value={settings.focusMin}
              onChange={(e) => update((current) => ({ ...current, settings: { ...current.settings, focusMin: Math.max(1, Number(e.target.value) || 25) } }))} /></label>
          <label className="field"><span>{text.breakMin}</span>
            <input type="number" min={1} max={60} value={settings.breakMin}
              onChange={(e) => update((current) => ({ ...current, settings: { ...current.settings, breakMin: Math.max(1, Number(e.target.value) || 5) } }))} /></label>
          <label className="field"><span>{text.cycles}</span>
            <input type="number" min={1} max={12} value={settings.cycles}
              onChange={(e) => update((current) => ({ ...current, settings: { ...current.settings, cycles: Math.max(1, Number(e.target.value) || 4) } }))} /></label>
        </div>
      </section>
    </div>
  );
}
