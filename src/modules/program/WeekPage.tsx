import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Check, ChevronLeft, ChevronRight, Lightbulb, ListChecks, MessageCircle, Play, Trophy, Users, Sparkles } from 'lucide-react';
import { Empty, ReviewNote, Screen, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { calendarEvents, setStatus } from '../../core/calendar/calendar';
import { useActiveChild } from '../../core/children/children';
import { ageGroup } from '../../core/children/age';
import { formatArabicDate } from '../../core/ids';
import { lessonById } from '../islam/registry';
import { storiesForValue } from '../stories/storiesData';
import { createAgreement } from '../rewards/rewardsData';
import { TOTAL_WEEKS, weekByN } from './programData';
import { markWeek, weekProgress } from './programStore';

/** One week of the program: what to know, what to do, and this week's ✓ list. */
export function WeekPage() {
  const n = Number(useParams().n);
  const w = weekByN(n);
  const { child, age } = useActiveChild();
  const prog = useCollection(weekProgress).find((x) => x.n === n);
  const events = useCollection(calendarEvents).filter((e) => e.planId === 'program' && e.groupTitle.startsWith(`الأسبوع ${n}:`)).sort((a, b) => (a.date + (a.time ?? '')).localeCompare(b.date + (b.time ?? '')));
  const [doneOpen, setDoneOpen] = useState(false);
  const [note, setNote] = useState('');
  const lesson = w ? lessonById(w.lessonId) : undefined;
  const stories = useMemo(() => (w?.valueKey ? storiesForValue(w.valueKey) : []), [w]);
  if (!w || !lesson) return <Screen title="الأسبوع" back="/program"><Empty icon={<BookOpen size={28} />} text="الأسبوع غير موجود" /></Screen>;
  const g = ageGroup(age);
  const isValue = w.phase === 'values';
  const ev = lesson.evidence;

  return (
    <Screen bg={IMG.islamic} title={`الأسبوع ${n}: ${w.title}`} sub={isValue ? `قيمة الأسبوع • ${w.place}` : 'أعرف ربي وديني'} back="/program"
      actions={<div className="row" style={{ gap: 4 }}>
        {n > 1 && <Link className="icon-btn sm" aria-label="الأسبوع السابق" to={`/program/week/${n - 1}`}><ChevronRight size={18} /></Link>}
        {n < TOTAL_WEEKS && <Link className="icon-btn sm" aria-label="الأسبوع التالي" to={`/program/week/${n + 1}`}><ChevronLeft size={18} /></Link>}
      </div>}>
      <section className="program-card">
        <span className="small" style={{ opacity: .9 }}>{isValue ? 'قيمة الأسبوع' : 'موضوع الأسبوع'}</span>
        <span className="big">{w.icon} {w.title}</span>
        <span>{lesson.summary}</span>
        {prog?.done && <span className="tag ok" style={{ width: 'fit-content' }}><Check size={12} /> خلّصتوا الأسبوع ده</span>}
      </section>

      {events.length > 0 && (
        <section className="task-group" style={{ ['--g' as string]: '#5b8a78' }}>
          <header><ListChecks size={18} /> خطة الأسبوع في التقويم</header>
          {events.map((e) => (
            <div key={e.id} className={`task-row ${e.status}`}>
              <button className="ck" aria-label={e.status === 'done' ? 'إلغاء' : 'تم'} onClick={() => setStatus(e.id, e.status === 'done' ? 'planned' : 'done')}>{e.status === 'done' && <Check size={16} />}</button>
              <Link to={e.link ?? '#'} className="grow"><div className="tt">{e.title}</div><div className="small muted">{formatArabicDate(e.date)}{e.time ? ` • ${e.time}` : ''}</div></Link>
            </div>
          ))}
        </section>
      )}
      {!events.length && <div className="notice info"><Sparkles size={18} /> <span>فعّلي البرنامج من صفحة «سنة مع طفلي» عشان الأسبوع ده ينزل في التقويم بمهامه.</span></div>}

      <section className="card">
        <div className="card-title"><Lightbulb size={20} color="var(--primary)" /> معلومة لكِ قبل الجلسة</div>
        <ul className="ticks" style={{ marginTop: 8 }}>
          {isValue ? (
            <>
              <li>{AKHLAQ_LINE(w.title)} {ev?.explain}</li>
              <li>الدليل: {ev?.kind === 'quran' ? ev.ref : 'من السنة النبوية'} {ev?.text ? '' : '— النص يُعرض بعد المراجعة الشرعية.'}</li>
              <li>هدف الأسبوع: «{lesson.commitment}»</li>
              <li>ركّزي على القيمة دي بس طول الأسبوع، وامدحيها كل ما تشوفيها: «شايفة إنك عملت …، ده {w.title}!»</li>
            </>
          ) : (lesson.mother?.background ?? []).map((b) => <li key={b}>{b}</li>)}
        </ul>
        {lesson.mother?.tips?.map((t) => <div key={t} className="notice review" style={{ marginTop: 10 }}>💡 {t}</div>)}
      </section>

      {g && lesson.ageNotes[g] && <div className="notice info"><Users size={18} /> <span>لعمر {child?.name}: {lesson.ageNotes[g]}</span></div>}

      <section className="card">
        <div className="card-title"><BookOpen size={20} color="var(--primary)" /> جلسة الافتتاح (10–15 دقيقة)</div>
        <div className="stack" style={{ marginTop: 10, gap: 8 }}>
          {(isValue
            ? [
                { min: 3, title: 'الموقف', text: `احكي له: «${lesson.scenario?.text}» واسأليه: «${lesson.scenario?.question}»` },
                { min: 3, title: 'الدليل', text: ev?.explain ?? '' },
                { min: 3, title: 'الفيديو', text: 'اتفرجوا على فيديو الجزيرة مع بعض وجاوبوا السؤال.' },
                { min: 3, title: 'الاتفاق', text: `اتفقوا على: «${w.agreement}» وحطّوه في لوحة المكافآت.` },
              ]
            : lesson.mother?.sessionPlan ?? []
          ).map((s, i) => (
            <div key={i} className="row" style={{ alignItems: 'flex-start' }}>
              <span className="tag rose" style={{ minWidth: 48, justifyContent: 'center' }}>{s.min} د</span>
              <span className="grow"><b>{s.title}</b><div className="small muted" style={{ lineHeight: 1.7 }}>{s.text}</div></span>
            </div>
          ))}
        </div>
        <div className="grid c2" style={{ marginTop: 12 }}>
          <Link className="btn primary" to={`/lesson/${encodeURIComponent(lesson.id)}`}><Play size={18} /> {isValue ? 'فيديو الجزيرة' : 'اعرضيه عليه'}</Link>
          {!isValue && <Link className="btn secondary" to={`/islam/lesson/${lesson.id}`}><BookOpen size={18} /> الدرس كامل</Link>}
          {isValue && <button className="btn secondary" onClick={() => { if (!child) return toast('أضيفي طفل أولًا'); createAgreement({ childId: child.id, title: w.agreement ?? w.title, steps: [lesson.commitment ?? ''], reward: 'نشاط مع ماما', rewardIcon: '🎨', target: 7, period: 'weekly' }); toast('اتضاف الاتفاق في لوحة المكافآت ⭐'); }}><Trophy size={18} /> اتفاق الأسبوع</button>}
        </div>
        {w.extraLessonIds && <div className="tags" style={{ marginTop: 10 }}>{w.extraLessonIds.map((id) => { const x = lessonById(id); return x ? <Link key={id} className="tag rose" to={`/islam/lesson/${id}`}>{x.icon} {x.title}</Link> : null; })}{w.islandLink && <Link className="tag rose" to={w.islandLink}>🏝️ الجزيرة</Link>}</div>}
      </section>

      {isValue && (
        <section>
          <div className="section-head"><h3>🌙 قصص الأسبوع</h3><Link className="link" to="/stories">كل القصص</Link></div>
          {stories.length ? <div className="stack">{stories.map((s) => <Link key={s.id} to={`/stories/read/${s.id}`} className="h-row"><span className="tile-icon lg">{s.cover.art.emoji}</span><span><div className="t">{s.title}</div><div className="d">{s.lesson}</div></span><ChevronLeft size={18} className="chev" /></Link>)}</div> : <div className="card small muted">قصص «{w.title}» هتظهر هنا لما الـ 60 قصة يتضافوا. اختاري أي قصة الليلة واربطيها بالقيمة.</div>}
        </section>
      )}

      <section className="card">
        <div className="card-title"><MessageCircle size={20} color="var(--primary)" /> قعدة العيلة آخر الأسبوع</div>
        <p style={{ marginTop: 6, fontWeight: 700 }}>{w.familyQuestion}</p>
        {lesson.discussion.length > 0 && <ul className="ticks" style={{ marginTop: 8 }}>{lesson.discussion.map((d) => <li key={d}>{d}</li>)}</ul>}
      </section>

      <ReviewNote />
      <button className="btn primary block lg" onClick={() => setDoneOpen(true)}><Check size={20} /> {prog?.done ? 'تعديل ملاحظة الأسبوع' : 'خلّصنا الأسبوع'}</button>
      <Sheet open={doneOpen} onClose={() => setDoneOpen(false)} title="خلّصتوا الأسبوع 🌸">
        <div className="stack">
          <p>إيه اللي لاحظتيه؟ (اختياري)</p>
          <textarea className="input" maxLength={600} value={note} onChange={(e) => setNote(e.target.value)} placeholder="فهم القيمة؟ طبّقها؟ محتاج تكرار؟" />
          <button className="btn primary block lg" onClick={() => { markWeek(n, true, note.trim() || prog?.notes); setDoneOpen(false); toast('برافو عليكم! 🌟'); }}>حفظ</button>
        </div>
      </Sheet>
    </Screen>
  );
}
const AKHLAQ_LINE = (t: string) => `قيمة الأسبوع: ${t}.`;
