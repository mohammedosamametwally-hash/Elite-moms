import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { BookOpen, ChevronLeft, ChevronRight, Pause, RotateCcw, Volume2 } from 'lucide-react';
import { Empty, Screen } from '../../ui/kit';
import { useActiveChild } from '../../core/children/children';
import { blocksFor, levelForAge, topicById } from './data';
import { learnProgress, savePosition, setState, STATE_LABEL, type LearnState } from './progress';
import { ParentGuide } from './ParentGuide';
import type { Block, Level, Topic } from './types';

function speak(t: string) {
  if (!('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.85; speechSynthesis.speak(u);
}

/** Shared shell (scene name, content, interaction, mother help, pause); the inside changes with the teaching mode. */
export function Player() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  // A new topic or level starts a fresh player (its own saved position), never the previous topic's.
  return <PlayerInner key={`${id}|${params.get('level') ?? ''}`} />;
}

function PlayerInner() {
  const { id = '' } = useParams();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const t = topicById(id);
  const { age } = useActiveChild();
  const saved = learnProgress.get(id);
  const level = (params.get('level') ?? saved?.level ?? levelForAge(age)) as Level;
  const blocks = useMemo(() => (t ? blocksFor(t, level) : []), [t, level]);
  const [i, setI] = useState(() => (saved && saved.state !== 'tried' ? Math.min(saved.position, blocks.length) : 0));
  const [sub, setSub] = useState(0);
  const [guide, setGuide] = useState(false);
  useEffect(() => { if (t) savePosition(t.topic_id, i, level); window.scrollTo(0, 0); }, [t, i, level]);
  if (!t) return <Screen title="نتعلم سوا" back="/learn"><Empty icon="📚" text="الموضوع مش متاح" /></Screen>;
  const b = blocks[i];
  const end = i >= blocks.length;
  const scenes = blocks.filter((x) => x.type === 'scene').length;
  const stepCount = b?.type === 'steps' ? b.steps.length : 0;
  const next = () => { if (b?.type === 'steps' && sub < stepCount - 1) { setSub(sub + 1); return; } setSub(0); setI(i + 1); };
  const prev = () => { if (b?.type === 'steps' && sub > 0) { setSub(sub - 1); return; } setSub(0); setI(Math.max(0, i - 1)); };
  const sceneName = end ? 'آخر المشوار' : ('title' in b && b.title) || '';
  return (
    <Screen title={t.title_child} sub={sceneName} back={`/learn/t/${t.topic_id}`}
      actions={<><button className="icon-btn" aria-label="دليل ماما" onClick={() => setGuide(true)}><BookOpen size={20} /></button>
        <button className="icon-btn" aria-label="إيقاف مؤقت" onClick={() => nav(`/learn/t/${t.topic_id}`)}><Pause size={18} /></button></>}>
      {t.mode === 'story' && scenes > 1 && !end && <div className="scene-dots" aria-hidden>{blocks.map((x, k) => x.type === 'scene' ? <i key={k} className={k <= i ? 'on' : ''} /> : null)}</div>}
      {end ? <Ending t={t} restart={() => { setI(0); setSub(0); }} /> : <BlockView key={i} b={b} sub={sub} setSub={setSub} level={level} />}
      {!end && (
        <div className="player-nav">
          <button className="btn secondary" onClick={prev} disabled={i === 0 && sub === 0}><ChevronRight size={18} /> السابق</button>
          <button className="btn primary" onClick={next}>{i === blocks.length - 1 && (b.type !== 'steps' || sub === stepCount - 1) ? 'خلصنا' : 'التالي'} <ChevronLeft size={18} /></button>
        </div>
      )}
      <ParentGuide t={t} open={guide} onClose={() => setGuide(false)} block={end ? undefined : b} />
    </Screen>
  );
}

function Scene({ art, label, children }: { art?: { emoji: string; bg: string }; label?: string; children: React.ReactNode }) {
  return <section className="lp-scene">{art && <div className="lp-art" style={{ background: art.bg }}><span>{art.emoji}</span></div>}{label && <span className="lp-label">{label}</span>}{children}</section>;
}

function BlockView({ b, sub, setSub, level }: { b: Block; sub: number; setSub: (n: number) => void; level: Level }) {
  const [pick, setPick] = useState<string | null>(null);
  const [open, setOpen] = useState<number | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const deep = level === '6-8' || level === '9-10';
  switch (b.type) {
    case 'scene':
      return <Scene art={b.art} label={b.label}><p className="lp-text">{b.text}</p><button className="btn soft" onClick={() => speak(b.text)}><Volume2 size={18} /> اسمعوا</button></Scene>;
    case 'pause':
    case 'talk': {
      const q = b.question; const opts = b.type === 'pause' ? b.prompts : b.axes;
      return (
        <Scene art={b.type === 'talk' ? b.art : { emoji: '🤔', bg: 'linear-gradient(135deg,#fff4d6,#ffe9f0)' }}>
          <p className="lp-q">{q}</p>
          <div className="lp-choices">{opts.map((o) => <button key={o} className="chip-btn" aria-pressed={pick === o} onClick={() => setPick(o)}>{o}</button>)}</div>
          {pick && <p className="small muted center">اتكلموا عنها سوا 💬 — مفيش إجابة غلط</p>}
        </Scene>
      );
    }
    case 'steps': {
      const s = b.steps[sub];
      return (
        <section className="lp-scene">
          <div className="lp-art" style={{ background: 'linear-gradient(135deg,#e3efff,#e8f5ee)' }}><span>{s.icon}</span></div>
          <span className="lp-label">خطوة {sub + 1} من {b.steps.length}</span>
          <h2 className="lp-step-title">{s.title}</h2>
          <p className="lp-text">{s.how}</p>
          <div className="card tint center"><b>{s.kid}</b></div>
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn soft" onClick={() => speak(`${s.title}. ${s.how}`)}><Volume2 size={18} /> اسمعوا</button>
            <button className="btn soft" onClick={() => setSub(sub)} aria-label="نعيد الخطوة"><RotateCcw size={16} /> نعيدها</button>
          </div>
          <div className="step-dots">{b.steps.map((_, k) => <button key={k} className={k === sub ? 'on' : ''} aria-label={`خطوة ${k + 1}`} onClick={() => setSub(k)} />)}</div>
        </section>
      );
    }
    case 'explore': {
      const it = open !== null ? b.items[open] : null;
      return it ? (
        <Scene art={{ emoji: it.icon, bg: 'linear-gradient(135deg,#e8f5ee,#fff4d6)' }} label={it.name}>
          <p className="lp-text">👀 {it.look}</p>
          <p className="lp-q">{it.think}</p>
          {revealed ? <div className="card tint"><p className="lp-text" style={{ margin: 0 }}>✨ {it.discover}</p>{deep && it.deeper && <p className="small" style={{ marginTop: 8 }}>🔭 {it.deeper}</p>}</div>
            : <button className="btn primary block" onClick={() => setRevealed(true)}>اكتشفنا! ✨</button>}
          <button className="btn ghost block" onClick={() => { setOpen(null); setRevealed(false); }}>نختار حاجة تانية</button>
        </Scene>
      ) : (
        <section className="stack">
          <p className="lp-q">{b.intro}</p>
          <div className="lp-grid">{b.items.map((x, k) => <button key={x.name} className="lp-tile" onClick={() => { setOpen(k); setRevealed(false); }}><span>{x.icon}</span>{x.name}</button>)}</div>
        </section>
      );
    }
    case 'cards':
      return (
        <section className="stack">
          <p className="lp-q">{b.intro}</p>
          <div className="lp-cards">{b.cards.map((c, k) => { const f = flipped.has(k); return (
            <button key={k} className={`lp-card ${f ? 'flip' : ''}`} aria-pressed={f} onClick={() => setFlipped((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; })}>
              <span className="ic">{c.icon}</span><span>{f ? c.back : c.front}</span>{!f && <small>اقلب 👆</small>}
            </button>
          ); })}</div>
        </section>
      );
    case 'listen':
      return <Scene art={b.art}><p className="lp-text">{b.text}</p><Link to={b.link} className="btn primary block"><Volume2 size={18} /> {b.link_label}</Link><p className="small muted center">ارجعوا هنا بعد ما تسمعوا — مكانكم محفوظ</p></Scene>;
  }
}

function Ending({ t, restart }: { t: Topic; restart: () => void }) {
  const p = learnProgress.get(t.topic_id);
  const [state, setLocal] = useState<LearnState | undefined>(p?.state === 'started' ? 'tried' : p?.state);
  useEffect(() => { if (!p || p.state === 'started') setState(t.topic_id, 'tried'); }, [p, t.topic_id]);
  const related = t.ending.related.map(topicById).filter((x): x is Topic => Boolean(x));
  return (
    <section className="stack">
      <Scene art={{ emoji: '💗', bg: 'linear-gradient(135deg,#ffe9f0,#fff4d6)' }}><p className="lp-q">{t.ending.ask}</p></Scene>
      <div className="card"><b>🌱 فكرة لليوم</b><p className="small" style={{ marginTop: 6 }}>{t.ending.life_idea}</p></div>
      <div className="card small">{t.ending.try} <button className="btn soft sm" onClick={restart}>نعيدها</button></div>
      <div className="small muted center">للأم — نحطه فين؟</div>
      <div className="chips" style={{ justifyContent: 'center' }}>{(Object.keys(STATE_LABEL) as LearnState[]).map((s) => <button key={s} className="chip-btn" aria-pressed={state === s} onClick={() => { setState(t.topic_id, s); setLocal(s); }}>{STATE_LABEL[s]}</button>)}</div>
      {related.length > 0 && <><h3 className="group-title">موضوع قريب منه</h3>{related.map((r) => <Link key={r.topic_id} to={`/learn/t/${r.topic_id}`} className="card row"><b className="grow">{r.title_parent}</b><ChevronLeft size={18} /></Link>)}</>}
      <Link to="/learn" className="btn ghost block">نرجع لنتعلم سوا</Link>
    </section>
  );
}
