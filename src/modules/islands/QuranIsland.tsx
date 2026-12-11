import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, ChevronLeft, Play, RefreshCw, Settings2, Sparkles } from 'lucide-react';
import { Empty, HeroScreen, ReviewNote, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { applyPlan, calendarEvents } from '../../core/calendar/calendar';
import { DAY_NAMES, formatArabicDate, localDate } from '../../core/ids';
import { TaskGroups } from '../calendar/TaskGroups';
import { groupEvents } from '../calendar/useDay';
import { AYAT_AL_KURSI, PLAYLIST, STATUS_META, SURAHS, surahProgress } from './quranData';
import {
  MOTHER_MODES, chunksFor, comfortableAyahs, doneChunks, planEvents, planId, portionFor, quranPlans, savePlan, sittings, stopPlan, suggestFor, surahStatus, type MotherMode,
} from './quranPlan';

const WHY = [
  ['⏱️', 'ربع ساعة بس في اليوم', 'وقت صغير ثابت أحسن من ساعة كل فين وفين'],
  ['🤍', 'ذكر ربنا كل يوم', 'يتعوّد إن القرآن جزء من يومه وبيته'],
  ['✨', 'حسنات ليكي وليه', 'وإنتِ بتعلّميه كلام ربنا وبتراجعي معاه'],
  ['💞', 'وقت ليكم إنتوا الاتنين', 'حضن وصوت ماما مع القرآن — ذكرى بتفضل'],
  ['🗣️', 'لسانه بيقوى', 'نطق أوضح وكلمات عربي أكتر'],
  ['🏆', 'ثقة في نفسه', 'لما يسمّع سورة كاملة لوحده'],
] as const;

export function QuranIsland() {
  const { child, age } = useActiveChild();
  const events = useCollection(calendarEvents);
  const plans = useCollection(quranPlans);
  useCollection(surahProgress);
  const [setup, setSetup] = useState(false);
  const plan = plans.find((p) => p.childId === child?.id && p.active);
  const done = child ? doneChunks(events, child.id) : new Set<string>();
  const chunks = plan ? chunksFor(plan.portion) : [];
  const status = (n: number) => surahStatus(n, child?.id, done, plan?.portion);
  const memorized = SURAHS.filter((s) => status(s.n) === 'memorized').length;
  const needReview = SURAHS.filter((s) => status(s.n) === 'review');
  const today = localDate();
  const mine = events.filter((e) => e.planId === (child ? planId(child.id) : ''));
  const todays = groupEvents(mine.filter((e) => e.date === today));
  const upcoming = mine.filter((e) => e.date > today && e.notes?.startsWith('chunk:')).sort((a, b) => a.date.localeCompare(b.date))[0];
  const missed = mine.filter((e) => e.date < today && e.status !== 'done' && e.notes?.startsWith('chunk:')).length;
  const lastDate = mine.filter((e) => e.notes?.startsWith('chunk:')).map((e) => e.date).sort().pop();
  // Consecutive sittings done, counting back from the latest one up to today (skips break nothing — it's gentle).
  const streak = (() => { let n = 0; for (const e of mine.filter((x) => x.date <= today && x.notes?.startsWith('chunk:') && x.status !== 'skipped').sort((a, b) => b.date.localeCompare(a.date))) { if (e.status === 'done') n++; else if (e.date < today) break; } return n; })();
  const reschedule = () => {
    if (!plan || !child) return;
    const { events: ev } = planEvents(plan, child.name, done, today, (age ?? 5) <= 4);
    const id = planId(child.id);
    // Old unfinished sittings in the past are dropped, the rest moves forward from today.
    calendarEvents.removeMany(events.filter((e) => e.planId === id && e.date < today && e.status === 'planned').map((e) => e.id));
    applyPlan(id, ev);
    toast('رتّبنا الجدول من النهارده ✓');
  };

  return (
    <HeroScreen title="جزيرة القرآن" sub="جزء عمّ… ربع ساعة كل يوم مع ماما" image={IMG.islamic} back="/islands"
      actions={<>{plan && <button className="glass-btn" aria-label="إعدادات الخطة" onClick={() => setSetup(true)}><Settings2 size={20} /></button>}<ChildSwitcher /></>}>
      {!child ? <Empty icon="👶" text="أضيفي طفلك الأول"><Link className="btn primary" to="/children">إضافة طفل</Link></Empty> : (
        <>
          {plan ? (
            <section className="program-card" style={{ background: 'linear-gradient(150deg,#3f8f6e,#2b6650)' }}>
              <span className="bgicon" style={{ fontSize: 120 }} aria-hidden>📗</span>
              <span className="small" style={{ opacity: .9 }}>خطة {child.name} • {plan.portion} {plan.portion === 1 ? 'آية' : 'آيات'} في القعدة</span>
              <span className="big">حفظ {memorized} من {SURAHS.length} سورة</span>
              <div className="progress"><i style={{ width: `${(done.size / Math.max(1, chunks.length)) * 100}%` }} /></div>
              <span className="small">خلّصتوا {done.size} من {chunks.length} قعدة{lastDate ? ` • الختمة ${formatArabicDate(lastDate, { day: 'numeric', month: 'long', year: 'numeric' })}` : ''}</span>
            </section>
          ) : (
            <>
              <section className="card stack">
                <div className="card-title">🌱 خطة حفظ جزء عمّ لـ{child.name}</div>
                <p className="small">إنتِ بتحددي هيختم إمتى، وبيحفظ إمتى، وتسمّعيله إمتى — وإحنا نقسّم السور على أيامك وننزّلها في التقويم.</p>
                <button className="btn primary block lg" onClick={() => setSetup(true)}><Sparkles size={20} /> اعملي الخطة</button>
              </section>
            </>
          )}

          {plan && (
            <section>
              <div className="section-head"><h3>النهارده</h3>{streak > 1 && <span className="tag ok">🔥 {streak.toLocaleString('ar-EG-u-nu-latn')} قعدات مع بعض</span>}</div>
              {todays.length ? <TaskGroups groups={todays} appts={[]} /> : <div className="card small muted">مفيش حفظ النهارده 🌿{upcoming ? ` — القعدة الجاية ${formatArabicDate(upcoming.date)}` : ''}</div>}
              {missed > 0 && <div className="notice info" style={{ marginTop: 8 }}><CalendarClock size={16} /><span className="grow">فاتكم {missed.toLocaleString('ar-EG-u-nu-latn')} قعدة — عادي خالص.</span><button className="btn soft sm" onClick={reschedule}><RefreshCw size={14} /> كمّلي من النهارده</button></div>}
            </section>
          )}

          {needReview.length > 0 && (
            <section className="card" style={{ borderColor: '#e0a23a' }}>
              <div className="card-title">🔁 محتاج يراجعها</div>
              <div className="chips" style={{ marginTop: 8 }}>{needReview.map((s) => <Link key={s.n} className="chip-btn" to={`/islands/quran/${s.n}`}>{s.name}</Link>)}</div>
              <p className="small muted" style={{ marginTop: 6 }}>ابدئي بيها في يوم المراجعة قبل أي حاجة.</p>
            </section>
          )}

          <section className="card">
            <div className="card-title">ليه ربع ساعة كل يوم؟</div>
            <div className="grid c2" style={{ marginTop: 10, gap: 8 }}>
              {WHY.map(([i, t, d]) => <div key={t} className="fact" style={{ textAlign: 'start' }}><b>{i} {t}</b><small style={{ fontWeight: 500, marginTop: 2 }}>{d}</small></div>)}
            </div>
          </section>

          <section>
            <div className="section-head"><h3>رحلة جزء عمّ</h3><span className="small muted">من الأقصر للأطول</span></div>
            <div className="card flat list">
              {SURAHS.map((s) => { const st = status(s.n); const parts = chunks.filter((c) => c.surah.n === s.n); const dn = parts.filter((c) => done.has(c.key)).length; return (
                <Link key={s.n} to={`/islands/quran/${s.n}`} className="list-row">
                  <span className="tile-icon" style={st === 'memorized' ? { background: 'var(--ok-soft)' } : st === 'review' ? { background: 'var(--star-soft)' } : undefined}>{STATUS_META[st].icon}</span>
                  <span className="grow"><div className="t">سورة {s.name}</div><div className="d">{s.ayahs} آيات • {STATUS_META[st].label}{plan && parts.length > 1 && st !== 'memorized' ? ` • ${dn}/${parts.length} قعدات` : ''}</div></span>
                  <ChevronLeft size={18} />
                </Link>
              ); })}
            </div>
          </section>

          <Link to="/islands/quran/kursi" className="card row"><span className="tile-icon">🌟</span><span className="grow"><b>هدية: {AYAT_AL_KURSI.title}</b><div className="small muted">برّه الخطة — احفظوها وقت ما تحبوا</div></span><Play size={18} /></Link>
          <ReviewNote text={`فيديوهات الحفظ من «${PLAYLIST.channel}». النصوص والفضائل بانتظار المراجعة الشرعية.`} />
        </>
      )}
      {child && <PlanSheet open={setup} onClose={() => setSetup(false)} childId={child.id} childName={child.name} age={age} existing={plan} done={done} />}
    </HeroScreen>
  );
}

function PlanSheet({ open, onClose, childId, childName, age, existing, done }: { open: boolean; onClose: () => void; childId: string; childName: string; age?: number; existing?: ReturnType<typeof quranPlans.get>; done: Set<string> }) {
  const sug = suggestFor(age);
  const [months, setMonths] = useState(existing?.months ?? sug.months);
  const [days, setDays] = useState<number[]>(existing?.days ?? [6, 0, 1, 2, 3]);
  const [time, setTime] = useState(existing?.time ?? '17:00');
  const [reviewDay, setReviewDay] = useState(existing?.reviewDay ?? 5);
  const [reps, setReps] = useState(existing?.reps ?? sug.reps);
  const [mother, setMother] = useState<MotherMode>(existing?.mother ?? 'with');
  const start = existing?.startDate ?? localDate();
  const memDays = days.filter((d) => d !== reviewDay);
  const { n } = sittings(start, months, memDays, reviewDay);
  const portion = portionFor(n);
  const heavy = portion > comfortableAyahs(age);
  const save = () => {
    if (!memDays.length) return toast('اختاري يوم حفظ واحد على الأقل');
    const { end } = savePlan({ childId, startDate: start, months, days: memDays, time, reviewDay, reps, mother, portion }, childName, done, sug.listen);
    toast(`الخطة نزلت في التقويم ✓${end ? ` — الختمة ${formatArabicDate(end, { day: 'numeric', month: 'long' })}` : ''}`);
    onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title={`خطة ${childName}`}>
      <div className="stack">
        <div className="field">يختم جزء عمّ في
          <div className="chips">{[3, 6, 9, 12].map((m) => <button key={m} className="chip-btn" aria-pressed={months === m} onClick={() => setMonths(m)}>{m === 12 ? 'سنة' : `${m} شهور`}{m === sug.months ? ' • مقترح' : ''}</button>)}</div>
        </div>
        <div className="field">بيحفظ أيام
          <div className="chips">{DAY_NAMES.map((d, i) => <button key={d} className="chip-btn" disabled={i === reviewDay} aria-pressed={memDays.includes(i)} onClick={() => setDays(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])}>{d}</button>)}</div>
        </div>
        <div className="grid c2">
          <label className="field">الساعة<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
          <label className="field">يوم المراجعة والتسميع<select className="input select" value={reviewDay} onChange={(e) => setReviewDay(Number(e.target.value))}>{DAY_NAMES.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></label>
        </div>
        <div className="field">يكرر كل آية
          <div className="stepper"><button aria-label="أقل" onClick={() => setReps(Math.max(1, reps - 1))}>−</button><b>{reps} مرات</b><button aria-label="أكتر" onClick={() => setReps(Math.min(20, reps + 1))}>+</button></div>
        </div>
        <div className="field">وإنتِ؟
          <div className="chips">{(Object.keys(MOTHER_MODES) as MotherMode[]).map((m) => <button key={m} className="chip-btn" aria-pressed={mother === m} onClick={() => setMother(m)}>{MOTHER_MODES[m].label}</button>)}</div>
          <span className="small muted">{MOTHER_MODES[mother].hint}</span>
        </div>
        <div className={`notice ${heavy ? 'review' : 'ok'}`}>
          <span>📖 <b>{portion} {portion === 1 ? 'آية' : 'آيات'}</b> جديدة في كل قعدة — حوالي ربع ساعة.{heavy ? ' الكمية دي كبيرة شوية على سنه — جربي مدة أطول.' : ''}{sug.listen ? ' في السن ده بنسمع ونردد أكتر من الحفظ.' : ''}</span>
        </div>
        <button className="btn primary block lg" onClick={save}>{existing ? 'حدّثي الخطة' : 'نبدأ — نزّليها في التقويم'}</button>
        {existing && <button className="btn ghost block" onClick={() => { if (confirm('نوقف الخطة ونشيلها من التقويم؟ اللي حفظه هيفضل محفوظ.')) { stopPlan(childId); onClose(); } }}>وقّفي الخطة</button>}
      </div>
    </Sheet>
  );
}
