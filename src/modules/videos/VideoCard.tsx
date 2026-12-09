import { Link } from 'react-router-dom';
import { minutesText, thumb, type Video, type WatchEntry } from './videosData';

/** Thumbnail, title, channel, «الدرس المستفاد», age and how much of it was watched. */
export function VideoCard({ v, w }: { v: Video; w?: WatchEntry }) {
  const frac = w?.duration ? Math.min(1, w.seconds / w.duration) : w ? 0.15 : 0;
  return (
    <Link to={`/videos/play/${v.id}`} className="v-card">
      <div className="v-thumb"><img src={thumb(v.id)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" />{w?.done && <span className="v-done">✓ شافه</span>}</div>
      <div className="v-body">
        <b className="v-title" dir="auto">{v.title}</b>
        <div className="v-lesson"><span>الدرس المستفاد:</span> {v.lesson}</div>
        <div className="v-meta"><span dir="auto">{v.channel}</span><span>•</span><span>{v.ageMin !== null ? `${v.ageMin}–${v.ageMax} سنين` : 'كل الأعمار'}</span>{v.tag && <><span>•</span><span>{v.tag}</span></>}</div>
        {w && <div className="v-prog"><i style={{ width: `${Math.max(6, frac * 100)}%` }} /><small>شاف {minutesText(w.seconds)}{w.duration ? ` من ${minutesText(w.duration)}` : ''}</small></div>}
      </div>
    </Link>
  );
}
