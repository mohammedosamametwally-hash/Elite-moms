import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Check, Play, RotateCcw } from 'lucide-react';
import { Empty, Screen, toast, useOnline } from '../../ui/kit';
import { AddPhotoButton } from '../../ui/photos';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { calendarEvents, setStatus } from '../../core/calendar/calendar';
import { album } from '../../core/media/album';
import { formatArabicDate, localDate } from '../../core/ids';
import { AYAT_AL_KURSI, PLAYLIST, STATUS_META, SURAH_VIDEOS, surahByN, surahProgress, type SurahStatus } from './quranData';
import { chunkLabel, chunksFor, doneChunks, planId, quranPlans, surahStatus } from './quranPlan';

const CHOICES: SurahStatus[] = ['listening', 'learning', 'memorized', 'review'];

/** Surah page: picture card with the video under it (like activities), repetition counter, status and plan sittings. */
export function SurahPage() {
  const { n = '' } = useParams();
  const kursi = n === 'kursi';
  const surah = kursi ? undefined : surahByN(Number(n));
  const { child } = useActiveChild();
  const online = useOnline();
  const events = useCollection(calendarEvents);
  const plan = useCollection(quranPlans).find((p) => p.childId === child?.id && p.active);
  useCollection(surahProgress);
  const photos = useCollection(album);
  const [play, setPlay] = useState(false);
  const [vid, setVid] = useState(0);
  const [count, setCount] = useState(0);
  if (!kursi && !surah) return <Screen title="جزيرة القرآن" back="/islands/quran"><Empty icon="📗" text="السورة مش موجودة" /></Screen>;
  const title = kursi ? AYAT_AL_KURSI.title : `سورة ${surah!.name}`;
  const videos = kursi ? [{ id: AYAT_AL_KURSI.videoId }] : SURAH_VIDEOS[surah!.n] ?? [];
  const reps = plan?.reps ?? 7;
  const done = child ? doneChunks(events, child.id) : new Set<string>();
  const st = kursi ? (child ? surahProgress.get(`${child.id}:255`)?.status ?? 'none' : 'none') : surahStatus(surah!.n, child?.id, done, plan?.portion);
  const parts = plan && surah ? chunksFor(plan.portion).filter((c) => c.surah.n === surah.n) : [];
  const evOf = (key: string) => events.find((e) => e.planId === (child ? planId(child.id) : '') && e.notes === `chunk:${key}`);
  const today = localDate();
  const firstSurahPhoto = child && photos.some((p) => p.refId === 'surah' && p.childIds.includes(child.id));
  const setSt = (s: SurahStatus) => {
    if (!child) return toast('أضيفي طفل أولًا');
    const num = kursi ? 255 : surah!.n;
    const cur = surahProgress.get(`${child.id}:${num}`);
    if (cur?.status === s) { surahProgress.remove(cur.id); return; }
    surahProgress.upsert({ id: `${child.id}:${num}`, childId: child.id, surah: num, status: s, lastReview: today });
    if (s === 'memorized') toast(`ما شاء الله! ${child.name} حفظ ${title} 🌟`);
  };
  return (
    <Screen title={title} sub={kursi ? `${AYAT_AL_KURSI.ref} • برّه الخطة` : `${surah!.ayahs} آيات • ${STATUS_META[st].label}`} back="/islands/quran">
      {play && videos[vid] ? (
        <div className="video-frame" style={{ aspectRatio: '16 / 9' }}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${videos[vid].id}?autoplay=1&rel=0&playsinline=1`} title={title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <div className="surah-card">
          <span className="sc-name">{kursi ? 'آية الكرسي' : surah!.name}</span>
          <span className="sc-sub">{kursi ? AYAT_AL_KURSI.ref : `${surah!.ayahs} آيات`}</span>
          {videos.length > 0 && <button className="btn primary" disabled={!online} onClick={() => setPlay(true)}><Play size={18} /> {online ? 'فيديو الحفظ' : 'الفيديو محتاج نت'}</button>}
        </div>
      )}
      {videos.length > 1 && <div className="chips">{videos.map((v, i) => <button key={v.id} className="chip-btn" aria-pressed={vid === i} onClick={() => { setVid(i); setPlay(true); }}>{v.label ?? 'الفيديو الكامل'}</button>)}</div>}
      {!kursi && surah!.n === 78 && <div className="notice info small">قائمة الفيديوهات فيها المقطع التاني من النبأ بس — المقطع الأول هيتضاف.</div>}
      <div className="small muted">الفيديو من «{PLAYLIST.channel}»</div>

      <section className="card stack" style={{ alignItems: 'center', textAlign: 'center' }}>
        <div className="card-title">🔁 عدّاد التكرار</div>
        <div className="star-track" aria-label={`${count} من ${reps}`}>{Array.from({ length: reps }, (_, i) => <span key={i} className={`s ${i < count ? 'on' : ''}`}>⭐</span>)}</div>
        <div className="row" style={{ justifyContent: 'center' }}>
          <button className="btn primary lg" onClick={() => setCount((c) => { const x = Math.min(reps, c + 1); if (x === reps && c < reps) toast('برافو! كمّلتوا التكرار 🎉'); return x; })}>كررناها مرة</button>
          <button className="icon-btn" aria-label="من الأول" onClick={() => setCount(0)}><RotateCcw size={18} /></button>
        </div>
        <span className="small muted">كل آية {reps} مرات — اسمعوها، رددوها، وبعدين من غير الفيديو</span>
      </section>

      <section className="card">
        <div className="card-title">حالة {child?.name ?? 'طفلك'} مع {kursi ? 'الآية' : 'السورة'}</div>
        <div className="grid c2" style={{ marginTop: 10 }}>{CHOICES.map((o) => <button key={o} className="tile" aria-pressed={st === o} onClick={() => setSt(o)}><span className="ti">{STATUS_META[o].icon}</span>{STATUS_META[o].label}</button>)}</div>
        {st === 'memorized' && child && !firstSurahPhoto && <div style={{ marginTop: 10 }}><AddPhotoButton className="btn soft block" childIds={[child.id]} kind="milestone" refId="surah" title="أول سورة حفظها" label="صورة للذكرى: أول سورة حفظها" /></div>}
      </section>

      {parts.length > 0 && (
        <section className="card flat list">
          <div className="small muted" style={{ padding: '8px 4px 0', fontWeight: 800 }}>القعدات في الخطة</div>
          {parts.map((c) => { const ev = evOf(c.key); const ok = done.has(c.key); return (
            <div key={c.key} className="list-row">
              <span className="tile-icon" style={ok ? { background: 'var(--ok-soft)' } : undefined}>{ok ? '✓' : '📖'}</span>
              <span className="grow"><div className="t">{chunkLabel(c)}</div><div className="d">{ev ? formatArabicDate(ev.date) : 'خلصت قبل كده'}</div></span>
              {ev && !ok && ev.date <= today && <button className="btn soft sm" onClick={() => setStatus(ev.id, 'done')}><Check size={14} /> خلّصنا</button>}
            </div>
          ); })}
        </section>
      )}
    </Screen>
  );
}
