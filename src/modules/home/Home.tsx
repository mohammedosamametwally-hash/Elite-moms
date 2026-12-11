import { Link } from 'react-router-dom';
import { ChevronLeft, LifeBuoy, Moon, Plus, Sun } from 'lucide-react';
import { useMode } from '../../ui/theme';
import { IMG } from '../../ui/assets';
import { setActiveChild, useActiveChild, useChildren } from '../../core/children/children';
import { useCollection } from '../../core/storage/useCollection';
import { calendarEvents } from '../../core/calendar/calendar';
import { LESSONS, islamicDone, lessonOf } from '../islamic/data';
import { formatArabicDate, localDate } from '../../core/ids';
import { SITUATIONS } from '../situations/situationsData';

interface Feat { to: string; icon: string; title: string; sub: string; tone: string }
/** Every section stands on its own — we decide later which ones to merge. */
const SECTIONS: Feat[] = [
  { to: '/stories', icon: '🌙', title: 'قصص قبل النوم', sub: 'كل حكاية قيمة', tone: 'plum' },
  { to: '/activities', icon: '🎨', title: 'أنشطة', sub: 'بحاجات من البيت', tone: 'pink' },
  { to: '/outings', icon: '📍', title: 'خروجات', sub: 'أماكن + ببلاش', tone: 'brown' },
  { to: '/traditions', icon: '🏡', title: 'عادات عيلتنا', sub: 'ذكريات بتتكرر', tone: 'rose' },
  { to: '/islamic', icon: '🕌', title: 'التربية الإسلامية', sub: 'رحلتي مع ماما عشان اعرف ربي و ديني', tone: 'green' },
  { to: '/islands', icon: '🏝️', title: 'جزيرة الأخلاق', sub: 'جزيرة القرآن • جزيرة الأذكار', tone: 'blue' },
  { to: '/rewards', icon: '⭐', title: 'لوحة المكافآت', sub: 'اتفاق ونجوم', tone: 'white' },
  { to: '/videos', icon: '🎬', title: 'الفيديوهات', sub: 'مختارة وبمؤقت', tone: 'white' },
  { to: '/child?tab=growth', icon: '📏', title: 'نمو طفلي', sub: 'قياسات وتطعيمات وفيتامينات', tone: 'white' },
  { to: '/child?tab=schedule', icon: '🗓️', title: 'جدول طفلي', sub: 'تمارين ودروس ومواعيد', tone: 'white' },
  { to: '/memories', icon: '📸', title: 'ذكرياتنا', sub: 'صور سنة ورا سنة', tone: 'white' },
  { to: '/child?tab=stats', icon: '📊', title: 'إحصائيات طفلي', sub: 'وضعه في كل قسم', tone: 'white' },
];

export function Home() {
  const [mode, toggle] = useMode();
  const kids = useChildren();
  const today = localDate();
  const { child } = useActiveChild();
  const doneIds = new Set(useCollection(islamicDone).filter((d) => d.childId === child?.id).map((d) => d.lessonId));
  const events = useCollection(calendarEvents);
  const planned = events.find((e) => e.date === today && e.status === 'planned' && e.link?.startsWith('/islamic/') && (!e.childIds.length || e.childIds.includes(child?.id ?? '')));
  const todays = (planned && lessonOf(planned.link!.replace('/islamic/', ''))) || LESSONS.find((l) => !doneIds.has(l.id));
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

        {!child ? (
          <Link to="/children" className="program-card start-card">
            <span className="small" style={{ opacity: .95 }}>ابدئي هنا</span>
            <span className="big">أضيفي طفلك</span>
            <span className="small">اسمه وتاريخ ميلاده، وبعدها نقترح عليكي أول درس <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></span>
          </Link>
        ) : todays ? (
          <Link to={`/islamic/${todays.id}`} className="program-card start-card">
            <span className="small" style={{ opacity: .95 }}>خطوتك الجاية</span>
            <span className="big">{todays.title}</span>
            <span className="small">درس {todays.id} من التربية الإسلامية <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></span>
          </Link>
        ) : null}

        <section>
          <div className="section-head"><h3>أطفالي</h3><Link to="/children" className="link small">تعديل</Link></div>
          <div className="kids-strip">
            {kids.map((k) => <Link key={k.id} to="/child" onClick={() => setActiveChild(k.id)}><span className="avatar">{k.avatar}</span>{k.name}</Link>)}
            <Link to="/children"><span className="avatar"><Plus size={24} /></span>إضافة</Link>
          </div>
        </section>

        <section>
          <div className="group-label">الأقسام</div>
          <div className="feat-grid">
            {SECTIONS.map((f) => (
              <Link key={f.to} to={f.to} className={`feat ${f.tone}`}>
                <span className="fi" style={{ fontSize: 22 }}>{f.icon}</span>
                <span className="bgicon" style={{ fontSize: 90 }} aria-hidden>{f.icon}</span>
                <h3>{f.title}</h3><p>{f.sub}</p>
              </Link>
            ))}
          </div>
        </section>

        <Link to="/situations" className="sos">
          <LifeBuoy size={28} /><span className="grow"><b>عندي موقف صعب</b><div className="small" style={{ opacity: .9 }}>{SITUATIONS.length} موقف: تعملي إيه دلوقتي… وتقولي إيه</div></span><ChevronLeft size={20} />
        </Link>
      </main>
    </div>
  );
}
