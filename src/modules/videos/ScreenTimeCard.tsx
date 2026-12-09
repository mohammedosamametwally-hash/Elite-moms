import { useState } from 'react';
import { Bell, Pause, Play, Plus, Square, Timer } from 'lucide-react';
import { addMinutes, askNotifications, fmt, pauseTimer, resumeTimer, startTimer, stopTimer, useScreenTime } from './screenTime';

const OPTIONS = [10, 15, 20, 30, 45, 60];

/** Top of the videos page: the mother sets today's screen time. */
export function ScreenTimeCard() {
  const { t, left, running, paused } = useScreenTime();
  const [m, setM] = useState(20);
  const [perm, setPerm] = useState(() => ('Notification' in window ? Notification.permission : 'denied'));
  const total = (t?.minutes ?? m) * 60;
  return (
    <section className="st-card" aria-label="وقت الشاشة">
      <div className="row"><Timer size={22} /><b className="grow">وقت الشاشة</b>{(running || paused) && <span className="st-left" aria-live="polite">{fmt(left)}</span>}</div>
      {running || paused ? (
        <>
          <div className="st-bar" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={total - left}><i style={{ width: `${Math.min(100, ((total - left) / total) * 100)}%` }} /></div>
          <div className="small">{paused ? 'متوقف مؤقتًا' : `فاضل ${Math.ceil(left / 60)} دقيقة من ${t!.minutes}`} — لما يخلص هيظهر «وقت الشاشة خلص» مكان الفيديو</div>
          <div className="st-actions">
            {paused ? <button className="btn primary" onClick={resumeTimer}><Play size={16} /> كمّلي</button> : <button className="btn secondary" onClick={pauseTimer}><Pause size={16} /> وقفي</button>}
            <button className="btn secondary" onClick={() => addMinutes(5)}><Plus size={16} /> 5 دقايق</button>
            <button className="btn ghost" onClick={stopTimer}><Square size={14} /> إنهاء</button>
          </div>
        </>
      ) : (
        <>
          <div className="small">حددي هيتفرج قد إيه النهارده، وأول ما الوقت يخلص الفيديو يقف ويرن منبه.</div>
          <div className="st-options" role="radiogroup" aria-label="المدة">{OPTIONS.map((o) => <button key={o} role="radio" aria-checked={m === o} className="chip-btn" onClick={() => setM(o)}>{o} دقيقة</button>)}</div>
          <button className="btn primary block lg" onClick={() => startTimer(m)}><Play size={18} /> ابدئي {m} دقيقة</button>
        </>
      )}
      {perm !== 'granted' && 'Notification' in window && perm !== 'denied' && <button className="btn ghost sm" onClick={async () => setPerm(await askNotifications())}><Bell size={14} /> فعّلي إشعار الموبايل لما الوقت يخلص</button>}
      <div className="small muted">الشاشة بتظهر جوه Elite Moms بس — لو الفيديو اتفتح في تطبيق يوتيوب نفسه مش هنقدر نقفله، فشغّلي الفيديوهات من هنا.</div>
    </section>
  );
}
