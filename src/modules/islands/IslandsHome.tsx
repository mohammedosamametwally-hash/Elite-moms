import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { HeroScreen, Purpose } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { AKHLAQ_LESSONS } from '../islam/registry';
import { SURAHS } from './quranData';
import { ADHKAR } from './adhkarData';

/** Three islands the mother opens WITH her child. */
export function IslandsHome() {
  const islands = [
    { to: '/islands/akhlaq', icon: '🏡', title: 'جزيرة الأخلاق', sub: `${AKHLAQ_LESSONS.length} موقف في البيت والمسجد والمدرسة ومع الناس`, tone: 'rose' },
    { to: '/islands/quran', icon: '📗', title: 'جزيرة القرآن', sub: `جزء عمّ — ${SURAHS.length} سورة بالترديد`, tone: 'green' },
    { to: '/islands/adhkar', icon: '🤲', title: 'جزيرة الأذكار', sub: `${ADHKAR.length} ذكر في يومه من الصحيان للنوم`, tone: 'plum' },
  ];
  return (
    <HeroScreen title="جزر طفلي" sub="تتفرجي عليها مع طفلك… ويبقى عنده مرجع" image={IMG.island}>
      <Purpose title="يشوف الموقف… ويحط نفسه مكانه" points={['فيديو 30 ثانية', 'سؤال: تعمل إيه؟', 'دليل من القرآن والسنة', 'هكذا أكون']} />
      <div className="stack">
        {islands.map((x) => (
          <Link key={x.to} to={x.to} className={`feat ${x.tone} wide`} style={{ minHeight: 110 }}>
            <span className="fi" style={{ fontSize: 24 }}>{x.icon}</span>
            <h3>{x.title}</h3><p>{x.sub}</p>
            <span className="go" style={{ position: 'absolute', bottom: 12, insetInlineEnd: 12 }}><ChevronLeft size={18} /></span>
          </Link>
        ))}
      </div>
    </HeroScreen>
  );
}
