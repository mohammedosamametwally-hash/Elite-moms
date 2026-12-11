import { Link } from 'react-router-dom';
import { BookOpen, HandHeart, TreePalm } from 'lucide-react';
import { Screen } from '../../ui/kit';
import { IMG } from '../../ui/assets';

const ISLANDS = [
  { to: '/islands/akhlaq', Icon: TreePalm, title: 'جزيرة الأخلاق', sub: 'مواقف وفيديوهات من البيت للمدرسة' },
  { to: '/islands/quran', Icon: BookOpen, title: 'جزيرة القرآن', sub: 'حفظ جزء عمّ سورة سورة' },
  { to: '/islands/adhkar', Icon: HandHeart, title: 'جزيرة الأذكار', sub: 'ذكر في كل لحظة من يومه' },
];
export function IslandsHub() {
  return (
    <Screen bg={IMG.island} title="الجزر" sub="الأخلاق • القرآن • الأذكار" back="/">
      <div className="stack">
        {ISLANDS.map((i) => <Link key={i.to} to={i.to} className="card row"><span className="tile-icon lg"><i.Icon size={26} strokeWidth={1.9} /></span><span className="grow"><b>{i.title}</b><div className="small muted">{i.sub}</div></span></Link>)}
      </div>
    </Screen>
  );
}
