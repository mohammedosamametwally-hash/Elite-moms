import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { HeroScreen } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { ScreenTimeCard } from './ScreenTimeCard';
import { AgeFilter, defaultAge } from './AgeFilter';
import { VideoCard } from './VideoCard';
import { VIDEOS, VIDEO_CATEGORIES, fitsAge, minutesText, watchLog } from './videosData';

export function VideosHome() {
  const { child, age: childAge } = useActiveChild();
  const [age, setAge] = useState<number | null>(defaultAge(childAge));
  const [cat, setCat] = useState('');
  const log = useCollection(watchLog).filter((w) => w.childId === child?.id);
  const w = (id: string) => log.find((x) => x.videoId === id);
  const list = VIDEOS.filter((v) => fitsAge(v, age));
  const cats = VIDEO_CATEGORIES.filter((c) => !cat || c.id === cat);
  return (
    <HeroScreen title="فيديوهات مختارة" sub="فيديوهات بتعلّم… وبوقت محدد" image={IMG.videos} heroClass="hero-strong">
      <ScreenTimeCard />
      <AgeFilter age={age} onChange={setAge} />
      <div className="small muted">{list.length} فيديو {age ? `مناسب لسن ${age}` : ''}</div>

      <section>
        <h3 className="group-title">الأقسام</h3>
        <div className="v-cats">
          {VIDEO_CATEGORIES.map((c) => {
            const vs = list.filter((v) => v.category === c.id);
            const seen = vs.filter((v) => w(v.id));
            const secs = log.filter((x) => VIDEOS.find((v) => v.id === x.videoId)?.category === c.id).reduce((s, x) => s + x.seconds, 0);
            return (
              <Link key={c.id} to={`/videos/c/${c.id}${age ? `?age=${age}` : ''}`} className="v-cat">
                <span className="ic" aria-hidden>{c.icon}</span><b>{c.name}</b>
                <small>{vs.length} فيديو{secs ? ` • شاف ${minutesText(secs)}` : ''}</small>
                <span className="v-cat-bar" aria-label={`شاف ${seen.length} من ${vs.length}`}><i style={{ width: `${vs.length ? (seen.length / vs.length) * 100 : 0}%` }} /></span>
              </Link>
            );
          })}
        </div>
      </section>

      <div className="chips" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
        <button className="chip-btn" aria-pressed={!cat} onClick={() => setCat('')}>كل الأقسام</button>
        {VIDEO_CATEGORIES.map((c) => <button key={c.id} className="chip-btn" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.icon} {c.name}</button>)}
      </div>
      {cats.map((c) => {
        const vs = list.filter((v) => v.category === c.id).sort((a, b) => a.order - b.order);
        if (!vs.length) return null;
        const show = cat ? vs : vs.slice(0, 4);
        return (
          <section key={c.id}>
            <div className="section-head"><h3>{c.icon} {c.name}</h3>{!cat && vs.length > 4 && <Link className="link small" to={`/videos/c/${c.id}${age ? `?age=${age}` : ''}`}>الكل ({vs.length}) <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></Link>}</div>
            <div className="stack">{show.map((v) => <VideoCard key={v.id} v={v} w={w(v.id)} />)}</div>
          </section>
        );
      })}
      {!list.length && <div className="card">مفيش فيديوهات للسن ده — جربي «الكل».</div>}
    </HeroScreen>
  );
}
