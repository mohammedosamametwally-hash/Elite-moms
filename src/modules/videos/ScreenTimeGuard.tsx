import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { addMinutes, chime, markEnded, notifyEnd, stopTimer, useScreenTime } from './screenTime';

/** App-wide: when the mother's timer ends, cover everything (an open video too), chime, vibrate, notify. */
export function ScreenTimeGuard() {
  const { t, up } = useScreenTime();
  useEffect(() => {
    if (up && t && !t.ended) {
      markEnded(); chime(); void notifyEnd();
      window.dispatchEvent(new Event('em:screen-time-up'));
    }
  }, [up, t]);
  if (!t?.ended) return null;
  return (
    <div className="st-over" role="alertdialog" aria-modal="true" aria-label="وقت الشاشة خلص">
      <div className="st-moon" aria-hidden>🌙</div>
      <h2>وقت الشاشة خلص!</h2>
      <p>شطور إنك اتفرجت… يلا نقفل الشاشة ونعمل حاجة حلوة سوا 💗</p>
      <div className="st-ideas">
        <Link to="/stories" onClick={stopTimer}>📖 قصة</Link>
        <Link to="/activities" onClick={stopTimer}>🎨 نشاط</Link>
        <Link to="/outings" onClick={stopTimer}>🌳 خروجة</Link>
      </div>
      <div className="st-mom">
        <small>للماما (دوسي مطولًا):</small>
        <HoldButton label="تمام، قفلنا" onDone={stopTimer} />
        <HoldButton label="5 دقايق كمان" onDone={() => addMinutes(5)} soft />
      </div>
    </div>
  );
}

/** Needs a 1.2s press, so a child tapping fast doesn't dismiss it. */
function HoldButton({ label, onDone, soft }: { label: string; onDone: () => void; soft?: boolean }) {
  const [p, setP] = useState(0);
  const timer = useRef<number | null>(null);
  const start = () => { const t0 = Date.now(); timer.current = window.setInterval(() => { const x = Math.min(1, (Date.now() - t0) / 1200); setP(x); if (x >= 1) { stop(); onDone(); } }, 30); };
  const stop = () => { if (timer.current) clearInterval(timer.current); timer.current = null; setP(0); };
  return (
    <button className={`st-hold ${soft ? 'soft' : ''}`} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') onDone(); }}>
      <i style={{ width: `${p * 100}%` }} aria-hidden /><span>{label}</span>
    </button>
  );
}
