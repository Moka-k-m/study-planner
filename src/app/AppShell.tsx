// هيكل المنصة بعد تسجيل الدخول: شريط تنقل جانبي (سطح مكتب) وسفلي (موبايل)،
// بحث شامل في الأعلى، وتبديل الصفحات داخليًا دون موجّه (router) أو روابط.
import { lazy, Suspense, useState } from 'react';
import {
  BookOpen, CalendarDays, CheckSquare, Ellipsis, Home, LogOut,
  Search, Settings as SettingsIcon, Target, Timer as TimerIcon,
} from 'lucide-react';
import { adapter } from '../data';
import { useStore } from '../state/StoreProvider';
import { DashboardPage } from '../pages/DashboardPage';
import { SubjectsPage } from '../pages/SubjectsPage';
import { TasksPage } from '../pages/TasksPage';
import { useSearch } from '../hooks/useSearch';
import { useReminders } from '../hooks/useReminders';
import { Logo } from '../components/Logo';
import { SearchResults } from './SearchResults';
import { Modal } from '../components/Modal';

// الصفحات الثانوية في حزمة كسولة واحدة؛ انظر pages/secondaryPages.tsx.
const SchedulePage = lazy(() => import('../pages/secondaryPages').then((m) => ({ default: m.SchedulePage })));
const TimerPage = lazy(() => import('../pages/secondaryPages').then((m) => ({ default: m.TimerPage })));
const GoalsPage = lazy(() => import('../pages/secondaryPages').then((m) => ({ default: m.GoalsPage })));
const SettingsPage = lazy(() => import('../pages/secondaryPages').then((m) => ({ default: m.SettingsPage })));

/** أسماء الصفحات الداخلية؛ إضافة صفحة تبدأ من هنا، ثم عنصر في nav،
 * ثم سطر عرضها في قسم المحتوى أسفل. */
type View = 'dashboard' | 'subjects' | 'tasks' | 'schedule' | 'timer' | 'goals' | 'settings';

/** هيكل المنصة بعد الدخول، بلا props؛ كل ما يحتاجه من المخزن.
 * الحالة المحلية: الصفحة الحالية view، نص البحث query، وقائمة «المزيد» moreOpen.
 * آثار جانبية: useSearch يحسب النتائج من query، وuseReminders يدير التذكيرات
 * (اشتراكاته ومؤقتاته داخله)، وزر الخروج يستدعي adapter.logout. */
export function AppShell() {
  // --- الحالة والخطافات ---
  const { text, user, mode, saveError } = useStore();
  const [view, setView] = useState<View>('dashboard');
  const [query, setQuery] = useState('');
  const [moreOpen, setMoreOpen] = useState(false);
  const results = useSearch(query);
  useReminders();

  // --- عناصر التنقل: مصدر واحد للشريطين الجانبي والسفلي وقائمة «المزيد» ---
  // حجم الأيقونة 20 موحّد هنا؛ تغييره يكون في هذه القائمة فقط.
  const nav: { id: View; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: text.dashboard, icon: <Home size={20} /> },
    { id: 'subjects', label: text.subjects, icon: <BookOpen size={20} /> },
    { id: 'tasks', label: text.tasks, icon: <CheckSquare size={20} /> },
    { id: 'schedule', label: text.schedule, icon: <CalendarDays size={20} /> },
    { id: 'timer', label: text.timer, icon: <TimerIcon size={20} /> },
    { id: 'goals', label: text.goals, icon: <Target size={20} /> },
    { id: 'settings', label: text.settings, icon: <SettingsIcon size={20} /> },
  ];
  // التنقل الوحيد في المنصة: يبدّل الصفحة ويمسح البحث ويغلق «المزيد».
  // يُمرَّر للصفحات ونتائج البحث، لذا يقبل string ويحوّلها إلى View.
  const go = (v: string) => { setView(v as View); setQuery(''); setMoreOpen(false); };
  // على الموبايل خمسة عناصر فقط حتى لا تختفي الإعدادات أو تتزاحم التسميات؛
  // المواد والأهداف والإعدادات داخل «المزيد» بقائمة واضحة.
  const mobileNav = nav.filter((item) => ['dashboard', 'tasks', 'schedule', 'timer'].includes(item.id));
  const moreNav = nav.filter((item) => ['subjects', 'goals', 'settings'].includes(item.id));
  const moreSelected = moreNav.some((item) => item.id === view);

  return (
    <div className="shell">
      {/* الشريط الجانبي: العلامة، التنقل الكامل، ثم البريد وزر الخروج */}
      <aside className="sidebar">
        <div className="brand"><Logo /><div><strong>{text.appName}</strong><small>{text.tagline}</small></div></div>
        <nav aria-label="main">
          {nav.map((item) => (
            <button key={item.id} className={`nav-item ${view === item.id ? 'sel' : ''}`}
              aria-current={view === item.id ? 'page' : undefined} onClick={() => go(item.id)}>
              {item.icon}<span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          {mode === 'demo' && <span className="demo-badge">{text.demoMode}</span>}
          <span className="user-email" dir="ltr">{user?.email}</span>
          <button className="btn ghost small" onClick={() => void adapter.logout()}>
            <LogOut size={16} />{text.logout}
          </button>
        </div>
      </aside>

      {/* المحتوى: بحث شامل، تنبيه فشل الحفظ، ثم نتائج البحث أو الصفحة الحالية */}
      <div className="content">
        <div className="topbar">
          <label className="search-box grow">
            <Search size={17} aria-hidden />
            <input value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder={text.search} aria-label={text.search} />
          </label>
        </div>
        {saveError && <div className="topbar"><p className="form-err" role="alert">{text.saveError}</p></div>}
        {/* وجود نص بحث يستبدل الصفحة الحالية بالنتائج دون تغيير view */}
        {query.trim() ? (
          <SearchResults subjects={results.subjects} tasks={results.tasks} go={go} />
        ) : (
          <>
            {view === 'dashboard' && <DashboardPage go={go} />}
            {view === 'subjects' && <SubjectsPage />}
            {view === 'tasks' && <TasksPage />}
            <Suspense fallback={<div className="page"><p className="muted">{text.loading}</p></div>}>
              {view === 'schedule' && <SchedulePage />}
              {view === 'timer' && <TimerPage />}
              {view === 'goals' && <GoalsPage />}
              {view === 'settings' && <SettingsPage />}
            </Suspense>
          </>
        )}
      </div>

      {/* شريط الموبايل السفلي: العناصر الأساسية وزر «المزيد» */}
      <nav className="bottom-nav" aria-label="main">
        {mobileNav.map((item) => (
          <button key={item.id} className={view === item.id ? 'sel' : ''}
            aria-current={view === item.id ? 'page' : undefined} onClick={() => go(item.id)}>
            {item.icon}<span>{item.label}</span>
          </button>
        ))}
        <button className={moreSelected ? 'sel' : ''} aria-haspopup="dialog"
          aria-current={moreSelected ? 'page' : undefined} onClick={() => setMoreOpen(true)}>
          <Ellipsis size={20} /><span>{text.more}</span>
        </button>
      </nav>
      {/* قائمة «المزيد» كنافذة حوارية بباقي الصفحات */}
      {moreOpen && (
        <Modal title={text.more} onClose={() => setMoreOpen(false)}>
          <nav className="more-menu" aria-label={text.more}>
            {moreNav.map((item) => (
              <button key={item.id} className={view === item.id ? 'sel' : ''}
                aria-current={view === item.id ? 'page' : undefined} onClick={() => go(item.id)}>
                {item.icon}<span>{item.label}</span>
              </button>
            ))}
          </nav>
        </Modal>
      )}
    </div>
  );
}

