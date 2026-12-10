import { Link } from 'react-router-dom';
import { Screen } from '../../ui/kit';
import { IMG } from '../../ui/assets';

const ISLANDS = [
  { to: '/islands/akhlaq', icon: '🏝️', title: 'جزيرة الأخلاق', sub: 'مواقف وفيديوهات من البيت للمدرسة' },
  { to: '/islands/quran', icon: '📗', title: 'جزيرة القرآن', sub: 'حفظ جزء عمّ سورة سورة' },
  { to: '/islands/adhkar', icon: '🤲', title: 'جزيرة الأذكار', sub: 'ذكر في كل لحظة من يومه' },
];
export function IslandsHub() {
  return (
    <Screen bg={IMG.island} title="جزيرة الأخلاق" sub="جزيرة القرآن • جزيرة الأذكار" back="/">
      <div className="stack">
        {ISLANDS.map((i) => <Link key={i.to} to={i.to} className="card row"><span className="tile-icon lg">{i.icon}</span><span className="grow"><b>{i.title}</b><div className="small muted">{i.sub}</div></span></Link>)}
      </div>
    </Screen>
  );
}
