// نصوص احتياطية: تعمل فوراً حتى لو لم تضيفيها بعد إلى translations.js.
// إن أضفتِ المفتاح نفسه إلى translations.js فستُستعمل ترجمتك أنتِ.
const EXTRA = {
  ar: {
    formCode: 'هل تريدين خصم 50%؟ أدخلي كود الجائزة (اختياري)',
    formCodeHint: 'اتركيها فارغة إن كان طلبك خدمة عادية فقط، ولا تحتاجين أي كود.',
    codeValid: 'الكود صحيح ومسجَّل بهذا البريد ✅ سأطبّق لك الخصم.',
    codeNotFound: 'هذا الكود غير موجود في القائمة. تأكدي من كتابته (FORGE-XXXXXX).',
    codeWrongEmail: 'الكود موجود لكنه مسجَّل لبريد آخر، وليس لهذا البريد.',
    privacyNote: 'يُستعمل بريدك للرد عليك ولتأكيد كود الخصم فقط، ولا يُشارك مع أي طرف.',
  },
  en: {
    formCode: 'Want the 50% discount? Enter your prize code (optional)',
    formCodeHint: 'Leave it empty if this is just a regular service request. No code is needed.',
    codeValid: 'The code is valid and registered to this email ✅ the discount will apply.',
    codeNotFound: 'This code is not in the list. Check how you typed it (FORGE-XXXXXX).',
    codeWrongEmail: 'The code exists but is registered to a different email, not this one.',
    privacyNote: 'Your email is used only to reply to you and to confirm your discount code. It is never shared.',
  },
};
export function tx(t, lang, key) {
  const v = t(key);
  return v && v !== key ? v : (EXTRA[lang === 'en' ? 'en' : 'ar'][key] || key);
}
