import { Link } from 'react-router-dom';
import { ChevronLeft, LifeBuoy, Moon, Plus, Sun } from 'lucide-react';
import { useMode } from '../../ui/theme';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { setActiveChild, useChildren } from '../../core/children/children';
import { formatArabicDate, localDate } from '../../core/ids';
import { enrollment, weekNumberOn, weekProgress } from '../program/programStore';
import { TOTAL_WEEKS, weekByN } from '../program/programData';
import { useDay } from '../calendar/useDay';
import { TaskGroups } from '../calendar/TaskGroups';
import { SITUATIONS } from '../situations/situationsData';

interface Feat { to: string; icon: string; title: string; sub: string; tone: string; wide?: boolean }
const SECTIONS: { label: string; items: Feat[] }[] = [
  { label: 'رحلتنا', items: [
    { to: '/program', icon: '📖', title: 'سنة مع طفلي', sub: 'قيمة كل أسبوع', tone: 'green' },
    { to: '/islands', icon: '🏝️', title: 'الجزر', sub: 'أخلاق • قرآن • أذكار', tone: 'blue' },
  ] },
  { label: 'وقتنا سوا', items: [
    { to: '/stories', icon: '🌙', title: 'قصص قبل النوم', sub: 'كل حكاية قيمة', tone: 'plum' },
    { to: '/activities', icon: '🎨', title: 'أنشطة', sub: 'بحاجات من البيت', tone: 'pink' },
    { to: '/outings', icon: '📍', title: 'خروجات', sub: 'أماكن + ببلاش', tone: 'brown' },
    { to: '/traditions', icon: '🏡', title: 'عادات عيلتنا', sub: 'ذكريات بتتكرر', tone: 'rose' },
  ] },
  { label: 'أدواتي', items: [
    { to: '/rewards', icon: '⭐', title: 'لوحة المكافآت', sub: 'اتفاق ونجوم', tone: 'white' },
    { to: '/videos', icon: '🎬', title: 'الفيديوهات', sub: 'مختارة وبمؤقت', tone: 'white' },
  ] },
];

export function Home() {
  const [mode, toggle] = useMode();
  const kids = useChildren();
  const today = localDate();
  const e = useCollection(enrollment).find((x) => x.id === 'program' && x.active);
  const done = useCollection(weekProgress).filter((w) => w.done).length;
  const raw = e ? weekNumberOn(e) : 0;
  const n = e ? Math.max(1, raw) : 0;
  const week = n ? weekByN(n) : undefined;
  const { groups, appts } = useDay(today);
  const open = groups.flatMap((g) => g.items).filter((i) => i.status === 'planned').length;
  return (
    <div>
      <div className="bg-photo" style={{ backgroundImage: `url(${IMG.islamic})` }} aria-hidden />
      <main className="wrap stack-lg" style={{ paddingBottom: 16 }}>
        <header className="home-head">
          <img src={IMG.mark} alt="Elite Moms" width={40} height={40} style={{ borderRadius: 12 }} />
          <span className="grow" />
          <button className="icon-btn" aria-label="الوضع الليلي" onClick={toggle}>{mode === 'dark' ? <Sun size={20} /> : <Moon size={20} />}</button>
        </header>
        <div className="home-hello"><div className="date">{formatArabicDate(today)}</div><h1>أنا وطفلي</h1><p>وقت أقل… أثر أكبر 🌸</p></div>

        <Link to={week ? `/program/week/${n}` : '/program'} className="program-card">
          <span className="bgicon" style={{ fontSize: 120 }} aria-hidden>📖</span>
          <span className="small" style={{ opacity: .9 }}>{week ? (raw === 0 ? `بيبدأ ${formatArabicDate(e!.startDate)}` : `الأسبوع ${n} من ${TOTAL_WEEKS}`) : 'سنة مع طفلي'}</span>
          <span className="big">{week ? `${week.icon} ${week.title}` : 'ابدئي رحلة السنة'}</span>
          {e && <div className="progress"><i style={{ width: `${(done / TOTAL_WEEKS) * 100}%` }} /></div>}
          <span className="small">{e ? 'افتحي الأسبوع' : '10 أسابيع نعرف ربنا… وبعدها قيمة كل أسبوع'} <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></span>
        </Link>

        <section>
          <div className="section-head"><h3>النهارده</h3><Link to="/calendar" className="link small">{open > 3 ? `كل المهام (${open})` : 'التقويم'}</Link></div>
          {groups.length || appts.length ? <TaskGroups groups={groups} appts={appts.slice(0, 2)} limit={3} /> : <div className="card small muted">مفيش حاجة النهارده — اختاري قصة أو نشاط 💗</div>}
        </section>

        <Link to="/situations" className="sos">
          <LifeBuoy size={28} /><span className="grow"><b>عندي موقف صعب</b><div className="small" style={{ opacity: .9 }}>{SITUATIONS.length} موقف: تعملي إيه دلوقتي… وتقولي إيه</div></span><ChevronLeft size={20} />
        </Link>

        <section>
          <div className="section-head"><h3>أطفالي</h3><Link to="/children" className="link small">تعديل</Link></div>
          <div className="kids-strip">
            {kids.map((k) => <Link key={k.id} to="/child" onClick={() => setActiveChild(k.id)}><span className="avatar">{k.avatar}</span>{k.name}</Link>)}
            <Link to="/children"><span className="avatar"><Plus size={24} /></span>إضافة</Link>
          </div>
        </section>

        {SECTIONS.map((s) => (
          <section key={s.label}>
            <div className="group-label">{s.label}</div>
            <div className="feat-grid">
              {s.items.map((f) => (
                <Link key={f.to} to={f.to} className={`feat ${f.tone}`}>
                  <span className="fi" style={{ fontSize: 22 }}>{f.icon}</span>
                  <span className="bgicon" style={{ fontSize: 90 }} aria-hidden>{f.icon}</span>
                  <h3>{f.title}</h3><p>{f.sub}</p>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
