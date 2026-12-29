/**
 * ملف أدوات المواد الصغيرة المشتركة بين الصفحات.
 * حاليًا: البحث عن مادة بمعرّفها فقط.
 */
import type { Subject } from './types';

/** يجد المادة المرتبطة بعنصر، أو undefined لو كانت مهمة عامة/مادة محذوفة. */
// إيجاد مادة بمعرّفها داخل القائمة؛ يعيد undefined لو المعرّف null (عنصر عام)
// أو المادة محذوفة، فعلى المستدعي التعامل مع غيابها.
export const findSubject = (subjects: Subject[], subjectId: string | null) =>
  subjects.find((subject) => subject.id === subjectId);
