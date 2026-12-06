import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, MessageCircleHeart, Moon, Plus, RefreshCw, Search as SearchIcon, Sun } from 'lucide-react';
import { useMode } from '../../ui/theme';
import { IMG } from '../../ui/assets';
import { Art } from '../../ui/kit';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild, useChildren } from '../../core/children/children';
import { ageText } from '../../core/children/age';
import { GOALS } from '../../core/children/goals';
import { formatArabicDate, localDate } from '../../core/ids';
import { enrollment, weekNumberOn } from '../program/programStore';
import { TOTAL_WEEKS, weekByN } from '../program/programData';
import { useDay } from '../calendar/useDay';
import { TaskGroups } from '../calendar/TaskGroups';
import { activityLog, rankActivities, storyTonight } from '../discover/recommend';
import { ACTIVITIES } from '../activities/activitiesData';
import { ChildSetup } from '../child/ChildSetup';

const SHORTCUTS = [
  { to: '/situations', icon: '🧭', title: 'أتعامل إزاي مع طفلي؟', tone: 'rose' },
  { to: '/activities', icon: '🎨', title: 'نشاط نعمله سوا', tone: 'pink' },
  { to: '/stories', icon: '🌙', title: 'قصة نحكيها', tone: 'plum' },
  { to: '/outings', icon: '📍', title: 'نخرج فين؟', tone: 'brown' },
];
const MORE = [
  { to: '/program', icon: '📖', title: 'سنة مع طفلي' }, { to: '/islands', icon: '🏝️', title: 'الجزر' }, { to: '/traditions', icon: '🏡', title: 'عادات عيلتنا' },
  { to: '/rewards', icon: '⭐', title: 'لوحة المكافآت' }, { to: '/videos', icon: '🎬', title: 'الفيديوهات' }, { to: '/child', icon: '📒', title: 'ملف طفلي' },
];
const REASON: Record<string, string> = { goal: '🎯 على هدفكم', time: '⏱️ في وقتكم', interest: '💗 بيحبه', new: '✨ جديد عليه' };

export function Home() {
  const [mode, toggle] = useMode();
  const nav = useNavigate();
  const { child, age } = useActiveChild();
  const kids = useChildren();
  const today = localDate();
  const e = useCollection(enrollment).find((x) => x.id === 'program' && x.active);
  const raw = e ? weekNumberOn(e) : 0;
  const n = e ? Math.max(1, raw) : 0;
  const week = n ? weekByN(n) : undefined;
  const log = useCollection(activityLog);
  const [shift, setShift] = useState(0);
  const [setup, setSetup] = useState(false);
  const ranked = useMemo(() => rankActivities(child, log, today), [child, log, today]);
  const pick = ranked[shift % Math.max(1, Math.min(8, ranked.length))];
  const evening = new Date().getHours() >= 17;
  const story = storyTonight(child, week?.phase === 'values' ? week.title : undefined, today);
  const last = log.filter((l) => l.childId === child?.id).sort((a, b) => b.date.localeCompare(a.date))[0];
  const lastAct = last && ACTIVITIES.find((a) => a.id === last.activityId);
  const { groups, appts } = useDay(today, child?.id);
  const open = groups.flatMap((g) => g.items).filter((i) => i.status === 'planned').length;

  return (
    <div>
      <div className="bg-photo" style={{ backgroundImage: `url(${IMG.islamic})` }} aria-hidden />
      <main className="wrap stack-lg" style={{ paddingBottom: 16 }}>
        <header className="home-head">
          <img src={IMG.mark} alt="Elite Moms" width={36} height={36} style={{ borderRadius: 12 }} />
          <span className="grow small muted" style={{ fontWeight: 700 }}>{formatArabicDate(today)}</span>
          <button className="icon-btn" aria-label="الوضع الليلي" onClick={toggle}>{mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
        </header>

        {child ? (
          <section className="row" style={{ gap: 12 }}>
            <Link to="/child" className="avatar" aria-label={`ملف ${child.name}`}>{child.avatar}</Link>
            <span className="grow" style={{ minWidth: 0 }}><h1 style={{ fontSize: 24, fontWeight: 800, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>أنا و{child.name}</h1><Link to="/child" className="small muted">{ageText(age)} • ملفه</Link></span>
          </section>
        ) : (
          <section className="card stack">
            <h1 style={{ fontSize: 24, fontWeight: 800 }}>أنا وطفلي 🌸</h1>
            <p className="small">ضيفي طفلك عشان نقترح عليكي كل يوم حاجة على مقاسه.</p>
            <Link className="btn primary block lg" to="/children"><Plus size={18} /> أضيفي طفلك</Link>
          </section>
        )}

        {child && kids.length > 1 && <div style={{ marginTop: -8 }}><ChildSwitcher /></div>}
        <button className="search" style={{ width: '100%', textAlign: 'start' }} onClick={() => nav('/search')}>
          <SearchIcon size={20} /><span className="muted" style={{ flex: 1 }}>بتدوري على إيه لطفلك؟</span>
        </button>

        {child && (
          <section className="card stack" style={{ gap: 10 }}>
            <div className="row"><b className="grow">رحلة {child.name}</b>{!child.goals?.length && <button className="btn soft sm" onClick={() => setSetup(true)}>اختاري أهدافكم</button>}</div>
            {child.goals?.length ? <div className="tags">{child.goals.map((g) => <span key={g} className="tag rose">{GOALS[g].icon} {GOALS[g].label}</span>)}<button className="tag" onClick={() => setSetup(true)}>تعديل</button></div>
              : <p className="small muted">اختاري من 1 لـ3 حاجات عايزة تركزي عليها — والاقتراحات هتمشي عليها.</p>}
            {lastAct && <div className="small">✓ آخر حاجة عملتوها: <Link className="link" to={`/activities/${lastAct.id}`}>{lastAct.title}</Link></div>}
            <Link to={week ? `/program/week/${n}` : '/program'} className="row small" style={{ background: 'var(--surface-2)', borderRadius: 14, padding: '10px 12px' }}>
              <span>📖</span><span className="grow">{week ? <>{raw === 0 ? `بيبدأ ${formatArabicDate(e!.startDate)}` : `الأسبوع ${n} من ${TOTAL_WEEKS}`}: <b>{week.title}</b></> : <>سنة مع طفلي — <b>قيمة كل أسبوع</b></>}</span><ChevronLeft size={16} />
            </Link>
          </section>
        )}

        {pick && (
          <section>
            <div className="section-head"><h3>اقتراحنا ليكم النهارده</h3><button className="btn ghost sm" onClick={() => setShift((s) => s + 1)}><RefreshCw size={14} /> غيّري</button></div>
            <article className="media-card">
              <Link to={`/activities/${pick.activity.id}`}><Art media={pick.activity.image} /></Link>
              <div className="body">
                <div className="t">{pick.activity.title}</div>
                <div className="tags">{pick.activity.durationText && <span className="tag">⏱️ {pick.activity.durationText}</span>}{pick.reasons.slice(0, 3).map((r) => <span key={r} className="tag ok">{REASON[r]}</span>)}</div>
                {pick.activity.skills[0] && <div className="small muted">{pick.activity.skills.slice(0, 2).join(' • ')}</div>}
                <Link className="btn primary block" style={{ marginTop: 6 }} to={`/activities/${pick.activity.id}`}>ابدئي النشاط</Link>
              </div>
            </article>
          </section>
        )}

        {evening && story && (
          <Link to={`/stories/${story.id}`} className="h-row">
            <Art media={story.cover} size={36} />
            <span style={{ minWidth: 0 }}><div className="small muted">🌙 قصة الليلة</div><div className="t">{story.title}</div><div className="d">{story.summary}</div></span>
            <ChevronLeft size={18} />
          </Link>
        )}

        <section>
          <div className="section-head"><h3>النهارده</h3><Link to="/calendar" className="link small">{open > 3 ? `كل المهام (${open})` : 'التقويم'}</Link></div>
          {groups.length || appts.length ? <TaskGroups groups={groups} appts={appts.slice(0, 2)} limit={3} /> : <div className="card small muted">مفيش مواعيد النهارده — الاقتراح فوق كفاية 💗</div>}
        </section>

        <section className="feat-grid">
          {SHORTCUTS.map((s) => (
            <Link key={s.to} to={s.to} className={`feat ${s.tone}`} style={{ minHeight: 112 }}>
              <span className="fi" style={{ fontSize: 22 }}>{s.icon}</span><h3 style={{ fontSize: 16 }}>{s.title}</h3>
            </Link>
          ))}
        </section>

        <Link to="/assistant" className="card row" style={{ borderColor: 'var(--primary-light)' }}>
          <MessageCircleHeart size={24} color="var(--primary)" /><span className="grow"><b>اسألي مساعد التربية</b><div className="small muted">احكي الموقف — ويرد عليكي بخطوات ومحتوى من التطبيق</div></span><span className="tag star">تجريبي</span>
        </Link>

        <section>
          <div className="group-label">كل حاجة في القسم</div>
          <div className="grid c2 md3" style={{ gap: 8 }}>
            {MORE.map((m) => <Link key={m.to} to={m.to} className="tile"><span className="ti">{m.icon}</span>{m.title}</Link>)}
          </div>
        </section>
      </main>
      <ChildSetup child={child} open={setup} onClose={() => setSetup(false)} />
    </div>
  );
}
