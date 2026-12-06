import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Art, FavButton, HeroScreen, OriginBadge, Purpose, Search, matches } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useFavorites } from '../../core/favorites';
import { ACTIVITIES, ACTIVITY_CATEGORIES, catOf } from './activitiesData';

export function ActivitiesHome() {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [fav, setFav] = useState(false);
  const favs = useFavorites('activity');
  const list = ACTIVITIES.filter((a) => (!cat || a.categoryId === cat) && (!fav || favs.has(a.id)) && matches(q, a.title, ...a.skills, ...a.materials));
  return (
    <HeroScreen title="أنشطة مع طفلي" sub={`${ACTIVITIES.length} نشاط بحاجات من البيت`} image={IMG.activities}>
      <Purpose title="النشاط مش تسلية بس" points={['ذكريات حلوة', 'وقت جودة', 'مهارات', 'تفريغ مشاعر', 'إبداع']} />
      <Search value={q} onChange={setQ} placeholder="دوري على نشاط أو أداة" />
      <div className="chips" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
        <button className="chip-btn" aria-pressed={!cat && !fav} onClick={() => { setCat(''); setFav(false); }}>الكل</button>
        <button className="chip-btn" aria-pressed={fav} onClick={() => setFav(!fav)}>❤️ المفضلة</button>
        {ACTIVITY_CATEGORIES.map((c) => <button key={c.id} className="chip-btn" aria-pressed={cat === c.id} onClick={() => setCat(cat === c.id ? '' : c.id)}>{c.icon} {c.name}</button>)}
      </div>
      <div className="grid c2">
        {list.map((a) => (
          <Link key={a.id} to={`/activities/${a.id}`} className="media-card">
            <Art media={a.image} />
            <div className="body"><div className="t">{a.title} <OriginBadge origin={a.origin} inline /></div>
              <div className="row small muted" style={{ justifyContent: 'space-between' }}><span>{catOf(a.categoryId)?.icon} {a.durationText ?? ''}</span><FavButton kind="activity" id={a.id} /></div></div>
          </Link>
        ))}
      </div>
      {!list.length && <div className="empty">مفيش نتائج</div>}
    </HeroScreen>
  );
}
