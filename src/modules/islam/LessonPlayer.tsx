import { useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { X, ChevronLeft, RotateCcw, Volume2, Film } from 'lucide-react';
import { Empty } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { lessonById, PLACES, akhlaqId } from './registry';
import type { Lesson, Question } from './types';
import { Blocks } from './Blocks';
import { lessonDone } from './progress';
import { useActiveChild } from '../../core/children/children';
import { youtubeId } from '../videos/youtube';

const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
function speak(text: string) {
  if (!canSpeak || !text) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text); u.lang = 'ar-SA'; u.rate = 0.9;
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith('ar')); if (v) u.voice = v;
  window.speechSynthesis.speak(u);
}

type Step = { kind: 'video' | 'story' | 'learn' | 'evidence' | 'question' | 'commit' | 'done'; group: string; q?: Question };
function buildSteps(l: Lesson): Step[] {
  const s: Step[] = [];
  if (l.scenario) { s.push({ kind: 'video', group: 'الفيديو' }); s.push({ kind: 'story', group: 'القصة' }); }
  else s.push({ kind: 'learn', group: 'نتعلّم' });
  if (l.evidence) s.push({ kind: 'evidence', group: 'الدليل' });
  l.questions.filter((q) => q.type !== 'open').forEach((q) => s.push({ kind: 'question', group: 'سؤال', q }));
  s.push({ kind: 'commit', group: 'هكذا أكون' }, { kind: 'done', group: '' });
  return s;
}

/** Shown on the phone with mom: 30-sec video → story → evidence → question → commitment. */
export function LessonPlayer() {
  const l = lessonById(decodeURIComponent(useParams().id ?? ''));
  const nav = useNavigate();
  const { child } = useActiveChild();
  const [i, setI] = useState(0);
  const [misses, setMisses] = useState(0);
  const steps = useMemo(() => (l ? buildSteps(l) : []), [l]);
  if (!l) return <div className="wrap" style={{ paddingTop: 40 }}><Empty icon={<X size={28} />} text="الدرس غير موجود" /></div>;
  const exit = () => nav(-1);
  const step = steps[i];
  const groups = [...new Set(steps.map((s) => s.group).filter(Boolean))];
  const next = () => setI((x) => Math.min(steps.length - 1, x + 1));
  const stars = misses === 0 ? 3 : misses <= 2 ? 2 : 1;
  const yt = youtubeId(l.videoUrl);
  const narration = () => step.kind === 'story' ? `${l.scenario?.text} ${l.scenario?.question}` : step.kind === 'evidence' ? l.evidence?.explain ?? '' : step.kind === 'question' ? step.q?.prompt ?? '' : step.kind === 'commit' ? l.commitment ?? '' : l.summary;
  const siblings = l.placeId ? PLACES.find((p) => p.id === l.placeId)?.groups.flatMap((g) => g.lessons).map(akhlaqId) ?? [] : [];
  const nextLesson = siblings.map(lessonById).find((x) => x && x.id !== l.id && !lessonDone(child?.id, x.id));

  return (
    <div className="player">
      <div className="bg-photo" style={{ backgroundImage: `url(${IMG.island})` }} aria-hidden />
      <div className="wrap" style={{ paddingTop: 'calc(12px + env(safe-area-inset-top))', paddingBottom: 24, width: '100%', flex: 1, display: 'flex', flexDirection: 'column' }}>
        {step.kind !== 'done' && (
          <div className="row">
            <div className="player-steps">{groups.map((g, n) => { const cur = groups.indexOf(step.group); return <span key={g} className={`ps ${n === cur ? 'on' : n < cur ? 'done' : ''}`}><span>{n + 1}</span>{g}</span>; })}</div>
            {canSpeak && <button className="icon-btn" aria-label="اسمع" onClick={() => speak(narration())}><Volume2 size={20} /></button>}
            <button className="icon-btn" aria-label="خروج" onClick={exit}><X size={20} /></button>
          </div>
        )}
        <main className="player-body" aria-live="polite">
          {step.kind === 'video' && (
            <>
              {yt ? (
                <div className="video-frame" style={{ aspectRatio: yt.vertical ? '9 / 16' : '16 / 9', maxHeight: '70vh', margin: '0 auto' }}>
                  <iframe src={`https://www.youtube-nocookie.com/embed/${yt.id}?rel=0&playsinline=1`} title={l.title} allow="encrypted-media; picture-in-picture" allowFullScreen />
                </div>
              ) : (
                <div className="card stack center">
                  <span className="tile-icon lg" style={{ margin: '0 auto' }}><Film size={28} /></span>
                  <b>فيديو «{l.title}» (30 ثانية) قيد الإنتاج</b>
                  <p className="small muted">لحد ما يجهز: هنشوف القصة متحركة مع الصوت 🔊 في الخطوة الجاية.</p>
                </div>
              )}
              <button className="btn primary block lg" onClick={next}>يلا نشوف الموقف <ChevronLeft size={20} /></button>
            </>
          )}
          {step.kind === 'story' && l.scenario && <StoryStep key={l.id} l={l} childName={child?.name} onWrong={() => setMisses((m) => m + 1)} onNext={next} />}
          {step.kind === 'learn' && (<><div className="scene anim-scene" style={{ background: 'linear-gradient(135deg,#f8e9e4,#e7c1b6)' }}><span className="scene-emoji">{l.icon}</span></div><h2 className="q-title">{l.title}</h2><Blocks blocks={l.blocks} /><button className="btn primary block lg" onClick={next}>التالي <ChevronLeft size={20} /></button></>)}
          {step.kind === 'evidence' && l.evidence && (
            <>
              <p className="story-text anim-in">{l.evidence.kind === 'quran' ? 'تعالَ نعرف ربنا قال إيه:' : 'تعالَ نعرف النبي ﷺ علّمنا إيه:'}</p>
              <div className="evidence anim-in">
                <span className="lbl">{l.evidence.kind === 'quran' ? 'من القرآن الكريم' : 'من السنة النبوية'}</span>
                {l.evidence.text && l.evidence.verified ? <div className="ayah">﴿ {l.evidence.text} ﴾</div> : <p style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.9 }}>{l.evidence.explain}</p>}
                <div className="ref">{l.evidence.ref}</div>
              </div>
              {l.evidence.text && l.evidence.verified ? <p className="story-text" style={{ fontSize: 18 }}>{l.evidence.explain}</p> : <div className="small muted center">⏳ نص الدليل يُعرض بعد المراجعة الشرعية.</div>}
              <button className="btn primary block lg" onClick={next}>التالي <ChevronLeft size={20} /></button>
            </>
          )}
          {step.kind === 'question' && step.q && <QuestionStep key={`${l.id}:${step.q.id}`} q={step.q} onWrong={() => setMisses((m) => m + 1)} onNext={next} />}
          {step.kind === 'commit' && (<><div className="big-stars" aria-hidden><span>★</span><span>★</span><span>★</span></div><div className="commit"><div className="lbl">هكذا أكون</div><p>{l.commitment ?? l.practice[0] ?? 'هطبّق اللي اتعلمته النهارده إن شاء الله.'}</p></div><button className="btn primary block lg" onClick={() => { lessonDone(child?.id, l.id, true, stars); next(); }}>هعمل كده إن شاء الله</button></>)}
          {step.kind === 'done' && (
            <div className="stack center" style={{ paddingTop: '8vh' }}>
              <div className="big-stars">{[0, 1, 2].map((n) => <span key={n} style={{ opacity: n < stars ? 1 : 0.25 }}>★</span>)}</div>
              <h2 style={{ color: 'var(--primary)', fontSize: 26 }}>{l.praise ?? 'ما شاء الله! أحسنت'}</h2>
              <p style={{ fontSize: 18 }}>تفتّحت زهرة في بستانك 🌸</p>
              {nextLesson && <button className="btn primary block lg" onClick={() => { setI(0); setMisses(0); nav(`/lesson/${encodeURIComponent(nextLesson.id)}`, { replace: true }); }}>الدرس الجاي: {nextLesson.title}</button>}
              <button className="btn secondary block" onClick={exit}>رجوع</button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function StoryStep({ l, childName, onWrong, onNext }: { l: Lesson; childName?: string; onWrong: () => void; onNext: () => void }) {
  const sc = l.scenario!;
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState(false);
  return (
    <>
      <div className="scene anim-scene" style={{ background: 'linear-gradient(135deg,#f8e2c7,#cfe6f5)' }} aria-hidden><span className="scene-emoji">{sc.scene}</span><span className="spark s1">✨</span><span className="spark s2">✨</span></div>
      <p className="story-text anim-in">{sc.text}</p>
      {!right ? (
        <>
          <h2 className="q-title">{sc.question}</h2>
          <div className="stack">{sc.options.map((o) => <button key={o.id} className={`choice ${wrong.includes(o.id) ? 'wrong' : ''}`} disabled={wrong.includes(o.id)} onClick={() => { if (o.id === sc.correct) setRight(true); else { setWrong((w) => [...w, o.id]); onWrong(); } }}>{o.label}</button>)}</div>
          {wrong.length > 0 && <div className="notice info">💭 شوف صاحبنا حاسس بإيه… ربنا يحب إننا نعمل إيه؟</div>}
        </>
      ) : (
        <>
          <div className="choice right">{sc.options.find((o) => o.id === sc.correct)?.label}</div>
          <div className="speaker anim-in"><span className="av">🧒</span>{childName ? `أحسنت يا ${childName}!` : 'أحسنت!'}</div>
          <p className="story-text anim-in">{sc.outcome}</p>
          <button className="btn primary block lg" onClick={onNext}>{l.evidence?.kind === 'quran' ? `ربنا قال إيه عن ${l.title}؟` : `النبي ﷺ علّمنا إيه؟`}</button>
        </>
      )}
    </>
  );
}

function QuestionStep({ q, onWrong, onNext }: { q: Question; onWrong: () => void; onNext: () => void }) {
  const [wrong, setWrong] = useState<string[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [ok, setOk] = useState(false);
  if (q.type === 'order') {
    const remaining = (q.options ?? []).filter((o) => !order.includes(o.id));
    const correct = Array.isArray(q.correct) && order.length === q.correct.length && order.every((x, k) => x === (q.correct as string[])[k]);
    return (
      <>
        <h2 className="q-title">{q.prompt}</h2>
        <ol className="numbered">{order.map((id) => { const o = q.options!.find((x) => x.id === id)!; return <li key={id}>{o.icon} {o.label}</li>; })}</ol>
        <div className="grid c2">{remaining.map((o) => <button key={o.id} className="choice" onClick={() => setOrder([...order, o.id])}>{o.icon} {o.label}</button>)}</div>
        {!remaining.length && !correct && <div className="notice info">💭 الترتيب محتاج تعديل — جرّب تاني</div>}
        <div className="row"><button className="btn secondary" onClick={() => { if (!remaining.length && !correct) onWrong(); setOrder([]); }}><RotateCcw size={18} /> إعادة</button><button className="btn primary grow" disabled={!correct} onClick={onNext}>التالي</button></div>
      </>
    );
  }
  return (
    <>
      <h2 className="q-title">{q.prompt}</h2>
      <div className={q.type === 'picture' ? 'grid c2' : 'stack'}>
        {q.options?.map((o) => <button key={o.id} className={`choice ${ok && o.id === q.correct ? 'right' : ''} ${wrong.includes(o.id) ? 'wrong' : ''}`} disabled={ok || wrong.includes(o.id)} onClick={() => { if (o.id === q.correct) setOk(true); else { setWrong((w) => [...w, o.id]); onWrong(); } }}>{o.icon && <span style={{ fontSize: 26 }}>{o.icon}</span>}{o.label}</button>)}
      </div>
      {wrong.length > 0 && !ok && <div className="notice info">💭 محاولة حلوة! جرّب تاني</div>}
      {ok && <button className="btn primary block lg" onClick={onNext}>🌟 صح! التالي</button>}
    </>
  );
}
