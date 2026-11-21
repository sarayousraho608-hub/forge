import { useApp } from '../context/AppContext';
import './logo.css';

// شعار <yo/sa>: Yo + مفتاح تبديل + sa. نفسه بالعربية والإنجليزية.
// الوضع الليلي: المفتاح "مفعّل" (ينزلق لليمين ويضيء بالأصفر). النهاري: مطفأ (يسار، بنفسجي).
export default function Logo() {
  const { theme } = useApp();
  const on = theme === 'dark';
  return (
    <span className={`logo${on ? ' on' : ''}`} dir="ltr" role="img" aria-label="yo/sa">
      <span>Yo</span>
      <svg viewBox="0 0 120 44" aria-hidden="true" focusable="false">
        <rect className="track" x="2" y="2" width="116" height="40" rx="20" fill="none" strokeWidth="4" />
        <g className="knob">
          <rect className="knob-bg" width="66" height="44" rx="22" />
          <g className="glyph" fill="none" strokeWidth="4.6" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="25,14 16,22 25,30" />
            <line x1="36" y1="11" x2="30" y2="33" />
            <polyline points="41,14 50,22 41,30" />
          </g>
        </g>
      </svg>
      <span>sa</span>
    </span>
  );
}
