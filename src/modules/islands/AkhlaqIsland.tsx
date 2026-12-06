import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Play } from 'lucide-react';
import { HelpButton, HowItWorks, ReviewNote, Screen, Sheet } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { AKHLAQ, PLACES, akhlaqId, lessonById, type IslandPlace } from '../islam/registry';
import { lessonProgress } from '../islam/progress';

export function AkhlaqIsland() {
  const nav = useNavigate();
  const [place, setPlace] = useState<IslandPlace | null>(null);
  const [help, setHelp] = useState(false);
  const { child } = useActiveChild();
  const done = new Set(useCollection(lessonProgress).filter((p) => p.childId === child?.id).map((p) => p.lessonId));
  const prog = useMemo(() => Object.fromEntries(PLACES.map((p) => { const ids = p.groups.flatMap((g) => g.lessons).map(akhlaqId); return [p.id, { done: ids.filter((i) => done.has(i)).length, total: ids.length }]; })), [done]);
  const next = PLACES.flatMap((p) => p.groups.flatMap((g) => g.lessons)).map(akhlaqId).find((id) => !done.has(id));
  const open = (id: string) => nav(`/lesson/${encodeURIComponent(id)}`);
  return (
    <Screen bg={IMG.island} title="جزيرة الأخلاق" sub="في البيت والمسجد والمدرسة ومع الناس" back="/islands" actions={<HelpButton onClick={() => setHelp(true)} />}>
      <HowItWorks id="akhlaq" title="إزاي تستخدميها مع طفلك؟" open={help} onClose={() => setHelp(false)} steps={['اقعدي جنبه وامسكوا الموبايل سوا، واضغطي على مكان في الجزيرة.', 'كل درس: فيديو 30 ثانية، ثم «تعمل إيه؟»، ثم الدليل، ثم «هكذا أكون».', 'زرار 🔊 بيقرأ له، وبعد كل درس تتفتح زهرة 🌸']} />
      <div className="map-wrap" role="group" aria-label="خريطة جزيرة الأخلاق">
        <img src={IMG.island} alt="" width={1422} height={600} />
        {PLACES.map((p) => { const [l, t, w, h] = p.hotspot; return (
          <button key={p.id} className="hotspot" style={{ left: `${l}%`, top: `${t}%`, width: `${w}%`, height: `${h}%` }} aria-label={`${p.name} — ${prog[p.id].done} من ${prog[p.id].total}`} onClick={() => setPlace(p)}>
            <span className="hs-badge">{prog[p.id].done}/{prog[p.id].total}</span>
          </button>
        ); })}
      </div>
      {next && <button className="btn primary block lg" onClick={() => open(next)}><Play size={18} /> ابدأ التعلّم: {lessonById(next)?.title}</button>}
      <div className="grid c2">{PLACES.map((p) => <button key={p.id} className="card" onClick={() => setPlace(p)}><b style={{ color: 'var(--primary)' }}>{p.name}</b><div className="small muted">{p.subtitle} • {prog[p.id].done} من {prog[p.id].total}</div></button>)}</div>
      <ReviewNote text="الأدلة الشرعية في الدروس بانتظار المراجعة — المعروض شرح مبسّط ورقم الآية." />
      <Sheet open={!!place} onClose={() => setPlace(null)} title={place ? `${place.name} — ${place.subtitle}` : ''}>
        {place?.groups.map((g) => (
          <div key={g.title}>
            <div className="group-title">{g.title}</div>
            <div className="grid c2 md3">
              {g.lessons.filter((t) => AKHLAQ[t]).map((t) => { const id = akhlaqId(t); const d = done.has(id); return (
                <button key={id} className={`lesson-tile ${d ? 'done' : ''}`} onClick={() => open(id)}>
                  <span className="ic">{d ? <Check size={20} /> : AKHLAQ[t].icon}</span><span className="t">{t}</span>
                </button>
              ); })}
            </div>
          </div>
        ))}
      </Sheet>
    </Screen>
  );
}
