import { Link } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import { HeroScreen, Purpose, ReviewNote } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { lessonById } from './registry';
import { FAITH_GROUPS as GROUPS } from './faithData';

export function FaithPage() {
  return (
    <HeroScreen title="دروس النسخة السابقة" sub="للأم — هتتحول لشكل «نتعلم سوا» بعد المراجعة" image={IMG.islamic} back="/learn">
      <Purpose title="كل درس فيه" points={['خلفية ليكي', 'خطة الجلسة بالدقايق', 'أسئلة للطفل', 'نشاط تطبيقي']} />
      {GROUPS.map((g) => {
        const lessons = g.ids.map(lessonById).filter((l): l is NonNullable<typeof l> => Boolean(l));
        return lessons.length ? (
          <section key={g.title}>
            <h3 className="group-title">{g.title}</h3>
            <div className="card flat list">
              {lessons.map((l) => (
                <Link key={l.id} to={`/islam/lesson/${l.id}`} className="list-row">
                  <span className="tile-icon">{l.icon}</span>
                  <span className="grow"><div className="t">{l.title}</div><div className="d">{l.summary}</div></span>
                  <ChevronLeft size={18} />
                </Link>
              ))}
            </div>
          </section>
        ) : null;
      })}
      <ReviewNote />
    </HeroScreen>
  );
}
