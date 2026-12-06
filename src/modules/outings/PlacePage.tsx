import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarPlus, Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { Art, Empty, FavButton, Screen } from '../../ui/kit';
import { AddToCalendar } from '../../ui/AddToCalendar';
import { AddPhotoButton } from '../../ui/photos';
import { useActiveChild } from '../../core/children/children';
import { PLACE_CATEGORIES, PRICES, branchesOf, placeById, priceLabel, priceWas } from './outingsData';

export function PlacePage() {
  const { id = '' } = useParams();
  const p = placeById(id);
  const { child } = useActiveChild();
  const [cal, setCal] = useState(false);
  if (!p) return <Screen title="المكان" back="/outings"><Empty icon="📍" text="المكان مش موجود" /></Screen>;
  const cat = PLACE_CATEGORIES.find((c) => c.id === p.categoryId);
  const branches = branchesOf(p.id);
  const maps = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
  return (
    <Screen title={p.name} sub={`${cat?.icon ?? ''} ${cat?.name ?? ''}`} back="/outings" actions={<FavButton kind="place" id={p.id} />}>
      <Art media={p.image} />
      {p.description && <section className="card"><p style={{ lineHeight: 1.9 }}>{p.description}</p></section>}
      <div className="facts">
        {p.venueType && <div className="fact"><small>المكان</small><b>{p.venueType}</b></div>}
        <div className="fact"><small>السعر يبدأ</small><b>{priceLabel(p.id)?.replace(/^من /, '') ?? 'اسألي المكان'}</b>{priceWas(p.id) && <small style={{ textDecoration: 'line-through' }}>{priceWas(p.id)}</small>}</div>
        <div className="fact"><small>الفروع</small><b>{Math.max(1, branches.length)}</b></div>
      </div>
      <section className="card flat list">
        {p.workingHours && <div className="list-row"><Clock size={20} /><span className="grow"><div className="t">المواعيد</div><div className="d">{p.workingHours}</div></span></div>}
        {p.phone && <a className="list-row" href={`tel:${p.phone.replace(/\s/g, '')}`}><Phone size={20} /><span className="grow"><div className="t">اتصلي</div><div className="d" dir="ltr" style={{ textAlign: 'end' }}>{p.phone}</div></span></a>}
        {p.socialUrl && <a className="list-row" href={p.socialUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={20} /><span className="grow"><div className="t">الصفحة الرسمية</div></span></a>}
      </section>
      <section className="card flat list">
        {(branches.length ? branches : [{ id: 'main', name: p.area, area: p.area, governorate: p.governorate, address: p.address, placeId: p.id }]).map((b) => (
          <a key={b.id} className="list-row" href={maps(`${p.nameEn ?? p.name} ${b.address ?? b.area}`)} target="_blank" rel="noopener noreferrer">
            <MapPin size={20} /><span className="grow"><div className="t">{b.area} — {b.governorate}</div>{b.address && <div className="d">{b.address}</div>}</span>
          </a>
        ))}
      </section>
      {PRICES[p.id]?.offer && <div className="notice ok small">🏷️ عليه عرض دلوقتي{PRICES[p.id]?.url && <> — <a className="link" href={PRICES[p.id]!.url} target="_blank" rel="noopener noreferrer">التفاصيل</a></>}</div>}
      <div className="notice info small">المواعيد والأسعار ممكن تتغير — اتأكدي قبل ما تروحي.</div>
      <div className="action-bar">
        <button className="btn primary" onClick={() => setCal(true)}><CalendarPlus size={18} /> خروجة في التقويم</button>
        {child && <AddPhotoButton childIds={[child.id]} kind="moment" refId={p.id} title={p.name} />}
      </div>
      <AddToCalendar open={cal} onClose={() => setCal(false)} group="outing" groupTitle="📍 خروجة" title={p.name} link={`/outings/${p.id}`} />
    </Screen>
  );
}
