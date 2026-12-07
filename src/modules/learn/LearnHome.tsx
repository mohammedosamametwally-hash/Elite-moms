import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, Clock, Search as SearchIcon } from 'lucide-react';
import { HeroScreen, Search, Sheet } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { DOORS, MODE_META, SITUATIONS, TOPICS, levelForAge, searchTopics, topicById } from './data';
import { learnProgress } from './progress';
import type { SituationEntry, Topic } from './types';

/** «نتعلم سوا» — answers «نبدأ بإيه النهارده؟» quickly. No points, no 0/5, no streaks. */
export function LearnHome() {
  const { age } = useActiveChild();
  const level = levelForAge(age);
  const [q, setQ] = useState('');
  const [sit, setSit] = useState<SituationEntry | null>(null);
  const progress = useCollection(learnProgress);
  const last = [...progress].filter((p) => p.state !== 'tried' && topicById(p.topicId)).sort((a, b) => b.at.localeCompare(a.at))[0];
  const results = useMemo(() => searchTopics(q), [q]);
  const short = TOPICS.filter((t) => t.minutes <= 10);
  const suggested = [...TOPICS].sort((a, b) => Number(b.levels.includes(level)) - Number(a.levels.includes(level))).slice(0, 4);
  return (
    <HeroScreen title="نتعلم سوا" sub="نعرف ربنا وديننا مع بعض… من غير حصص ولا امتحانات" image={IMG.islamic}>
      <Search value={q} onChange={setQ} placeholder="دوري على موضوع أو موقف…" />
      {q ? (
        results.length ? <div className="stack">{results.map((t) => <TopicCard key={t.topic_id} t={t} />)}</div>
          : <div className="card small">مالقيناش موضوع بالكلام ده. جربي كلمة تانية أو تصفحي الأبواب تحت 👇</div>
      ) : (
        <>
          {last && (() => { const t = topicById(last.topicId)!; return (
            <Link to={`/learn/t/${t.topic_id}/play`} className="program-card" style={{ background: 'linear-gradient(150deg,#5b8a78,#3c6556)' }}>
              <span className="small" style={{ opacity: .9 }}>نكمل من آخر مرة</span>
              <span className="big">{t.title_child}</span>
              <span className="small">{t.title_parent} <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></span>
            </Link>
          ); })()}

          <section>
            <h3 className="group-title">عندي موقف مع طفلي</h3>
            <div className="chips">{SITUATIONS.map((s) => <button key={s.label} className="chip-btn" onClick={() => setSit(s)}>{s.label}</button>)}</div>
          </section>

          <section>
            <h3 className="group-title"><Clock size={16} style={{ verticalAlign: 'middle' }} /> عايزين حاجة قصيرة</h3>
            <div className="h-scroll">{short.map((t) => <MiniCard key={t.topic_id} t={t} />)}</div>
          </section>

          <section>
            <h3 className="group-title">اختاري حاجة تتعلموها سوا</h3>
            <div className="stack">{suggested.map((t) => <TopicCard key={t.topic_id} t={t} />)}</div>
          </section>

          <section>
            <h3 className="group-title">أبواب المكتبة</h3>
            <div className="grid c2" style={{ gap: 10 }}>
              {DOORS.map((d) => (
                <Link key={d.id} to={`/learn/door/${d.id}`} className="card door">
                  <span className="door-ic">{d.icon}</span><b>{d.title}</b><span className="small muted">{d.sub}</span>
                </Link>
              ))}
            </div>
          </section>
          <Link to="/faith" className="small muted center" style={{ display: 'block' }}>دروس النسخة السابقة (للأم)</Link>
        </>
      )}
      <Sheet open={!!sit} onClose={() => setSit(null)} title={sit?.label ?? ''}>
        {sit && (
          <div className="stack">
            <p className="small muted">ده محتوى يساعدك تفتحي الكلام مع طفلك — مش تشخيص. ونفس الموقف ممكن يكون ليه أسباب كتير.</p>
            {sit.note && <div className="notice info small">{sit.note}</div>}
            {sit.topics.map((id) => topicById(id)).filter((t): t is Topic => Boolean(t)).map((t) => <TopicCard key={t.topic_id} t={t} />)}
            {sit.also && <Link to={sit.also} className="btn secondary block" onClick={() => setSit(null)}><SearchIcon size={16} /> إرشادات «عندي موقف صعب»</Link>}
          </div>
        )}
      </Sheet>
    </HeroScreen>
  );
}

export function TopicCard({ t }: { t: Topic }) {
  return (
    <Link to={`/learn/t/${t.topic_id}`} className="card topic-card">
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <span className="tile-icon">{MODE_META[t.mode].icon}</span>
        <span className="grow" style={{ minWidth: 0 }}>
          <b>{t.title_parent}</b>
          <div className="small muted" style={{ marginTop: 2 }}>{t.summary}</div>
          <div className="small" style={{ marginTop: 6 }}>🔎 {t.discover[0]}</div>
          <div className="tags" style={{ marginTop: 6 }}><span className="tag">⏱️ {t.minutes} دقيقة</span><span className="tag">{MODE_META[t.mode].label}</span><span className="tag">من {t.levels[0].split('-')[0]} لـ{t.levels[t.levels.length - 1].split('-')[1]} سنين</span></div>
        </span>
      </div>
    </Link>
  );
}
function MiniCard({ t }: { t: Topic }) {
  return <Link to={`/learn/t/${t.topic_id}`} className="card mini-card"><span className="tile-icon">{MODE_META[t.mode].icon}</span><b className="small">{t.title_child}</b><span className="small muted">⏱️ {t.minutes} د</span></Link>;
}
