import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Volume2 } from 'lucide-react';
import { ReviewNote, Screen } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { ADHKAR } from './adhkarData';

function speak(t: string) {
  if (!('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'ar-SA'; u.rate = 0.85; window.speechSynthesis.speak(u);
}

/** The child's day with its adhkar, from waking up to sleeping. */
export function AdhkarIsland() {
  const want = useSearchParams()[0].get('d');
  useEffect(() => { if (want) document.getElementById(`dhikr-${want}`)?.scrollIntoView({ block: 'center' }); }, [want]);
  const times = [...new Set(ADHKAR.map((d) => d.time))];
  return (
    <Screen bg={IMG.islamic} title="جزيرة الأذكار" sub="ذكر في كل لحظة من يومه" back="/islands">
      <section className="card tint small">ابدئي بذكر واحد في الأسبوع. قوليه أنتِ قدامه في نفس الموقف كل يوم لحد ما يقوله لوحده 🌸</section>
      {times.map((t) => (
        <section key={t} className="timeline">
          <div className="tl-year">{t}</div>
          <div className="stack">
            {ADHKAR.filter((d) => d.time === t).map((d) => (
              <div key={d.id} id={`dhikr-${d.id}`} className="card" style={want === d.id ? { outline: '3px solid var(--primary)' } : undefined}>
                <div className="row"><span className="tile-icon">{d.icon}</span><b className="grow">{d.when}</b><button className="icon-btn sm" aria-label="اسمع" onClick={() => speak(d.text)}><Volume2 size={16} /></button></div>
                <p style={{ fontFamily: "'Amiri', serif", fontSize: 21, lineHeight: 1.9, marginTop: 8 }}>{d.text}</p>
                <div className="small muted">{d.ref} • ⏳ بانتظار المراجعة</div>
                <div className="small" style={{ marginTop: 4 }}>💡 {d.tip}</div>
              </div>
            ))}
          </div>
        </section>
      ))}
      <ReviewNote text="نصوص الأذكار من حصن المسلم وتُراجع شرعيًا قبل الإطلاق، ويُضاف لها صوت قارئ معتمد." />
    </Screen>
  );
}
