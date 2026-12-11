import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Heart, MessageCircleQuestion, ShieldAlert, Sun, type LucideIcon } from 'lucide-react';
import { Empty, FavButton, Screen, Search, matches } from '../../ui/kit';
import { useFavorites } from '../../core/favorites';
import { SITUATIONS, SITUATION_GROUPS, situationById, type Situation } from './situationsData';

export function SituationsHome() {
  const [q, setQ] = useState('');
  const favs = useFavorites('situation');
  const list = SITUATIONS.filter((s) => matches(q, s.title, s.why));
  const groups = Object.keys(SITUATION_GROUPS) as Situation['group'][];
  return (
    <Screen title="عندي موقف صعب" sub="خدي نفس… ودوري على الموقف" back="/">
      <Search value={q} onChange={setQ} placeholder="مثلاً: بيضرب، مش بينام، بيكذب" />
      {favs.size > 0 && !q && <section><h3 className="group-title">اللي حفظتيها</h3><Rows list={SITUATIONS.filter((s) => favs.has(s.id))} /></section>}
      {groups.map((g) => { const l = list.filter((s) => s.group === g); return l.length ? <section key={g}><h3 className="group-title">{SITUATION_GROUPS[g]}</h3><Rows list={l} /></section> : null; })}
      {!list.length && <Empty icon="🔍" text="مش لاقية الموقف؟ جربي كلمة تانية" />}
      <div className="notice review small">النصايح عامة وتحت مراجعة أخصائية نفسية للأطفال — مش بديل عن الاستشارة.</div>
    </Screen>
  );
}
const GROUP_ICON: Record<Situation['group'], LucideIcon> = { feelings: Heart, behavior: ShieldAlert, daily: Sun, questions: MessageCircleQuestion };
function Rows({ list }: { list: Situation[] }) {
  return <div className="card flat list">{list.map((s) => <Link key={s.id} to={`/situations/${s.id}`} className="list-row"><span className="tile-icon">{(() => { const I = GROUP_ICON[s.group]; return <I size={20} strokeWidth={1.9} />; })()}</span><span className="grow"><div className="t">{s.title}</div></span></Link>)}</div>;
}

export function SituationPage() {
  const { id = '' } = useParams();
  const s = situationById(id);
  if (!s) return <Screen title="الموقف" back="/situations"><Empty icon="🤔" text="مش موجود" /></Screen>;
  return (
    <Screen title={s.title} back="/situations" actions={<FavButton kind="situation" id={s.id} />}>
      <section className="card"><div className="card-title">🧠 ليه بيحصل في السن ده؟</div><p style={{ marginTop: 6, lineHeight: 1.9 }}>{s.why}</p></section>
      <section className="card" style={{ borderColor: 'var(--primary)' }}><div className="card-title">⚡ دلوقتي حالًا</div><ol className="numbered" style={{ marginTop: 10 }}>{s.now.map((x) => <li key={x}>{x}</li>)}</ol></section>
      <section className="card tint"><div className="card-title">💬 قوليله</div><p style={{ marginTop: 6, fontSize: 18, fontWeight: 700, lineHeight: 1.8 }}>«{s.say}»</p></section>
      <section className="card"><div className="card-title">🚫 بلاش</div><ul className="ticks" style={{ marginTop: 8 }}>{s.avoid.map((x) => <li key={x}>{x}</li>)}</ul></section>
      <section className="card"><div className="card-title">🌱 على المدى الطويل</div><ul className="ticks" style={{ marginTop: 8 }}>{s.longTerm.map((x) => <li key={x}>{x}</li>)}</ul></section>
      {s.consult !== '—' && <div className="notice info">🩺 <span><b>إمتى نستشير مختص؟</b> {s.consult}</span></div>}
      {s.links && <div className="chips">{s.links.map((l) => <Link key={l.to + l.label} to={l.to} className="chip-btn">{l.label}</Link>)}</div>}
    </Screen>
  );
}
