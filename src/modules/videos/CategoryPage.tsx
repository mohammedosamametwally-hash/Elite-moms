import { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Empty, Screen } from '../../ui/kit';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { AgeFilter, defaultAge } from './AgeFilter';
import { VideoCard } from './VideoCard';
import { ScreenTimeCard } from './ScreenTimeCard';
import { VIDEOS, categoryById, fitsAge, minutesText, videoById, watchLog } from './videosData';

/** One category: what he watched, for how long, and all its videos for the chosen age. */
export function CategoryPage() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const c = categoryById(id);
  const { child, age: childAge } = useActiveChild();
  const [age, setAge] = useState<number | null>(params.get('age') ? Number(params.get('age')) : defaultAge(childAge));
  const log = useCollection(watchLog).filter((w) => w.childId === child?.id && videoById(w.videoId)?.category === id);
  if (!c) return <Screen title="الفيديوهات" back="/videos"><Empty icon="🎬" text="القسم مش موجود" /></Screen>;
  const all = VIDEOS.filter((v) => v.category === id).sort((a, b) => a.order - b.order);
  const list = all.filter((v) => fitsAge(v, age));
  const seen = list.filter((v) => log.some((w) => w.videoId === v.id));
  const secs = log.reduce((s, w) => s + w.seconds, 0);
  const recent = [...log].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  return (
    <Screen title={`${c.icon} ${c.name}`} sub={`${all.length} فيديو`} back="/videos">
      <section className="v-progress" aria-label="اللي اتفرج عليه">
        <div className="row"><b className="grow">{child ? `${child.name} شاف ${seen.length} من ${list.length}` : `شاف ${seen.length} من ${list.length}`}</b><span>{minutesText(secs)}</span></div>
        <div className="st-bar"><i style={{ width: `${list.length ? (seen.length / list.length) * 100 : 0}%` }} /></div>
        {recent.length > 0 ? <ul className="v-recent">{recent.map((w) => { const v = videoById(w.videoId)!; return <li key={w.id}><span className="grow">{v.lesson}</span><b>{minutesText(w.seconds)}</b></li>; })}</ul>
          : <div className="small muted">لسه ما اتفرجش على حاجة في القسم ده.</div>}
      </section>
      <ScreenTimeCard />
      <AgeFilter age={age} onChange={setAge} />
      <div className="stack">{list.map((v) => <VideoCard key={v.id} v={v} w={log.find((w) => w.videoId === v.id)} />)}</div>
      {!list.length && <div className="card">مفيش فيديوهات في القسم ده للسن ده.</div>}
    </Screen>
  );
}
