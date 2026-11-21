import { useEffect, useRef, useState } from 'react';
import { useApp } from '../context/AppContext';
import './character.css';

// ورقة صور واحدة (8 إطارات كاملة متجاورة، رأس + جسم معاً): طلب واحد، فلا يظهر جسم بلا رأس أبداً.
// 0 = ليل | 1..5 = انتقال | 6 = نهار بنظارة | 7 = رمشة
export const SPRITE = '/character/sprite.webp';
const N = 8;
const LAST = 6; // آخر إطار انتقال (النهار)
const FRAME_MS = 140;
// ملاحظة: لا نحترم prefers-reduced-motion هنا عمداً؛ حركة الشخصية قصيرة وهي جزء من الفكرة
const REDUCED = false;

// يحمّل الورقة مرة واحدة ويفك ترميزها؛ لا نعرض الشخصية إلا بعد اكتمالها
let spritePromise;
function loadSprite() {
  if (!spritePromise) {
    spritePromise = new Promise((resolve) => {
      const img = new Image();
      img.src = SPRITE;
      const done = () => resolve(true);
      if (img.decode) img.decode().then(done, done); else { img.onload = done; img.onerror = done; }
    });
  }
  return spritePromise;
}
function useSpriteReady() {
  const [ok, setOk] = useState(false);
  useEffect(() => { let live = true; loadSprite().then(() => live && setOk(true)); return () => { live = false; }; }, []);
  return ok;
}
// موضع الإطار i داخل الورقة (نسبة مئوية)
const pos = (i) => `${(i / (N - 1)) * 100}% 0`;

// الشخصية: إطار ساكن يتنفس (CSS) ويرمش ليلاً، وعند تبديل المظهر تُعرض إطارات الانتقال بالترتيب (أو بالعكس).
export default function Character() {
  const { theme } = useApp();
  const ready = useSpriteReady();
  const [idleTheme, setIdleTheme] = useState(theme); // المظهر الذي تمثّله الحالة الساكنة
  const [frame, setFrame] = useState(null); // null = ساكنة، رقم = إطار انتقال
  const [blink, setBlink] = useState(false);
  const idleRef = useRef(theme);
  const frameRef = useRef(null);

  const show = (v) => { frameRef.current = v; setFrame(v); };

  // الانتقال بين الليل والنهار
  useEffect(() => {
    if (frameRef.current === null && theme === idleRef.current) return undefined;
    if (REDUCED) {
      idleRef.current = theme;
      setIdleTheme(theme);
      show(null);
      return undefined;
    }
    const toDay = theme === 'light';
    const end = toDay ? LAST : 0;
    const dir = toDay ? 1 : -1;
    let pos = frameRef.current ?? (toDay ? 0 : LAST); // نكمل من الإطار الحالي إن كان في منتصف حركة
    let timer;
    const step = () => {
      show(pos);
      if (pos === end) {
        timer = setTimeout(() => {
          idleRef.current = theme;
          setIdleTheme(theme);
          show(null);
        }, FRAME_MS * 1.5);
        return;
      }
      pos += dir;
      timer = setTimeout(step, FRAME_MS);
    };
    step();
    return () => clearTimeout(timer);
  }, [theme]);

  // رمشة عشوائية كل 2.5–5 ثوانٍ (في الليل فقط، والنظارة لا ترمش)
  useEffect(() => {
    if (frame !== null || idleTheme !== 'dark' || REDUCED) return undefined;
    let t1;
    let t2;
    const loop = () => {
      t1 = setTimeout(() => {
        setBlink(true);
        t2 = setTimeout(() => { setBlink(false); loop(); }, 150);
      }, 2500 + Math.random() * 2500);
    };
    loop();
    return () => { clearTimeout(t1); clearTimeout(t2); setBlink(false); };
  }, [frame, idleTheme]);

  const night = idleTheme === 'dark';
  const idleFrame = night ? (blink ? 7 : 0) : 6;
  const cur = frame === null ? idleFrame : frame;
  return (
    <div className={`char${ready ? ' ready' : ''}`} aria-hidden="true">
      <div className={`char-sprite${frame === null ? ' breathe' : ''}`} style={{ backgroundImage: `url(${SPRITE})`, backgroundPosition: pos(cur) }} />
    </div>
  );
}

// الشخصية ثابتة (بلا حركة) حسب المظهر الحالي: تُستعمل في قسم "من أنا"
export function StaticCharacter() {
  const { theme } = useApp();
  const ready = useSpriteReady();
  return (
    <div className={`char${ready ? ' ready' : ''}`} aria-hidden="true">
      <div className="char-sprite" style={{ backgroundImage: `url(${SPRITE})`, backgroundPosition: pos(theme === 'dark' ? 0 : 6) }} />
    </div>
  );
}

// وجهها فقط (دائرة صغيرة) لأعلى نافذة المحادثة
export function CharacterFace() {
  const { theme } = useApp();
  return (
    <span className="char-face" aria-hidden="true">
      <span className="char-face-in" style={{ backgroundImage: `url(${SPRITE})`, backgroundPosition: `${(theme === 'dark' ? 0 : 6) * -110}px 0` }} />
    </span>
  );
}
