// معرّف عشوائي للزائر (محفوظ في المتصفح) يربط أسراره بطلب الكود. ليس بيانات شخصية.
// ملاحظة: crypto.randomUUID لا يعمل عند فتح الموقع عبر http://192.168.x.x (اختبار الهاتف)،
// لذلك نملك بدائل، ونُبقي المعرّف ثابتاً حتى لو كان localStorage مغلقاً (مثل التصفح الخاص).
const KEY = 'forge_vid';
const OK = /^[a-zA-Z0-9-]{16,64}$/;
let memoryId = null;

function makeId() {
  try {
    if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  } catch { /* نجرّب البديل */ }
  const bytes = new Uint8Array(16);
  try {
    globalThis.crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

export function getVisitorId() {
  if (memoryId) return memoryId;
  try {
    const saved = localStorage.getItem(KEY);
    if (saved && OK.test(saved)) { memoryId = saved; return saved; }
  } catch { /* لا تخزين */ }
  memoryId = makeId();
  try { localStorage.setItem(KEY, memoryId); } catch { /* يبقى في الذاكرة */ }
  return memoryId;
}

export function resetVisitorId() {
  memoryId = null;
  try { localStorage.removeItem(KEY); } catch { /* تجاهل */ }
}
