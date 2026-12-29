// نقطة تشغيل التطبيق: تحميل الأنماط العامة وتركيب مكوّن App في الصفحة.
// أي إعداد عام قبل أول عرض (مزودات إضافية مثلًا) يبدأ من هنا.
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/index.css'
import App from './app/App.tsx'

// العنصر 'root' معرّف في index.html؛ تغيير الاسم يكون في الملفين معًا.
// StrictMode يساعد في كشف المشاكل أثناء التطوير ولا يغيّر واجهة المستخدم.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
