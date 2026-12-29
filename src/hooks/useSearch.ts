/**
 * ملف خطاف البحث الشامل الفوري في بيانات الطالب المحمّلة أصلًا.
 * بحث محلي بالكامل: لا شبكة ولا تخزين، ونتيجته مواد ومهام مطابقة.
 */
import { useMemo } from 'react';
import { useStore } from '../state/StoreProvider';

/** بحث شامل فوري في أسماء المواد وعناوين المهام. */
// المدخل: نص البحث كما كتبه الطالب. المخرج: { subjects, tasks } المطابقة جزئيًا
// دون حساسية لحالة الحروف؛ بحث فارغ يعيد قائمتين فارغتين. النتيجة محفوظة بـuseMemo
// فلا تُعاد إلا عند تغيّر البيانات أو نص البحث.
export function useSearch(query: string) {
  const { data } = useStore();
  return useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { subjects: [], tasks: [] };
    return {
      subjects: data.subjects.filter((s) => s.name.toLowerCase().includes(q)),
      tasks: data.tasks.filter((x) => x.title.toLowerCase().includes(q)),
    };
  }, [data, query]);
}
