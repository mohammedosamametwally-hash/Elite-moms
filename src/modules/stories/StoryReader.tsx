import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarPlus, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { Art, Empty, FavButton, OriginBadge, Screen } from '../../ui/kit';
import { AddToCalendar } from '../../ui/AddToCalendar';
import { storyById, type Story } from './storiesData';
import { asset } from '../../ui/assets';

export function StoryReader() {
  const { id = '' } = useParams();
  const s = storyById(id);
  const [i, setI] = useState(0);
  const [cal, setCal] = useState(false);
  useEffect(() => { window.scrollTo(0, 0); }, [i]);
  if (!s) return <Screen title="القصة" back="/stories"><Empty icon="📖" text="القصة مش موجودة" /></Screen>;
  // Picture stories open on their cover; text stories go straight to page 1.
  // Stories with a cover open on it; picture stories carry their text inside the image.
  const withCover = s.pictureOnly || Boolean(s.cover.path);
  const pages = withCover ? [{ pageNumber: 0, image: s.cover, text: undefined }, ...s.pages.filter((p) => p.text || s.pictureOnly)] : s.pages.filter((p) => p.text);
  const end = i >= pages.length;
  const p = pages[i];
  const go = (n: number) => setI(Math.max(0, Math.min(pages.length, n)));
  const label = withCover ? (i === 0 ? 'الغلاف' : `صفحة ${i} من ${pages.length - 1}`) : `${i + 1} / ${pages.length}`;
  return (
    <Screen title={s.title} sub={s.valueKeys.filter((v) => v !== s.title).join(' • ') || undefined} back="/stories" actions={<><FavButton kind="story" id={s.id} /><button className="icon-btn" aria-label="قصة الليلة في التقويم" onClick={() => setCal(true)}><CalendarPlus size={20} /></button></>}>
      <OriginBadge origin={s.origin} />
      {!end && p ? (
        <>
          {s.pictureOnly && p.image.path
            ? <PicturePage src={p.image.path} alt={p.image.alt ?? s.title} next={pages[i + 1]?.image.path} onNext={() => go(i + 1)} onPrev={() => go(i - 1)} />
            : p.image.path
              ? <>
                  <img className="story-illus" src={asset(p.image.path)} alt={p.image.alt ?? s.title} decoding="async" />
                  {p.text ? <div className="card"><p className="story-text" style={{ whiteSpace: 'pre-line' }}>{p.text}</p>
                    <button className="btn soft" style={{ marginTop: 10 }} onClick={() => speak(p.text)}><Volume2 size={18} /> اسمعي</button></div>
                    : <div className="card center"><b style={{ fontSize: 20 }}>{s.title}</b>{s.summary && <p className="small muted" style={{ marginTop: 6 }}>{s.summary}</p>}</div>}
                  {pages[i + 1]?.image.path && <link rel="prefetch" href={asset(pages[i + 1].image.path!)} />}
                </>
              : <><Art media={p.image} size={72} /><div className="card"><p className="story-text" style={{ whiteSpace: 'pre-line' }}>{p.text}</p>
                <button className="btn soft" style={{ marginTop: 10 }} onClick={() => speak(p.text)}><Volume2 size={18} /> اسمعي</button></div></>}
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button className="btn secondary" disabled={i === 0} onClick={() => go(i - 1)}><ChevronRight size={18} /> السابقة</button>
            <span className="small muted">{label}</span>
            <button className="btn primary" onClick={() => go(i + 1)}>{i === 0 && withCover ? 'نبدأ' : i === pages.length - 1 ? 'خلصت' : 'التالية'} <ChevronLeft size={18} /></button>
          </div>
        </>
      ) : <StoryEnd s={s} again={() => setI(0)} />}
      <AddToCalendar open={cal} onClose={() => setCal(false)} group="story" groupTitle="🌙 قصة الليلة" title={s.title} link={`/stories/${s.id}`} heading="قصة الليلة" />
    </Screen>
  );
}

/** Full picture page (text is inside the image). Swipe or tap a side to turn pages (RTL: left = next). */
function PicturePage({ src, alt, next, onNext, onPrev }: { src: string; alt: string; next?: string; onNext: () => void; onPrev: () => void }) {
  const x0 = useRef<number | null>(null);
  useEffect(() => { if (next) { const im = new Image(); im.src = asset(next); } }, [next]);
  return (
    <div className="story-page"
      onTouchStart={(e) => { x0.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { if (x0.current === null) return; const dx = e.changedTouches[0].clientX - x0.current; x0.current = null; if (Math.abs(dx) > 50) (dx > 0 ? onNext : onPrev)(); }}>
      <img src={asset(src)} alt={alt} decoding="async" />
      <button className="zone next" aria-label="الصفحة التالية" onClick={onNext} />
      <button className="zone prev" aria-label="الصفحة السابقة" onClick={onPrev} />
    </div>
  );
}

function StoryEnd({ s, again }: { s: Story; again: () => void }) {
  const qs = [['🔎 حصل إيه؟', s.questions.what], ['💗 حسّ بإيه؟', s.questions.feel], ['🙋 وإنت؟', s.questions.you]].filter((x) => x[1]) as [string, string][];
  return (
    <>
      {s.lesson && <section className="card tint"><div className="card-title">🌟 الدرس</div><p style={{ marginTop: 6 }}>{s.lesson}</p>{s.evidence && <div className="small muted" style={{ marginTop: 6 }}>📖 {s.evidence}</div>}</section>}
      <section className="card"><div className="card-title">اسأليه قبل النوم</div>
        {qs.length ? <ul className="ticks" style={{ marginTop: 8 }}>{qs.map(([k, v]) => <li key={k}><span><b>{k}</b> {v}</span></li>)}</ul>
          : <p className="small muted" style={{ marginTop: 6 }}>حصل إيه في القصة؟ البطل حسّ بإيه؟ ولو كنت مكانه هتعمل إيه؟</p>}
      </section>
      <button className="btn secondary block" onClick={again}>نقرأها تاني</button>
    </>
  );
}

function speak(t?: string) {
  if (!t || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.9; speechSynthesis.speak(u);
}
