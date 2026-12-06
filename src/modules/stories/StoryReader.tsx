import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarPlus, ChevronLeft, ChevronRight, Volume2 } from 'lucide-react';
import { Art, Empty, FavButton, OriginBadge, Screen } from '../../ui/kit';
import { AddToCalendar } from '../../ui/AddToCalendar';
import { storyById } from './storiesData';

export function StoryReader() {
  const { id = '' } = useParams();
  const s = storyById(id);
  const [i, setI] = useState(0);
  const [cal, setCal] = useState(false);
  if (!s) return <Screen title="القصة" back="/stories"><Empty icon="📖" text="القصة مش موجودة" /></Screen>;
  const pages = s.pages.filter((p) => p.text);
  const end = i >= pages.length;
  const p = pages[i];
  const speak = (t?: string) => { if (!t || !('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.9; speechSynthesis.speak(u); };
  const qs = [['🔎 حصل إيه؟', s.questions.what], ['💗 حسّ بإيه؟', s.questions.feel], ['🙋 وإنت؟', s.questions.you]].filter((x) => x[1]) as [string, string][];
  return (
    <Screen title={s.title} sub={s.valueKeys.join(' • ')} back="/stories" actions={<><FavButton kind="story" id={s.id} /><button className="icon-btn" aria-label="قصة الليلة في التقويم" onClick={() => setCal(true)}><CalendarPlus size={20} /></button></>}>
      <OriginBadge origin={s.origin} />
      {!end && p ? (
        <>
          <Art media={p.image} size={72} />
          <div className="card"><p className="story-text" style={{ whiteSpace: 'pre-line' }}>{p.text}</p>
            <button className="btn soft" style={{ marginTop: 10 }} onClick={() => speak(p.text)}><Volume2 size={18} /> اسمعي</button></div>
          <div className="row" style={{ justifyContent: 'space-between' }}>
            <button className="btn secondary" disabled={i === 0} onClick={() => setI(i - 1)}><ChevronRight size={18} /> السابقة</button>
            <span className="small muted">{i + 1} / {pages.length}</span>
            <button className="btn primary" onClick={() => setI(i + 1)}>{i === pages.length - 1 ? 'خلصت' : 'التالية'} <ChevronLeft size={18} /></button>
          </div>
        </>
      ) : (
        <>
          {s.lesson && <section className="card tint"><div className="card-title">🌟 الدرس</div><p style={{ marginTop: 6 }}>{s.lesson}</p></section>}
          <section className="card"><div className="card-title">اسأليه قبل النوم</div>
            {qs.length ? <ul className="ticks" style={{ marginTop: 8 }}>{qs.map(([k, v]) => <li key={k}><span><b>{k}</b> {v}</span></li>)}</ul>
              : <p className="small muted" style={{ marginTop: 6 }}>حصل إيه في القصة؟ البطل حسّ بإيه؟ ولو كنت مكانه هتعمل إيه؟</p>}
          </section>
          <button className="btn secondary block" onClick={() => setI(0)}>نقرأها تاني</button>
        </>
      )}
      <AddToCalendar open={cal} onClose={() => setCal(false)} group="story" groupTitle="🌙 قصة الليلة" title={s.title} link={`/stories/${s.id}`} heading="قصة الليلة" />
    </Screen>
  );
}
