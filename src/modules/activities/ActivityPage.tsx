import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { CalendarPlus, Check, Play } from 'lucide-react';
import { Art, Empty, FavButton, Screen, Sheet, toast, useOnline } from '../../ui/kit';
import { useCollection } from '../../core/storage/useCollection';
import { formatArabicDate, localDate, uid } from '../../core/ids';
import { activityLog, type ActivityLog } from '../discover/recommend';
import { AddToCalendar } from '../../ui/AddToCalendar';
import { AddPhotoButton } from '../../ui/photos';
import { useActiveChild } from '../../core/children/children';
import { youtubeId } from '../videos/youtube';
import { activityById, catOf } from './activitiesData';

export function ActivityPage() {
  const { id = '' } = useParams();
  const a = activityById(id);
  const { child } = useActiveChild();
  const online = useOnline();
  const [cal, setCal] = useState(false);
  const [play, setPlay] = useState(false);
  const [done, setDone] = useState(false);
  const [fb, setFb] = useState<Pick<ActivityLog, 'enjoyed' | 'level'>>({});
  const log = useCollection(activityLog);
  if (!a) return <Screen title="النشاط" back="/activities"><Empty icon="🎨" text="النشاط مش موجود" /></Screen>;
  const yt = youtubeId(a.videoUrl);
  return (
    <Screen title={a.title} sub={catOf(a.categoryId)?.name} back="/activities" actions={<FavButton kind="activity" id={a.id} />}>
      {play && yt ? (
        <div className="video-frame" style={{ aspectRatio: yt.vertical ? '9 / 16' : '16 / 9', maxHeight: '70vh', marginInline: 'auto' }}>
          <iframe src={`https://www.youtube-nocookie.com/embed/${yt.id}?autoplay=1&rel=0&playsinline=1`} title={a.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <Art media={a.image} />
          {yt && online && <button className="btn primary" style={{ position: 'absolute', bottom: 12, insetInlineStart: 12 }} onClick={() => setPlay(true)}><Play size={18} /> شوفي الفيديو</button>}
        </div>
      )}
      <div className="facts">
        {a.durationText && <div className="fact"><small>المدة</small><b>{a.durationText}</b></div>}
        <div className="fact"><small>الأدوات</small><b>{a.materials.length}</b></div>
        <div className="fact"><small>الخطوات</small><b>{a.steps.length}</b></div>
      </div>
      {a.materials.length > 0 && <section className="card"><div className="card-title">🧺 هنحتاج</div><div className="material-list" style={{ marginTop: 10 }}>{a.materials.map((m) => <span key={m}>{m}</span>)}</div></section>}
      <section className="card"><div className="card-title">👣 الخطوات</div><ol className="numbered" style={{ marginTop: 10 }}>{a.steps.map((s) => <li key={s}>{s}</li>)}</ol></section>
      {a.skills.length > 0 && <section className="card"><div className="card-title">🌱 بينمّي</div><ul className="ticks" style={{ marginTop: 8 }}>{a.skills.map((s) => <li key={s}>{s}</li>)}</ul></section>}
      {a.safety.length > 0 && <div className="notice">⚠️ {a.safety.join(' • ')}</div>}
      {(() => { const last = log.filter((l) => l.activityId === a.id && l.childId === child?.id).sort((x, y) => y.date.localeCompare(x.date))[0]; return last ? <div className="notice ok small">✓ عملتوه آخر مرة {formatArabicDate(last.date)}{last.enjoyed === 'yes' ? ' — وكان مبسوط 😍' : ''}</div> : null; })()}
      <div className="action-bar">
        <button className="btn primary" onClick={() => setDone(true)}><Check size={18} /> خلّصناه</button>
        <button className="btn secondary" onClick={() => setCal(true)}><CalendarPlus size={18} /> في التقويم</button>
      </div>
      <Sheet open={done} onClose={() => setDone(false)} title="برافو عليكم! 🎉">
        <div className="stack">
          <div className="field">{child?.name ?? 'طفلك'} استمتع؟
            <div className="chips">{([['yes', '😍 جدًا'], ['meh', '🙂 عادي'], ['no', '😕 لأ']] as const).map(([v, l]) => <button key={v} className="chip-btn" aria-pressed={fb.enjoyed === v} onClick={() => setFb({ ...fb, enjoyed: v })}>{l}</button>)}</div>
          </div>
          <div className="field">كان مناسب لسنه؟
            <div className="chips">{([['easy', 'سهل عليه'], ['right', 'مظبوط'], ['hard', 'صعب عليه']] as const).map(([v, l]) => <button key={v} className="chip-btn" aria-pressed={fb.level === v} onClick={() => setFb({ ...fb, level: v })}>{l}</button>)}</div>
          </div>
          <button className="btn primary block lg" onClick={() => { if (!child) return toast('أضيفي طفل أولًا'); activityLog.upsert({ id: uid('alog'), childId: child.id, activityId: a.id, date: localDate(), ...fb }); setDone(false); setFb({}); toast('اتسجل ✓ — هنقترح حاجات أحسن بعد كده'); }}>حفظ</button>
          {child && <AddPhotoButton className="btn soft block" childIds={[child.id]} kind="moment" refId={a.id} title={a.title} />}
        </div>
      </Sheet>
      <AddToCalendar open={cal} onClose={() => setCal(false)} group="activity" groupTitle="🎨 نشاط مع ماما" title={a.title} link={`/activities/${a.id}`} />
    </Screen>
  );
}
