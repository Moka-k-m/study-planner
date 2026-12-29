/**
 * ملف خطاف التذكيرات: يفحص دوريًا المواعيد القريبة ويرسل إشعارات متصفح قبلها.
 * آثار جانبية: مؤقّت فحص، إشعارات Notification، وحفظ ما أُرسل في localStorage لمنع التكرار.
 */
import { useEffect, useRef } from 'react';
import { useStore } from '../state/StoreProvider';
import { toDateKey } from '../domain/dates';

// يُركَّب مرة واحدة في التطبيق؛ لا يعيد شيئًا، وكل عمله في الأثر الجانبي أسفل.
// لا يرسل إلا إذا فعّل الطالب التذكيرات في الإعدادات ومنح إذن الإشعارات.
export function useReminders() {
  const { data, text } = useStore();
  // مفاتيح التذكيرات المرسلة سابقًا، محفوظة محليًا حتى لا تتكرر بعد إعادة تحميل الصفحة.
  // المفتاح في التخزين: zakerha.firedReminders.
  const fired = useRef<Set<string>>(new Set(
    JSON.parse(localStorage.getItem('zakerha.firedReminders') || '[]')));
  // أحدث بيانات/نصوص في refs حتى يقرأها المؤقّت دون إعادة تركيبه عند كل تغيّر.
  const dataRef = useRef(data); dataRef.current = data;
  const textRef = useRef(text); textRef.current = text;

  // أثر وحيد عند التركيب: فحص فوري ثم فحص دوري، وإلغاء المؤقّت عند الفك.
  useEffect(() => {
    // فحص واحد: يمر على المواعيد الأسبوعية والمؤرخة والمهام القريبة ويرسل المستحق منها.
    const check = () => {
      const currentData = dataRef.current; const currentText = textRef.current;
      // --- بوابات الإرسال: تفعيل التذكيرات وإذن الإشعارات شرطان لازمان ---
      if (!currentData.settings.reminders) return;
      if (!('Notification' in window) || Notification.permission !== 'granted') return;
      const now = Date.now();
      // مهلة التنبيه قبل الموعد بالمللي ثانية (من إعداد reminderLeadMin بالدقائق).
      const lead = currentData.settings.reminderLeadMin * 60000;
      // إرسال تذكير واحد بمفتاح فريد: يتجاهل ما أُرسل قبلًا، ويحفظ آخر 200 مفتاح فقط
      // حتى لا يكبر التخزين المحلي بلا حد، ثم يعرض إشعار المتصفح.
      const fire = (key: string, body: string) => {
        if (fired.current.has(key)) return;
        fired.current.add(key);
        localStorage.setItem('zakerha.firedReminders', JSON.stringify([...fired.current].slice(-200)));
        new Notification(currentText.appName, { body });
      };
      const today = new Date();
      // تحويل وقت HH:mm مع تاريخ اختياري/إزاحة يوم إلى timestamp محلي للمقارنة بالآن.
      const mkTs = (hhmm: string, dateStr?: string, dayOffset = 0) => {
        const base = dateStr ? new Date(dateStr + 'T00:00') : new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset);
        const [h, m] = hhmm.split(':').map(Number);
        base.setHours(h, m, 0, 0);
        return base.getTime();
      };
      // Today and tomorrow, so a lead time crossing midnight still fires.
      // --- المواعيد الأسبوعية لليوم وغدًا، حتى يعمل تنبيه يعبر منتصف الليل ---
      for (const dayOffset of [0, 1]) {
        const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + dayOffset);
        for (const slot of currentData.slots.filter((x) => x.weekday === day.getDay())) {
          const ts = mkTs(slot.start, undefined, dayOffset);
          if (ts - now <= lead && ts > now) {
            const sub = currentData.subjects.find((x) => x.id === slot.subjectId);
            fire(`slot-${slot.id}-${toDateKey(day)}`, currentText.reminderStudy(sub?.name ?? '', Math.ceil((ts - now) / 60000)));
          }
        }
      }
      // --- الجلسات المؤرخة مرة واحدة ---
      for (const s of currentData.dated) {
        const ts = mkTs(s.start, s.date);
        if (ts - now <= lead && ts > now) {
          const sub = currentData.subjects.find((x) => x.id === s.subjectId);
          fire(`dated-${s.id}`, currentText.reminderStudy(sub?.name ?? '', Math.ceil((ts - now) / 60000)));
        }
      }
      // --- المهام غير المنجزة ذات موعد نهائي قريب ---
      for (const task of currentData.tasks.filter((x) => x.status !== 'done' && x.dueAt)) {
        const ts = task.dueAt as number;
        if (ts - now <= lead && ts > now) {
          fire(`task-${task.id}-${ts}`, currentText.reminderTask(task.title, Math.ceil((ts - now) / 60000)));
        }
      }
    };
    check();
    // فترة الفحص 30 ثانية: توازن بين دقة التنبيه واستهلاك المعالج؛ لتغييرها عدّل الرقم هنا.
    const iv = window.setInterval(check, 30000);
    return () => window.clearInterval(iv);
  }, []);
}
