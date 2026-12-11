import { Link } from 'react-router-dom';
import { BookOpen, CalendarCheck, CalendarDays, Camera, ChartColumn, ChevronLeft, Clapperboard, LifeBuoy, MapPin, MoonStar, Palette, Plus, Ruler, Star, TreePalm, Users, type LucideIcon } from 'lucide-react';
import { IMG } from '../../ui/assets';
import { setActiveChild, useActiveChild, useChildren } from '../../core/children/children';
import { useCollection } from '../../core/storage/useCollection';
import { calendarEvents } from '../../core/calendar/calendar';
import { LESSONS, islamicDone, lessonOf } from '../islamic/data';
import { arDigits, formatArabicDate, localDate } from '../../core/ids';
import { SITUATIONS } from '../situations/situationsData';

interface Feat { to: string; Icon: LucideIcon; title: string; sub: string; tone: string }
interface Group { label: string; items: Feat[] }
/** Grouped by what the mom is trying to do (see DESIGN.md). One card style; the tone only colors the icon tile. */
const GROUPS: Group[] = [
  { label: 'وقتنا سوا', items: [
    { to: '/stories', Icon: BookOpen, title: 'قصص قبل النوم', sub: 'كل حكاية قيمة', tone: 'plum' },
    { to: '/activities', Icon: Palette, title: 'أنشطة', sub: 'بحاجات من البيت', tone: 'pink' },
    { to: '/outings', Icon: MapPin, title: 'خروجات', sub: 'أماكن + ببلاش', tone: 'brown' },
    { to: '/traditions', Icon: Users, title: 'عادات عيلتنا', sub: 'ذكريات بتتكرر', tone: 'rose' },
  ] },
  { label: 'ديني وأخلاقي', items: [
    { to: '/islamic', Icon: MoonStar, title: 'التربية الإسلامية', sub: 'أعرف ربي وديني مع ماما', tone: 'green' },
    { to: '/islands', Icon: TreePalm, title: 'الجزر', sub: 'الأخلاق • القرآن • الأذكار', tone: 'blue' },
  ] },
  { label: 'أدواتي', items: [
    { to: '/rewards', Icon: Star, title: 'لوحة المكافآت', sub: 'اتفاق ونجوم', tone: 'white' },
    { to: '/videos', Icon: Clapperboard, title: 'الفيديوهات', sub: 'مختارة وبمؤقت', tone: 'white' },
  ] },
  { label: 'طفلي', items: [
    { to: '/child?tab=growth', Icon: Ruler, title: 'نمو طفلي', sub: 'قياسات وتطعيمات وفيتامينات', tone: 'white' },
    { to: '/child?tab=schedule', Icon: CalendarCheck, title: 'جدول طفلي', sub: 'تمارين ودروس ومواعيد', tone: 'white' },
    { to: '/memories', Icon: Camera, title: 'ذكرياتنا', sub: 'صور سنة ورا سنة', tone: 'white' },
    { to: '/child?tab=stats', Icon: ChartColumn, title: 'إحصائيات طفلي', sub: 'وضعه في كل قسم', tone: 'white' },
  ] },
];

export function Home() {
  const kids = useChildren();
  const today = localDate();
  const { child } = useActiveChild();
  const doneIds = new Set(useCollection(islamicDone).filter((d) => d.childId === child?.id).map((d) => d.lessonId));
  const events = useCollection(calendarEvents);
  const planned = events.find((e) => e.date === today && e.status === 'planned' && e.link?.startsWith('/islamic/') && (!e.childIds.length || e.childIds.includes(child?.id ?? '')));
  const todays = (planned && lessonOf(planned.link!.replace('/islamic/', ''))) || LESSONS.find((l) => !doneIds.has(l.id));
  return (
    <div>
      <main className="wrap stack-lg" style={{ paddingBottom: 16 }}>
        <header className="home-head">
          <img src={IMG.mark} alt="Elite Moms" width={48} height={48} className="home-mark" />
          <div className="home-hello grow"><div className="date">{formatArabicDate(today)}</div><h1>أنا وطفلي</h1><p>وقت أقل… أثر أكبر</p></div>
          <Link to="/calendar" className="home-cal" aria-label="التقويم"><CalendarDays size={21} strokeWidth={1.9} /></Link>
        </header>

        {!child ? (
          <Link to="/children?add=1" className="program-card start-card">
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

        <Link to="/situations" className="sos">
          <span className="sos-ic"><LifeBuoy size={22} /></span>
          <span className="grow"><b>عندي موقف صعب</b><div className="small">{arDigits(SITUATIONS.length)} موقف: تعملي إيه دلوقتي… وتقولي إيه</div></span>
          <ChevronLeft size={20} />
        </Link>

        {kids.length > 0 && (
          <section>
            <div className="section-head"><h3>أطفالي</h3><Link to="/children" className="link small">تعديل</Link></div>
            <div className="kids-strip">
              {kids.map((k) => <Link key={k.id} to="/child" onClick={() => setActiveChild(k.id)}><span className="avatar">{k.avatar}</span>{k.name}</Link>)}
              <Link to="/children?add=1"><span className="avatar add"><Plus size={22} /></span>إضافة</Link>
            </div>
          </section>
        )}

        {GROUPS.map((g) => (
          <section key={g.label}>
            <div className="group-label">{g.label}</div>
            <div className="feat-grid">
              {g.items.map(({ to, Icon, title, sub, tone }) => (
                <Link key={to} to={to} className={`feat ${tone}`}>
                  <span className="fi"><Icon size={22} strokeWidth={1.9} /></span>
                  <span className="bgicon" aria-hidden><Icon size={104} strokeWidth={1.1} /></span>
                  <h3>{title}</h3><p>{sub}</p>
                  <span className="fchev" aria-hidden><ChevronLeft size={16} /></span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </main>
    </div>
  );
}
