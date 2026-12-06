import { Link, useParams } from 'react-router-dom';
import { BookOpen, BookOpenCheck, Clock, Lightbulb, ListChecks, MessageCircle, Play, Sprout, Users } from 'lucide-react';
import { Empty, ReviewNote, Screen } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useActiveChild } from '../../core/children/children';
import { ageGroup, rangeText } from '../../core/children/age';
import { lessonById } from './registry';
import { Blocks } from './Blocks';

/** Mother-facing session: knowledge first, then the minute-by-minute plan and what to show. */
export function LessonPage() {
  const l = lessonById(useParams().id ?? '');
  const { child, age } = useActiveChild();
  if (!l) return <Screen title="الدرس" back><Empty icon={<BookOpen size={28} />} text="الدرس غير موجود" /></Screen>;
  const g = ageGroup(age);
  const total = l.mother?.sessionPlan.reduce((s, x) => s + x.min, 0) ?? l.minutes ?? 15;
  return (
    <Screen bg={IMG.islamic} title={l.title} sub={l.subtitle} back>
      <section className="card row">
        <span className="tile-icon lg">{l.icon}</span>
        <span className="grow"><p>{l.summary}</p><div className="tags" style={{ marginTop: 6 }}><span className="tag"><Clock size={11} /> {total} دقيقة</span><span className="tag"><Users size={11} /> {rangeText(l.ageMin, l.ageMax)}</span></div></span>
      </section>
      {l.mother && <section className="card"><div className="card-title"><Lightbulb size={20} color="var(--primary)" /> معلومة لكِ</div><ul className="ticks" style={{ marginTop: 8 }}>{l.mother.background.map((b) => <li key={b}>{b}</li>)}</ul>{l.mother.tips?.map((t) => <div key={t} className="notice review" style={{ marginTop: 10 }}>💡 {t}</div>)}</section>}
      {g && l.ageNotes[g] && <div className="notice info"><Users size={18} /> <span>لعمر {child?.name}: {l.ageNotes[g]}</span></div>}
      {l.mother && <section className="card"><div className="card-title"><ListChecks size={20} color="var(--primary)" /> خطة الجلسة</div><div className="stack" style={{ marginTop: 10, gap: 8 }}>{l.mother.sessionPlan.map((s, i) => <div key={i} className="row" style={{ alignItems: 'flex-start' }}><span className="tag rose" style={{ minWidth: 48, justifyContent: 'center' }}>{s.min} د</span><span className="grow"><b>{s.title}</b><div className="small muted">{s.text}</div></span></div>)}</div></section>}
      {l.blocks.length > 0 && <section className="card"><div className="card-title"><BookOpen size={20} color="var(--primary)" /> اللي هتعرضيه عليه</div><div style={{ marginTop: 10 }}><Blocks blocks={l.blocks} /></div></section>}
      {(l.discussion.length > 0 || l.practice.length > 0) && <section className="grid c2" style={{ alignItems: 'start' }}>
        {l.discussion.length > 0 && <div className="card"><div className="card-title"><MessageCircle size={18} color="var(--primary)" /> اسأليه</div><ul className="ticks" style={{ marginTop: 8 }}>{l.discussion.map((d) => <li key={d}>{d}</li>)}</ul></div>}
        {l.practice.length > 0 && <div className="card"><div className="card-title"><Sprout size={18} color="var(--primary)" /> طبّقوا</div><ul className="ticks" style={{ marginTop: 8 }}>{l.practice.map((d) => <li key={d}>{d}</li>)}</ul></div>}
      </section>}
      <section className="card"><div className="card-title"><BookOpenCheck size={18} color="var(--primary)" /> المصادر</div><ul className="ticks" style={{ marginTop: 8 }}>{l.sources.map((s) => <li key={s.label}>{s.verified ? '✅' : '⏳'} {s.label}</li>)}</ul></section>
      <ReviewNote />
      <Link className="btn primary block lg" to={`/lesson/${encodeURIComponent(l.id)}`}><Play size={18} /> اعرضيه على طفلك</Link>
    </Screen>
  );
}
