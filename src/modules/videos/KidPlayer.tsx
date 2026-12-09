import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Timer, X } from 'lucide-react';
import { useActiveChild } from '../../core/children/children';
import { addWatch, videoById } from './videosData';
import { fmt, startTimer, useScreenTime } from './screenTime';

/**
 * Plays inside Elite Moms (not the YouTube app), so the screen-time overlay can cover it.
 * Watch time = seconds the video is actually playing (YouTube iframe messages), saved per child.
 */
export function KidPlayer() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const v = videoById(id);
  const { child } = useActiveChild();
  const { running, paused, left, t } = useScreenTime();
  const [ask, setAsk] = useState(!running && !paused && !t?.ended);
  const frame = useRef<HTMLIFrameElement>(null);
  const st = useRef({ state: -1, time: 0, duration: 0, acc: 0 });
  const post = (func: string) => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func, args: [] }), '*');

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      if (typeof e.data !== 'string' || !/youtube/.test(e.origin)) return;
      try {
        const d = JSON.parse(e.data) as { event?: string; info?: { playerState?: number; currentTime?: number; duration?: number } | number };
        if (d.event === 'onStateChange' && typeof d.info === 'number') st.current.state = d.info;
        if (d.event === 'infoDelivery' && d.info && typeof d.info === 'object') {
          if (typeof d.info.playerState === 'number') st.current.state = d.info.playerState;
          if (typeof d.info.currentTime === 'number') st.current.time = d.info.currentTime;
          if (typeof d.info.duration === 'number' && d.info.duration > 0) st.current.duration = d.info.duration;
        }
      } catch { /* not ours */ }
    };
    window.addEventListener('message', onMsg);
    const flush = () => { const s = st.current; if (child && s.acc > 0) { addWatch(child.id, id, s.acc, s.duration, s.time); s.acc = 0; } };
    const tick = setInterval(() => { const s = st.current; if (s.state === 1 && document.visibilityState === 'visible') { s.acc += 1; if (s.acc >= 5) flush(); } }, 1000);
    const up = () => { post('pauseVideo'); flush(); };
    window.addEventListener('em:screen-time-up', up);
    return () => { window.removeEventListener('message', onMsg); window.removeEventListener('em:screen-time-up', up); clearInterval(tick); flush(); };
  }, [id, child]);

  useEffect(() => { if (t?.ended) post('pauseVideo'); }, [t?.ended]);
  useEffect(() => { if (paused) post('pauseVideo'); }, [paused]);

  if (!v) return <div className="timeup"><div>الفيديو مش موجود<br /><button className="btn soft" onClick={() => nav('/videos')}>رجوع</button></div></div>;
  const listen = () => frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'listening', id: 1, channel: 'widget' }), '*');
  return (
    <div className="kid-player">
      {!ask && <iframe ref={frame} onLoad={listen} title={v.title} src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`} allow="autoplay; encrypted-media; picture-in-picture" style={{ aspectRatio: v.vertical ? '9 / 16' : '16 / 9' }} />}
      <div className="kid-bar">
        <button className="glass-btn" aria-label="إغلاق" onClick={() => nav(-1)}><X size={20} /></button>
        <span className="kid-title grow" dir="auto">{v.title}</span>
        {(running || paused) && <span className="timer-pill" aria-live="off"><Timer size={14} /> {fmt(left)}</span>}
      </div>
      <div className="kid-lesson"><b>الدرس المستفاد:</b> {v.lesson}</div>
      {ask && (
        <div className="timeup"><div className="stack" style={{ maxWidth: 330 }}>
          <b style={{ fontSize: 20 }}>هيتفرج قد إيه؟</b>
          <p className="small" style={{ opacity: .85 }}>لما الوقت يخلص الفيديو هيقف وهتظهر رسالة «وقت الشاشة خلص».</p>
          <div className="chips" style={{ justifyContent: 'center' }}>{[10, 15, 20, 30].map((m) => <button key={m} className="chip-btn" onClick={() => { startTimer(m); setAsk(false); }}>{m} دقيقة</button>)}</div>
          <button className="btn ghost" style={{ color: '#fff' }} onClick={() => setAsk(false)}>من غير مؤقت</button>
        </div></div>
      )}
    </div>
  );
}
