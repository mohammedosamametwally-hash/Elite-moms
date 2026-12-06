import { useMemo, useState } from 'react';
import { LocateFixed, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Art, FavButton, HeroScreen, OriginBadge, Purpose, Search, Seg, Sheet, matches, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { AREAS, BRANCHES, FREE_OUTINGS, GOVERNORATES, PLACES, PLACE_CATEGORIES, PRICES, priceLabel } from './outingsData';
import { AREA_CENTERS, MOBILE_AREA, PRICE_RANGES, areaPlace, distanceText, distanceTo, isMobile, inPriceFilter, loadMyPlace, saveMyPlace, type MyPlace } from './nearby';

/** All places (no age filter): governorate → area → indoor/outdoor → category. */
export function OutingsHome() {
  const [tab, setTab] = useState<'places' | 'free'>('places');
  const [q, setQ] = useState('');
  const [gov, setGov] = useState('');
  const [area, setArea] = useState('');
  const [venue, setVenue] = useState('');
  const [cat, setCat] = useState('');
  const [price, setPrice] = useState('');
  const [budget, setBudget] = useState('');
  const [me, setMe] = useState<MyPlace | null>(loadMyPlace);
  const [near, setNear] = useState(false);
  const [pick, setPick] = useState(false);
  const [locating, setLocating] = useState(false);
  const applyMe = (p: MyPlace) => { saveMyPlace(p); setMe(p); setNear(true); setPick(false); };
  const locate = () => {
    if (!('geolocation' in navigator)) return toast('الموبايل مش بيدعم تحديد المكان — اختاري منطقتك');
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setLocating(false); applyMe({ kind: 'gps', label: 'مكاني الحالي', at: [pos.coords.latitude, pos.coords.longitude] }); },
      () => { setLocating(false); toast('ماقدرناش نحدد مكانك — اختاري منطقتك'); },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 },
    );
  };
  const toggleNear = () => { if (near) setNear(false); else if (me) setNear(true); else setPick(true); };
  const areas = AREAS.filter((a) => !gov || a.governorate === gov).map((a) => a.area);
  const list = PLACES.filter((p) => {
    if (cat && p.categoryId !== cat) return false;
    if (venue && p.venueType !== venue) return false;
    if (gov || area) {
      const br = BRANCHES.filter((b) => b.placeId === p.id);
      const locs = br.length ? br : [{ governorate: p.governorate, area: p.area }];
      if (!locs.some((l) => (!gov || l.governorate.includes(gov)) && (!area || l.area === area))) return false;
    }
    if (!inPriceFilter(PRICES[p.id]?.from, price, Number(budget) || undefined)) return false;
    return matches(q, p.name, p.nameEn, p.description, p.area);
  });
  const dist = useMemo(() => {
    const m = new Map<string, number | undefined>();
    if (near && me) for (const p of PLACES) m.set(p.id, distanceTo(me.at, p, BRANCHES.filter((b) => b.placeId === p.id)));
    return m;
  }, [near, me]);
  const shown = near && me ? [...list].sort((a, b) => (dist.get(a.id) ?? Infinity) - (dist.get(b.id) ?? Infinity)) : list;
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
            <select className="input select" aria-label="السعر" value={price} onChange={(e) => setPrice(e.target.value)}><option value="">أي سعر</option>{PRICE_RANGES.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}<option value="budget">💰 معايا كام؟</option></select>
            {price === 'budget'
              ? <label className="search" style={{ minHeight: 0 }}><span className="small" style={{ fontWeight: 700 }}>معايا</span><input type="number" inputMode="numeric" min={0} placeholder="300" aria-label="المبلغ اللي معايا بالجنيه" value={budget} onChange={(e) => setBudget(e.target.value)} /><span className="small">ج.م</span></label>
              : <button className="chip-btn" aria-pressed={near} onClick={toggleNear} style={{ justifyContent: 'center', minHeight: 48 }}><LocateFixed size={16} /> الأقرب ليا</button>}
          </div>
          {price === 'budget' && <button className="chip-btn" aria-pressed={near} onClick={toggleNear} style={{ alignSelf: 'start' }}><LocateFixed size={16} /> الأقرب ليا</button>}
          {near && me && <div className="row small"><MapPin size={14} /><span className="grow">مترتبة حسب القرب من <b>{me.label}</b></span><button className="btn ghost sm" onClick={() => setPick(true)}>غيّري</button></div>}
          {price && <div className="small muted">الأسعار المتاحة لـ{Object.values(PRICES).filter((x) => x.from).length} مكان بس — الأماكن اللي سعرها مش معروف مش ظاهرة مع فلتر السعر.</div>}
          <div className="small muted">{list.length} مكان</div>
          <div className="stack">
            {shown.slice(0, 80).map((p) => (
              <Link key={p.id} to={`/outings/${p.id}`} className="h-row">
                <Art media={p.image} size={36} />
                <span style={{ minWidth: 0 }}><div className="t">{p.name} <OriginBadge origin={p.origin} inline /></div><div className="d">{p.area} • {p.venueType ?? ''}{near && (dist.get(p.id) !== undefined || isMobile(p, BRANCHES.filter((b) => b.placeId === p.id))) ? ` • ${distanceText(dist.get(p.id), isMobile(p, BRANCHES.filter((b) => b.placeId === p.id)))}` : ''}</div>
                  <div className="tags" style={{ marginTop: 4 }}><span className="tag">{PLACE_CATEGORIES.find((c) => c.id === p.categoryId)?.icon} {PLACE_CATEGORIES.find((c) => c.id === p.categoryId)?.name}</span>{priceLabel(p.id) && <span className="tag star">{priceLabel(p.id)}</span>}{PRICES[p.id]?.offer && <span className="tag ok">عرض</span>}</div></span>
                <FavButton kind="place" id={p.id} />
              </Link>
            ))}
            {list.length > 80 && <div className="small muted center">اختاري منطقة أو تصنيف عشان تشوفي الباقي</div>}
            {!list.length && <div className="empty">مفيش أماكن بالفلاتر دي</div>}
          </div>
        </>
      )}
      <Sheet open={pick} onClose={() => setPick(false)} title="إنتِ فين؟">
        <div className="stack">
          <button className="btn primary block lg" disabled={locating} onClick={locate}><LocateFixed size={18} /> {locating ? 'بنحدد مكانك…' : 'استخدمي مكاني الحالي'}</button>
          <div className="small muted center">أو اختاري منطقتك (بتتحفظ على الموبايل بس)</div>
          <select className="input select" aria-label="منطقتي" value={me?.kind === 'area' ? me.label : ''} onChange={(e) => { const p = areaPlace(e.target.value); if (p) applyMe(p); }}>
            <option value="">اختاري المنطقة</option>
            {GOVERNORATES.filter((g) => g !== 'جميع المحافظات').map((g) => (
              <optgroup key={g} label={g}>{[...new Set(AREAS.filter((a) => a.governorate === g && a.area !== MOBILE_AREA && AREA_CENTERS[a.area]).map((a) => a.area))].map((a) => <option key={a} value={a}>{a}</option>)}</optgroup>
            ))}
          </select>
          <p className="small muted">المسافة تقريبية على مستوى المنطقة — مش عنوان المكان بالظبط.</p>
          {me && <button className="btn ghost block" onClick={() => { saveMyPlace(null); setMe(null); setNear(false); setPick(false); }}>امسحي مكاني</button>}
        </div>
      </Sheet>
    </HeroScreen>
  );
}
