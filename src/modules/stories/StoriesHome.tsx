import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { FavButton, HeroScreen, OriginBadge, Purpose, Search, matches, Art } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useActiveChild } from '../../core/children/children';
import { fitsAge, rangeText } from '../../core/children/age';
import { STORIES } from './storiesData';

/** «كل حكاية قيمة… وكل قيمة حكاية» */
export function StoriesHome() {
  const { age } = useActiveChild();
  const [q, setQ] = useState('');
  const [value, setValue] = useState('');
  const values = [...new Set(STORIES.flatMap((s) => s.valueKeys))];
  const list = STORIES.filter((s) => matches(q, s.title, s.summary, ...s.valueKeys) && (!value || s.valueKeys.includes(value)));
  const forAge = list.filter((s) => fitsAge(age, s.ageMin, s.ageMax));
  return (
    <HeroScreen title="قصص قبل النوم" sub="كل حكاية قيمة… وكل قيمة حكاية" image={IMG.stories}>
      <Purpose title="ليه قصة كل ليلة؟" points={['قيمة الأسبوع', 'وقت هادي معاكي', '3 أسئلة بعد القصة', 'خيال ولغة']} />
      <Search value={q} onChange={setQ} placeholder="دوري على قصة أو قيمة" />
      {values.length <= 12 && <div className="chips" style={{ overflowX: 'auto', flexWrap: 'nowrap' }}>
        <button className="chip-btn" aria-pressed={!value} onClick={() => setValue('')}>الكل</button>
        {values.map((v) => <button key={v} className="chip-btn" aria-pressed={value === v} onClick={() => setValue(v)}>{v}</button>)}
      </div>}
      <div className="small muted">{list.length} قصة</div>
      <div className="stack">
        {(forAge.length ? forAge : list).map((s) => (
          <Link key={s.id} to={`/stories/${s.id}`} className="h-row">
            <Art media={s.cover} size={40} />
            <span style={{ minWidth: 0 }}><div className="t">{s.title} <OriginBadge origin={s.origin} inline /></div><div className="d">{s.summary}</div>
              <div className="tags" style={{ marginTop: 4 }}>{s.valueKeys.filter((v) => v !== s.title).map((v) => <span key={v} className="tag rose">{v}</span>)}{rangeText(s.ageMin, s.ageMax) && <span className="tag">{rangeText(s.ageMin, s.ageMax)}</span>}</div></span>
            <FavButton kind="story" id={s.id} />
          </Link>
        ))}
        {!list.length && <div className="empty"><BookOpen /> مفيش قصص بالبحث ده</div>}
      </div>
    </HeroScreen>
  );
}
