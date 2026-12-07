import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, ChevronDown, Play } from 'lucide-react';
import { Empty, Screen } from '../../ui/kit';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { LEVELS, MODE_META, levelForAge, topicById } from './data';
import { learnProgress, setState, STATE_LABEL, type LearnState } from './progress';
import { ParentGuide } from './ParentGuide';

const REVIEW_LABEL = { source: 'المصدر', religious: 'شرعية', educational: 'تربوية', editorial: 'تحريرية', family: 'تجربة الأسرة' } as const;

export function TopicPage() {
  const { id = '' } = useParams();
  const t = topicById(id);
  const { age } = useActiveChild();
  const [prep, setPrep] = useState(true);
  const [lvl, setLvl] = useState<string | null>(null);
  const [guide, setGuide] = useState(false);
  const p = useCollection(learnProgress).find((x) => x.id === id);
  if (!t) return <Screen title="نتعلم سوا" back="/learn"><Empty icon="📚" text="الموضوع مش متاح" /></Screen>;
  const suggested = levelForAge(age);
  return (
    <Screen title={t.title_parent} sub={`${MODE_META[t.mode].icon} ${MODE_META[t.mode].label} • ${t.minutes} دقيقة`} back="/learn"
      actions={<button className="icon-btn" aria-label="دليل ماما" onClick={() => setGuide(true)}><BookOpen size={20} /></button>}>
      <div className="topic-hero"><span>{MODE_META[t.mode].icon}</span><b>{t.title_child}</b></div>
      <p style={{ lineHeight: 1.9 }}>{t.summary}</p>
      <section className="card"><div className="card-title">🔎 هتكتشفوا إيه سوا؟</div><ul className="ticks" style={{ marginTop: 8 }}>{t.discover.map((d) => <li key={d}>{d}</li>)}</ul></section>
      <div className="facts">
        <div className="fact"><small>المدة</small><b>{t.minutes} دقيقة</b></div>
        <div className="fact"><small>النوع</small><b>{MODE_META[t.mode].label}</b></div>
        <div className="fact"><small>مستوى استرشادي</small><b>{LEVELS.filter((l) => t.levels.includes(l.id)).map((l) => l.id.replace('-', '–')).join('، ')}</b></div>
      </div>
      <div className="card small">🧺 {t.tools.length ? `هتحتاجوا: ${t.tools.join('، ')}` : t.tools_note}</div>
      {!t.levels.includes(suggested) && <div className="notice info small">الموضوع ده متصمم لسن تاني، بس تقدري تجربيه وتبسّطيه أو تعمّقيه.</div>}

      <section className="card">
        <button className="row" style={{ width: '100%' }} onClick={() => setPrep(!prep)} aria-expanded={prep}><b className="grow" style={{ textAlign: 'start' }}>قبل ما تبدئي (دقيقة)</b><ChevronDown size={18} style={{ transform: prep ? 'rotate(180deg)' : undefined }} /></button>
        {prep && <div className="stack small" style={{ marginTop: 8, gap: 6, lineHeight: 1.9 }}>
          <div><b>الهدف:</b> {t.parent_guide.goal}</div>
          <div><b>ابدئي كده:</b> {t.parent_guide.start_tip}</div>
          <div><b>تنبيه:</b> {t.parent_guide.alert}</div>
        </div>}
      </section>

      <div className="field small">مستوى العرض (تقدري تختاري أبسط أو أعمق)
        <div className="chips">{LEVELS.map((l) => <button key={l.id} className="chip-btn" aria-pressed={(lvl ?? p?.level ?? suggested) === l.id} onClick={() => setLvl(l.id)}>{l.label}</button>)}</div>
      </div>
      <Link to={`/learn/t/${t.topic_id}/play?level=${lvl ?? p?.level ?? suggested}`} className="btn primary block lg"><Play size={18} /> {p && p.position > 0 && p.state !== 'tried' ? 'نكمل من مكاننا' : 'ابدأوا مع بعض'}</Link>
      <div className="chips" style={{ justifyContent: 'center' }}>{(Object.keys(STATE_LABEL) as LearnState[]).map((s) => <button key={s} className="chip-btn" aria-pressed={p?.state === s} onClick={() => setState(t.topic_id, s)}>{STATE_LABEL[s]}</button>)}</div>

      <details className="card small">
        <summary><b>للأم: المصادر وحالة المراجعة</b></summary>
        <div className="stack" style={{ marginTop: 8, gap: 6 }}>
          {t.status !== 'approved' && t.status !== 'published' && <div className="notice review">⏳ موضوع تجريبي (نسخة {t.version}) — بانتظار المراجعة قبل النشر</div>}
          {t.parent_guide.sources.map((s) => <div key={s.label}>• {s.label}</div>)}
          <div className="tags">{(Object.keys(REVIEW_LABEL) as (keyof typeof REVIEW_LABEL)[]).map((k) => <span key={k} className={`tag ${t.review[k] ? 'ok' : ''}`}>{t.review[k] ? '✓' : '○'} {REVIEW_LABEL[k]}</span>)}</div>
        </div>
      </details>
      <ParentGuide t={t} open={guide} onClose={() => setGuide(false)} />
    </Screen>
  );
}
