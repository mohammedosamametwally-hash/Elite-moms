import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Art, FavButton, HeroScreen, OriginBadge, Purpose, Search, Seg, matches } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { AREAS, BRANCHES, FREE_OUTINGS, GOVERNORATES, PLACES, PLACE_CATEGORIES, PRICES, priceLabel } from './outingsData';

/** All places (no age filter): governorate → area → indoor/outdoor → category. */
export function OutingsHome() {
  const [tab, setTab] = useState<'places' | 'free'>('places');
  const [q, setQ] = useState('');
  const [gov, setGov] = useState('');
  const [area, setArea] = useState('');
  const [venue, setVenue] = useState('');
  const [cat, setCat] = useState('');
  const areas = AREAS.filter((a) => !gov || a.governorate === gov).map((a) => a.area);
  const list = PLACES.filter((p) => {
    if (cat && p.categoryId !== cat) return false;
    if (venue && p.venueType !== venue) return false;
    if (gov || area) {
      const br = BRANCHES.filter((b) => b.placeId === p.id);
      const locs = br.length ? br : [{ governorate: p.governorate, area: p.area }];
      if (!locs.some((l) => (!gov || l.governorate.includes(gov)) && (!area || l.area === area))) return false;
    }
    return matches(q, p.name, p.nameEn, p.description, p.area);
  });
  return (
    <HeroScreen title="خروجات" sub={`${PLACES.length} مكان في مصر + خروجات ببلاش`} image={IMG.outings}>
      <Purpose title="الخروجة ذكرى… مش مصروف" points={['تجربة جديدة', 'حركة وطاقة', 'اكتشاف', 'وقت عيلة']} />
      <Seg value={tab} onChange={setTab} options={[{ id: 'places', label: '📍 أماكن' }, { id: 'free', label: '💚 ببلاش' }]} />
      {tab === 'free' ? (
        <div className="stack">
          {FREE_OUTINGS.map((f) => <div key={f.title} className="card row" style={{ alignItems: 'flex-start' }}><span className="tile-icon">{f.icon}</span><span className="grow"><b>{f.title}</b><div className="small muted" style={{ marginTop: 4 }}>{f.how}</div></span></div>)}
        </div>
      ) : (
        <>
          <Search value={q} onChange={setQ} placeholder="اسم المكان" />
          <div className="filters">
            <select className="input select" aria-label="المحافظة" value={gov} onChange={(e) => { setGov(e.target.value); setArea(''); }}><option value="">كل المحافظات</option>{GOVERNORATES.map((g) => <option key={g}>{g}</option>)}</select>
            <select className="input select" aria-label="المنطقة" value={area} onChange={(e) => setArea(e.target.value)}><option value="">كل المناطق</option>{[...new Set(areas)].map((a) => <option key={a}>{a}</option>)}</select>
            <select className="input select" aria-label="نوع المكان" value={venue} onChange={(e) => setVenue(e.target.value)}><option value="">داخلي وخارجي</option><option>داخلي</option><option>خارجي</option></select>
            <select className="input select" aria-label="التصنيف" value={cat} onChange={(e) => setCat(e.target.value)}><option value="">كل التصنيفات</option>{PLACE_CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}</select>
          </div>
          <div className="small muted">{list.length} مكان</div>
          <div className="stack">
            {list.slice(0, 80).map((p) => (
              <Link key={p.id} to={`/outings/${p.id}`} className="h-row">
                <Art media={p.image} size={36} />
                <span style={{ minWidth: 0 }}><div className="t">{p.name} <OriginBadge origin={p.origin} inline /></div><div className="d">{p.area} • {p.venueType ?? ''}</div>
                  <div className="tags" style={{ marginTop: 4 }}><span className="tag">{PLACE_CATEGORIES.find((c) => c.id === p.categoryId)?.icon} {PLACE_CATEGORIES.find((c) => c.id === p.categoryId)?.name}</span>{priceLabel(p.id) && <span className="tag star">{priceLabel(p.id)}</span>}{PRICES[p.id]?.offer && <span className="tag ok">عرض</span>}</div></span>
                <FavButton kind="place" id={p.id} />
              </Link>
            ))}
            {list.length > 80 && <div className="small muted center">اختاري منطقة أو تصنيف عشان تشوفي الباقي</div>}
            {!list.length && <div className="empty">مفيش أماكن بالفلاتر دي</div>}
          </div>
        </>
      )}
    </HeroScreen>
  );
}
