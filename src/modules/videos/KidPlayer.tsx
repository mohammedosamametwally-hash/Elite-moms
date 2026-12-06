import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X } from 'lucide-react';
import { useCollection } from '../../core/storage/useCollection';
import { CURATED, videos } from './videosData';

const OPTIONS = [5, 10, 15, 20, 30];

/** Player with a timer: when time is up the video is paused and a calm screen covers it. */
export function KidPlayer() {
  const { id = '' } = useParams();
  const nav = useNavigate();
  const mine = useCollection(videos);
  const v = [...CURATED, ...mine].find((x) => x.id === id);
  const [minutes, setMinutes] = useState<number | null>(null);
  const [left, setLeft] = useState(0);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (minutes === null) return;
    setLeft(minutes * 60);
    const t = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [minutes]);
  const up = minutes !== null && left === 0;
  useEffect(() => {
    if (up) frame.current?.contentWindow?.postMessage(JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }), '*');
  }, [up]);
  if (!v) return <div className="timeup"><div>الفيديو مش موجود<br /><button className="btn soft" onClick={() => nav('/videos')}>رجوع</button></div></div>;
  if (minutes === null) return (
    <div className="timeup"><div className="stack" style={{ maxWidth: 320 }}>
      <b style={{ fontSize: 20 }}>هيتفرج قد إيه؟</b>
      <div className="chips" style={{ justifyContent: 'center' }}>{OPTIONS.map((m) => <button key={m} className="chip-btn" onClick={() => setMinutes(m)}>{m} دقيقة</button>)}</div>
      <button className="btn ghost" style={{ color: '#fff' }} onClick={() => nav(-1)}>رجوع</button>
    </div></div>
  );
  return (
    <div className="kid-player">
      <iframe ref={frame} title={v.title} src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1&enablejsapi=1`} allow="autoplay; encrypted-media" style={{ aspectRatio: v.vertical ? '9 / 16' : '16 / 9' }} />
      <div className="kid-bar"><button className="glass-btn" aria-label="إغلاق" onClick={() => nav(-1)}><X size={20} /></button><span className="kid-title grow">{v.title}</span><span className="timer-pill">⏳ {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span></div>
      {up && <div className="timeup"><div className="stack"><div style={{ fontSize: 64 }}>🌙</div><b style={{ fontSize: 22 }}>الوقت خلص!</b><p>يلا نعمل حاجة تانية سوا</p><button className="btn soft" onClick={() => nav('/videos')}>تمام</button></div></div>}
    </div>
  );
}
