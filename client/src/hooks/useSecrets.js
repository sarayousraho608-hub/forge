import { useSyncExternalStore } from 'react';
import { playSecret } from '../sound';
import { USE_API, postJson } from '../api';
import { getVisitorId, resetVisitorId } from '../visitor';

// الأسرار الثلاثة. الحالة محفوظة في المتصفح (لاحقاً سنؤكدها من الخادم).
export const SECRET_IDS = ['sunglasses', 'nothing', 'ai'];
const KEY = 'forge_secrets';
const SEEN_KEY = 'forge_secrets_seen';

function load(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v.filter((x) => SECRET_IDS.includes(x)) : [];
  } catch {
    return [];
  }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* تجاهل */ }
}

let state = { found: load(KEY), seen: load(SEEN_KEY), popup: null };
const listeners = new Set();
function set(next) {
  state = { ...state, ...next };
  listeners.forEach((l) => l());
}

// عند فتح الموقع نعيد إرسال دليلَي السرّين الأول والثاني للخادم (إن كانا مكشوفين محلياً).
// العملية آمنة (upsert) وتصلح حالة وجود الأسرار في المتصفح دون أدلتها في الخادم.
function syncProofs() {
  if (!USE_API) return;
  state.found
    .filter((id) => id === 'sunglasses' || id === 'nothing')
    .forEach((id) => postJson('/api/secrets', { visitorId: getVisitorId(), secret: id }).catch(() => {}));
}
if (typeof window !== 'undefined') syncProofs();

// يظهر التهنئة مرة واحدة فقط (أول مرة). المرات التالية صامتة.
export function unlockSecret(id) {
  if (!SECRET_IDS.includes(id) || state.found.includes(id)) return;
  const found = [...state.found, id];
  save(KEY, found);
  playSecret();
  // مع الخادم: نسجّل دليل السر (السر الثالث يسجّله المساعد بنفسه)
  if (USE_API && (id === 'sunglasses' || id === 'nothing')) {
    postJson('/api/secrets', { visitorId: getVisitorId(), secret: id }).catch(() => {});
  }
  set({ found, popup: { id } });
}

export function closePopup() { set({ popup: null }); }

// عند زيارة صفحة الجائزة تُعتبر الأسرار "مرئية" فيختفي الإشعار
export function markSeen() {
  if (state.seen.length === state.found.length) return;
  save(SEEN_KEY, state.found);
  set({ seen: state.found });
}

// أداة اختبار في الـ Console: resetSecrets()
if (typeof window !== 'undefined') {
  window.resetSecrets = () => {
    try { localStorage.removeItem(KEY); localStorage.removeItem(SEEN_KEY); } catch { /* تجاهل */ }
    resetVisitorId();
    set({ found: [], seen: [], popup: null });
  };
}

export default function useSecrets() {
  const s = useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    () => state,
  );
  return {
    found: s.found,
    popup: s.popup,
    count: s.found.length,
    total: SECRET_IDS.length,
    unseen: s.found.filter((x) => !s.seen.includes(x)).length,
  };
}
