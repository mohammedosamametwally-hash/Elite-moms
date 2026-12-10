import { Link } from 'react-router-dom';
import { useCollection } from '../../core/storage/useCollection';
import type { Child } from '../../core/children/children';
import { calendarEvents } from '../../core/calendar/calendar';
import { album } from '../../core/media/album';
import { islamicDone, LESSONS } from '../islamic/data';
import { lessonProgress } from '../islam/progress';
import { PLACES } from '../islam/registry';
import { AKHLAQ } from '../islam/registry';
import { surahProgress, SURAHS } from '../islands/quranData';
import { watchLog } from '../videos/videosData';
import { agreements } from '../rewards/rewardsData';
import { growth, vaccinesDone, VACCINES } from './childData';
import { supplements } from './Vitamins';
import { formatArabicDate } from '../../core/ids';

const AKHLAQ_TOTAL = PLACES.flatMap((p) => p.groups.flatMap((g) => g.lessons)).filter((t) => AKHLAQ[t]).length;

/** Only what the app actually tracks — a picture of where the child is, never a grade. */
export function Stats({ child }: { child: Child }) {
  const mine = <T extends { childId: string }>(l: T[]) => l.filter((x) => x.childId === child.id);
  const isl = mine(useCollection(islamicDone)).length;
  const ak = mine(useCollection(lessonProgress)).length;
  const sur = mine(useCollection(surahProgress)).filter((s) => s.status === 'memorized').length;
  const vids = mine(useCollection(watchLog)).filter((w) => w.done).length;
  const rw = mine(useCollection(agreements));
  const g = mine(useCollection(growth)).sort((a, b) => b.date.localeCompare(a.date))[0];
  const vac = mine(useCollection(vaccinesDone)).length;
  const sup = mine(useCollection(supplements)).length;
  const photos = useCollection(album).filter((p) => p.childIds.includes(child.id)).length;
  const ev = useCollection(calendarEvents).filter((e) => e.childIds.includes(child.id));
  const evDone = (grp: string) => ev.filter((e) => e.group === grp && e.status === 'done').length;
  const rows: { to: string; icon: string; title: string; val: string; pct?: number }[] = [
    { to: '/islamic', icon: '🕌', title: 'التربية الإسلامية', val: `${isl} من ${LESSONS.length} درس`, pct: isl / LESSONS.length },
    { to: '/islands/akhlaq', icon: '🏝️', title: 'جزيرة الأخلاق', val: `${ak} من ${AKHLAQ_TOTAL} درس`, pct: ak / AKHLAQ_TOTAL },
    { to: '/islands/quran', icon: '📗', title: 'جزيرة القرآن', val: `${sur} من ${SURAHS.length} سورة محفوظة`, pct: sur / SURAHS.length },
    { to: '/stories', icon: '🌙', title: 'قصص قبل النوم', val: `${evDone('story')} قصة اتقرت من التقويم` },
    { to: '/activities', icon: '🎨', title: 'أنشطة', val: `${evDone('activity')} نشاط اتعمل` },
    { to: '/outings', icon: '📍', title: 'خروجات', val: `${evDone('outing')} خروجة` },
    { to: '/videos', icon: '🎬', title: 'الفيديوهات', val: `${vids} فيديو خلّصه` },
    { to: '/rewards', icon: '⭐', title: 'المكافآت', val: `${rw.filter((a) => a.status !== 'active').length} مكافأة كسبها، ${rw.filter((a) => a.status === 'active').length} جارية` },
    { to: '/child?tab=growth', icon: '📏', title: 'القياسات', val: g ? `آخر قياس ${formatArabicDate(g.date, { day: 'numeric', month: 'short' })}${g.weightKg ? ` • ${g.weightKg} كجم` : ''}${g.heightCm ? ` • ${g.heightCm} سم` : ''}` : 'لسه مفيش قياسات' },
    { to: '/child?tab=growth', icon: '💉', title: 'التطعيمات', val: `${vac} من ${VACCINES.length} اتعملت`, pct: vac / VACCINES.length },
    { to: '/child?tab=growth', icon: '💊', title: 'الفيتامينات', val: sup ? `${sup} تذكير شغال` : 'مفيش تذكيرات' },
    { to: '/memories', icon: '📸', title: 'الذكريات', val: `${photos} صورة` },
  ];
  return (
    <div className="stack" style={{ gap: 8 }}>
      {rows.map((r) => (
        <Link key={r.title} to={r.to} className="card">
          <div className="row"><span className="tile-icon">{r.icon}</span><span className="grow"><b>{r.title}</b><div className="small muted">{r.val}</div></span></div>
          {r.pct !== undefined && <div className="progress" style={{ marginTop: 8 }}><i style={{ width: `${Math.round(r.pct * 100)}%` }} /></div>}
        </Link>
      ))}
    </div>
  );
}
