import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, CalendarPlus, Check } from 'lucide-react';
import { asset } from '../../ui/assets';
import { AddToCalendar } from '../../ui/AddToCalendar';
import { Empty, Screen } from '../../ui/kit';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { ADHKAR } from '../islands/adhkarData';
import { calendarEvents, setStatus } from '../../core/calendar/calendar';
import { LESSONS, UNITS, islamicDone, lessonOf, toggleDone, type ILesson } from './data';

const SECTIONS: { key: keyof ILesson; label: string }[] = [
  { key: 'intro', label: 'تمهيد' }, { key: 'goal', label: 'هدف الدرس' }, { key: 'explain', label: 'الشرح' },
  { key: 'activity', label: 'النشاط' }, { key: 'app', label: 'في التطبيق' }, { key: 'story', label: 'القصة' },
  { key: 'summary', label: 'الخلاصة' }, { key: 'next', label: 'الدرس التالي' },
];

/** The picture stays pinned on top while the text scrolls under it, so mother links image ↔ words. */
export function IslamicLesson() {
  const l = lessonOf(useParams().id ?? '');
  const nav = useNavigate();
  const { child } = useActiveChild();
  const done = useCollection(islamicDone).some((d) => d.childId === child?.id && d.lessonId === l?.id);
  const [cal, setCal] = useState(false);
  const finish = () => {
    if (!child || !l) return;
    const on = !done;
    toggleDone(child.id, l.id, on);
    // keep the calendar in step: an entry is done once every child it was set for finished the lesson
    const doneNow = new Set(islamicDone.all().filter((d) => d.lessonId === l.id).map((d) => d.childId));
    for (const e of calendarEvents.all().filter((x) => x.link === `/islamic/${l.id}` && x.status !== 'skipped')) {
      const who = e.childIds.length ? e.childIds : [child.id];
      if (who.includes(child.id)) setStatus(e.id, who.every((c) => doneNow.has(c)) ? 'done' : 'planned');
    }
  };
  if (!l) return <Screen title="الدرس" back="/islamic"><Empty icon="🕌" text="الدرس غير موجود" /></Screen>;
  const unit = UNITS.find((u) => u.n === l.unit);
  const i = LESSONS.indexOf(l); const nextL = LESSONS[i + 1];
  return (
    <div className="ilesson">
      <div className="ilesson-top">
        <img src={asset(l.image)} alt={l.title} />
        <button className="glass-btn" aria-label="رجوع" onClick={() => nav('/islamic')}><ArrowRight size={20} /></button>
      </div>
      <main className="wrap stack-lg" style={{ paddingTop: 14, paddingBottom: 28 }}>
        <header><div className="small muted">الوحدة {l.unit}: {unit?.title}</div><h1 style={{ fontSize: 24, fontWeight: 800 }}>{l.title}</h1></header>
        {SECTIONS.map(({ key, label }) => {
          const v = l[key] as string[] | undefined;
          if (!v?.length) return null;
          return <section key={key} className="card"><div className="card-title">{label}</div><div className="stack" style={{ gap: 8, marginTop: 8 }}>{v.map((p, k) => <p key={k} style={{ lineHeight: 1.95 }}>{p}</p>)}</div></section>;
        })}
        {(l.island?.length || l.stories?.length || l.adhkar?.length) ? (
          <section className="card"><div className="card-title">كمّلي مع طفلك</div><div className="stack" style={{ gap: 8, marginTop: 10 }}>
            {l.island?.map((t) => <Link key={t} className="btn secondary block" to={`/lesson/${encodeURIComponent(`ak-${t}`)}`}>🏝️ درس «{t}» في جزيرة الأخلاق</Link>)}
            {l.stories?.map((s) => <Link key={s.id} className="btn secondary block" to={`/stories/${s.id}`}>🌙 قصة «{s.title}»</Link>)}
            {l.adhkar?.map((id) => { const d = ADHKAR.find((x) => x.id === id); return d ? <Link key={id} className="btn secondary block" to={`/islands/adhkar?d=${id}`}>🤲 {d.when}</Link> : null; })}
          </div></section>
        ) : null}
        {l.review && <div className="notice review small">للأم — قبل الاعتماد: {l.review}</div>}
        <div className="grid c2">
          <button className="btn secondary block" onClick={() => setCal(true)}><CalendarPlus size={18} /> حدّدي ميعاد</button>
          {child
            ? <button className={`btn block ${done ? 'soft' : 'primary'}`} onClick={finish}><Check size={18} /> {done ? 'تم ✓' : 'خلّصنا الدرس'}</button>
            : <Link className="btn primary block" to="/children"><Check size={18} /> أضيفي طفلك الأول</Link>}
        </div>
        {nextL && <Link className="btn ghost block" to={`/islamic/${nextL.id}`}>الدرس التالي: {nextL.title}</Link>}
      </main>
      <AddToCalendar open={cal} onClose={() => setCal(false)} group="islamic" groupTitle="🕌 التربية الإسلامية" title={l.title} link={`/islamic/${l.id}`} heading="ميعاد الجلسة" />
    </div>
  );
}
