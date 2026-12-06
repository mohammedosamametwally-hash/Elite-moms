import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Play, Plus, Trash2 } from 'lucide-react';
import { Empty, FavButton, HeroScreen, Purpose, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { uid } from '../../core/ids';
import { youtubeId } from './youtube';
import { CHANNEL_SUGGESTIONS, CURATED, VIDEO_CATEGORIES, videos } from './videosData';

export function VideosHome() {
  const mine = useCollection(videos);
  const all = [...CURATED.map((v) => ({ ...v, updatedAt: '' })), ...mine];
  const [cat, setCat] = useState(VIDEO_CATEGORIES[0].id);
  const [add, setAdd] = useState(false);
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const list = all.filter((v) => v.category === cat);
  const save = () => {
    const yt = youtubeId(url);
    if (!yt) return toast('الرابط لازم يكون من يوتيوب');
    videos.upsert({ id: uid('vid'), youtubeId: yt.id, vertical: yt.vertical, title: title.trim() || 'فيديو', category: cat });
    setUrl(''); setTitle(''); setAdd(false); toast('اتضاف ✓');
  };
  return (
    <HeroScreen title="فيديوهات مختارة" sub="فيديوهات اتفرجتي عليها قبله… وبمؤقت" image={IMG.stories}>
      <Purpose title="الشاشة بحدود" points={['محتوى مختار', 'مؤقت بيوقف الفيديو', 'بدون اقتراحات عشوائية']} />
      <div className="notice info small">التطبيق ما يقدرش يقفل الموبايل كله — بس المؤقت بيوقف الفيديو ويطلع شاشة «الوقت خلص».</div>
      <div className="chips" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>{VIDEO_CATEGORIES.map((c) => <button key={c.id} className="chip-btn" aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>{c.icon} {c.name}</button>)}</div>
      {list.length ? (
        <div className="grid c2">{list.map((v) => (
          <div key={v.id} className="media-card">
            <Link to={`/videos/play/${v.id}`} style={{ position: 'relative', display: 'block' }}>
              <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover' }} />
              <span className="glass-btn" style={{ position: 'absolute', inset: 0, margin: 'auto' }}><Play size={20} /></span>
            </Link>
            <div className="body"><div className="t">{v.title}</div>
              <div className="row" style={{ justifyContent: 'space-between' }}><FavButton kind="video" id={v.id} />{!v.curated && <button className="icon-btn sm" aria-label="حذف" onClick={() => videos.remove(v.id)}><Trash2 size={16} /></button>}</div></div>
          </div>
        ))}</div>
      ) : <Empty icon="🎬" text="لسه مفيش فيديوهات هنا — القائمة المختارة جاية، وتقدري تضيفي فيديو اتفرجتي عليه" />}
      <button className="btn secondary block" onClick={() => setAdd(true)}><Plus size={18} /> أضيفي فيديو</button>
      <section><h3 className="group-title">قنوات ممكن تدوري فيها</h3>
        <div className="card flat list">{CHANNEL_SUGGESTIONS.filter((c) => c.category === cat).map((c) => (
          <a key={c.name} className="list-row" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(c.query)}`} target="_blank" rel="noopener noreferrer">
            <span className="grow"><div className="t">{c.name}</div><div className="d">{c.note}</div></span><ExternalLink size={16} /></a>
        ))}</div>
        <p className="small muted" style={{ marginTop: 6 }}>اتفرجي على الفيديو الأول، وبعدين انسخي الرابط وأضيفيه هنا عشان يتفرج عليه من غير اقتراحات.</p>
      </section>
      <Sheet open={add} onClose={() => setAdd(false)} title="فيديو جديد">
        <div className="stack">
          <label className="field">رابط يوتيوب<input className="input" dir="ltr" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/..." /></label>
          <label className="field">الاسم<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
          <button className="btn primary block lg" onClick={save}>حفظ في «{VIDEO_CATEGORIES.find((c) => c.id === cat)?.name}»</button>
        </div>
      </Sheet>
    </HeroScreen>
  );
}
