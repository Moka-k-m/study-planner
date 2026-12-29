// شعار المنصة مرسومًا كـ SVG داخلي (كتاب وعلامة صح) حتى لا يحتاج ملف صورة.
// بلا props وحجمه ثابت؛ الألوان مكتوبة هنا مباشرة لا من متغيرات CSS،
// فتغيير ألوان الشعار يكون في هذا الملف. مخفي عن قارئ الشاشة لأنه زخرفي
// واسم التطبيق مكتوب نصيًا بجانبه دائمًا.
export function Logo() {
  return (
    <span className="logo" aria-hidden>
      {/* شبكة الرسم 40×40 وتُعرض بحجم 34×34 */}
      <svg viewBox="0 0 40 40" width="34" height="34">
        {/* جسم الكتاب بلون أخضر مزرقّ، ثم كعب الكتاب وسطوره وعلامة الصح الصفراء */}
        <path d="M6 8a3 3 0 0 1 3-3h25v30H9a3 3 0 0 1-3-3z" fill="#0f766e" />
        <path d="M11 5v30" stroke="#fff" strokeWidth="2" />
        <path d="M16 13h13M16 19h13M16 25h8" stroke="#ccfbf1" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M27 25l2.2 2.2L34 22" stroke="#fbbf24" strokeWidth="2.6" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
