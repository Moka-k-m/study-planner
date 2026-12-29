// عرض نتائج البحث الشامل مجمعةً: مواد ثم مهام. البحث نفسه في useSearch،
// وهذا المكوّن للعرض والتنقل فقط.
import { useStore } from '../state/StoreProvider';
import type { Subject, Task } from '../domain/types';

/** نتائج البحث الشامل، مجمعة مواد ومهام.
 * props: subjects وtasks المطابقة، وgo للتنقل لصفحة باسمها.
 * النقر ينقّل لصفحة المواد/المهام عمومًا لا للعنصر نفسه، وهو الأثر الجانبي الوحيد. */
export function SearchResults({ subjects, tasks, go }: {
  subjects: Subject[];
  tasks: Task[];
  go: (view: string) => void;
}) {
  const { text } = useStore();
  return (
    <div className="page">
      <header className="page-head ruled"><h1>{text.searchResults}</h1></header>
      {/* لا نتائج في المجموعتين معًا: رسالة واحدة بدل قسمين فارغين */}
      {subjects.length === 0 && tasks.length === 0 ? (
        <p className="muted">{text.noResults}</p>
      ) : (
        <>
          {/* قسم المواد: نقطة بلون المادة واسمها */}
          {subjects.length > 0 && (
            <section className="card"><h2>{text.subjects}</h2>
              <ul className="plan-list">
                {subjects.map((subject) => (
                  <li key={subject.id}>
                    <span className="tab-dot" style={{ background: subject.color }} aria-hidden />
                    <button className="link grow start" onClick={() => go('subjects')}>{subject.name}</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          {/* قسم المهام: عناوين المهام المطابقة */}
          {tasks.length > 0 && (
            <section className="card"><h2>{text.tasks}</h2>
              <ul className="plan-list">
                {tasks.map((task) => (
                  <li key={task.id}>
                    <button className="link grow start" onClick={() => go('tasks')}>{task.title}</button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </div>
  );
}
