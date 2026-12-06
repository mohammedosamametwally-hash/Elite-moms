import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Search as SearchIcon } from 'lucide-react';
import { HelpButton, HowItWorks, ReviewNote, Screen, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { localDate } from '../../core/ids';
import { CHANNEL_QUERY, STATUS_META, SURAHS, SURAH_VIDEOS, surahProgress, type Surah, type SurahStatus } from './quranData';
import { videos } from '../videos/videosData';

const ORDER: SurahStatus[] = ['none', 'listening', 'learning', 'memorized'];

/** Juz ʿAmma: listen → learn → memorised, per child, with gentle review. */
export function QuranIsland() {
  const { child } = useActiveChild();
  const [help, setHelp] = useState(false);
  const [sel, setSel] = useState<Surah | null>(null);
  const prog = useCollection(surahProgress).filter((p) => p.childId === child?.id);
  const lib = useCollection(videos);
  const st = (n: number): SurahStatus => prog.find((p) => p.surah === n)?.status ?? 'none';
  const memorized = SURAHS.filter((s) => st(s.n) === 'memorized').length;
  const review = SURAHS.filter((s) => st(s.n) === 'memorized').sort((a, b) => (prog.find((p) => p.surah === a.n)?.lastReview ?? '').localeCompare(prog.find((p) => p.surah === b.n)?.lastReview ?? '')).slice(0, 3);
  const set = (s: Surah, status: SurahStatus) => {
    if (!child) return toast('أضيفي طفل أولًا');
    surahProgress.upsert({ id: `${child.id}:${s.n}`, childId: child.id, surah: s.n, status, lastReview: localDate() });
    if (status === 'memorized') toast(`ما شاء الله! ${child.name} حفظ سورة ${s.name} 🌟`);
  };
  const videoFor = (s: Surah) => SURAH_VIDEOS[s.n] ?? lib.find((v) => v.category === 'quran' && v.title.includes(s.name))?.id;

  return (
    <Screen bg={IMG.islamic} title="جزيرة القرآن" sub={`جزء عمّ — ${child?.name ?? 'طفلك'} حفظ ${memorized} من ${SURAHS.length}`} back="/islands" actions={<HelpButton onClick={() => setHelp(true)} />}>
      <HowItWorks id="quran" title="إزاي نحفظ مع بعض؟" open={help} onClose={() => setHelp(false)} steps={['ابدأوا من أقصر سورة: اسمعوها كذا مرة بفيديو الترديد.', 'علّمي حالتها: بيسمعها ← بيحفظها ← حفظها.', 'كل أسبوع راجعوا السور اللي حفظها (بتظهر تحت «مراجعة»).']} />
      <section className="card"><div className="progress star"><i style={{ width: `${(memorized / SURAHS.length) * 100}%` }} /></div><div className="small muted" style={{ marginTop: 6 }}>حفظ {memorized} سورة 🌟</div></section>
      {review.length > 0 && <section className="card tint"><b>مراجعة الأسبوع:</b> {review.map((s) => s.name).join('، ')}</section>}
      <div className="card flat list">
        {SURAHS.map((s) => { const status = st(s.n); return (
          <button key={s.n} className="list-row" onClick={() => setSel(s)}>
            <span className="tile-icon" style={status === 'memorized' ? { background: 'var(--ok-soft)' } : undefined}>{STATUS_META[status].icon}</span>
            <span className="grow"><div className="t">سورة {s.name}</div><div className="d">{s.ayahs} آيات • {STATUS_META[status].label}</div></span>
          </button>
        ); })}
      </div>
      <ReviewNote text="روابط الفيديوهات تُراجع قبل الإطلاق (قارئ معتمد، بدون موسيقى، بدون تصوير غير مناسب)." />
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel ? `سورة ${sel.name}` : ''}>
        {sel && (
          <div className="stack">
            {videoFor(sel) ? <Link className="btn primary block lg" to={`/videos/play/${videoFor(sel)}`}><Play size={18} /> فيديو الترديد</Link>
              : <a className="btn secondary block" href={`https://www.youtube.com/results?search_query=${encodeURIComponent(`${CHANNEL_QUERY} سورة ${sel.name}`)}`} target="_blank" rel="noopener noreferrer"><SearchIcon size={18} /> ابحثي عن فيديو الترديد</a>}
            <div className="field">حالة {child?.name ?? 'طفلك'} مع السورة
              <div className="grid c2">{ORDER.map((o) => <button key={o} className="tile" aria-pressed={st(sel.n) === o} onClick={() => set(sel, o)}><span className="ti">{STATUS_META[o].icon}</span>{STATUS_META[o].label}</button>)}</div>
            </div>
          </div>
        )}
      </Sheet>
    </Screen>
  );
}
