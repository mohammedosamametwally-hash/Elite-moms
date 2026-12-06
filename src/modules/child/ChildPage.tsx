import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import { Empty, Screen, Seg, Sheet, toast } from '../../ui/kit';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { AddPhotoButton, PhotoThumb } from '../../ui/photos';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild, type Child } from '../../core/children/children';
import { ageInMonths, ageText } from '../../core/children/age';
import { album, MAX_PHOTOS_PER_CHILD, photosOfChild } from '../../core/media/album';
import { schedules, KIND_META, type ScheduleKind } from '../../core/calendar/schedules';
import { DAY_NAMES, formatArabicDate, localDate, uid } from '../../core/ids';
import { lessonProgress } from '../islam/progress';
import { surahProgress } from '../islands/quranData';
import { weekProgress } from '../program/programStore';
import { agreements } from '../rewards/rewardsData';
import { ChildSetup } from './ChildSetup';
import { GOALS } from '../../core/children/goals';
import { bandFor, growth, MEMORY_MILESTONES, VACCINES, vaccineDate, vaccinesDone } from './childData';

type Tab = 'growth' | 'health' | 'schedule' | 'memories' | 'journey';

export function ChildPage() {
  const { child, age } = useActiveChild();
  const [tab, setTab] = useState<Tab>('growth');
  const [setup, setSetup] = useState(false);
  if (!child) return <Screen title="ملف طفلي" back="/"><Empty icon="👶" text="أضيفي طفلك الأول"><Link className="btn primary" to="/children">إضافة طفل</Link></Empty></Screen>;
  return (
    <Screen title={child.name} sub={ageText(age)} back="/" actions={<ChildSwitcher />}>
      <section className="card row" style={{ alignItems: 'flex-start' }}>
        <span className="grow"><b className="small">أهدافنا</b>
          <div className="tags" style={{ marginTop: 6 }}>{child.goals?.length ? child.goals.map((g) => <span key={g} className="tag rose">{GOALS[g].icon} {GOALS[g].label}</span>) : <span className="small muted">لسه ما اخترتيش — اختاري عشان الاقتراحات تبقى على مقاسه</span>}</div>
          {child.dailyMinutes && <div className="small muted" style={{ marginTop: 6 }}>⏱️ {child.dailyMinutes} دقيقة في اليوم</div>}</span>
        <button className="btn soft sm" onClick={() => setSetup(true)}>{child.goals?.length ? 'تعديل' : 'اختاري'}</button>
      </section>
      <ChildSetup child={child} open={setup} onClose={() => setSetup(false)} />
      <Seg value={tab} onChange={setTab} options={[{ id: 'growth', label: 'النمو' }, { id: 'health', label: 'الصحة' }, { id: 'schedule', label: 'جدوله' }, { id: 'memories', label: 'ذكريات' }, { id: 'journey', label: 'رحلته' }]} />
      {tab === 'growth' && <Growth child={child} />}
      {tab === 'health' && <Health child={child} />}
      {tab === 'schedule' && <Schedule child={child} />}
      {tab === 'memories' && <Memories child={child} />}
      {tab === 'journey' && <Journey child={child} />}
    </Screen>
  );
}

function Growth({ child }: { child: Child }) {
  const list = useCollection(growth).filter((g) => g.childId === child.id).sort((a, b) => b.date.localeCompare(a.date));
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ date: localDate(), w: '', h: '' });
  const band = bandFor(ageInMonths(child.birthDate));
  const save = () => {
    const w = parseFloat(f.w), h = parseFloat(f.h);
    if (!w && !h) return toast('اكتبي الوزن أو الطول');
    growth.upsert({ id: uid('gr'), childId: child.id, date: f.date, weightKg: w || undefined, heightCm: h || undefined });
    setOpen(false); setF({ date: localDate(), w: '', h: '' });
  };
  const last = list[0];
  return (
    <>
      <div className="facts">
        <div className="fact"><small>الوزن</small><b>{last?.weightKg ? `${last.weightKg} كجم` : '—'}</b></div>
        <div className="fact"><small>الطول</small><b>{last?.heightCm ? `${last.heightCm} سم` : '—'}</b></div>
        <div className="fact"><small>آخر قياس</small><b>{last ? formatArabicDate(last.date, { day: 'numeric', month: 'short' }) : '—'}</b></div>
      </div>
      <button className="btn secondary block" onClick={() => setOpen(true)}><Plus size={18} /> قياس جديد</button>
      {list.length > 0 && <div className="card flat list">{list.map((g) => <div key={g.id} className="list-row"><span className="grow"><div className="t">{formatArabicDate(g.date)}</div><div className="d">{g.weightKg ? `${g.weightKg} كجم` : ''} {g.heightCm ? `• ${g.heightCm} سم` : ''}</div></span><button className="icon-btn sm" aria-label="حذف" onClick={() => growth.remove(g.id)}><Trash2 size={16} /></button></div>)}</div>}
      {band ? (
        <>
          <section className="card"><div className="card-title">🌱 غالبًا في سن {band.label}</div><ul className="ticks" style={{ marginTop: 8 }}>{band.skills.map((s) => <li key={s}>{s}</li>)}</ul>
            <p className="small muted" style={{ marginTop: 8 }}>كل طفل ليه سرعته — دي علامات تقريبية.</p></section>
          <section className="card" style={{ borderColor: 'var(--warning)' }}><div className="card-title">🩺 كلمي الدكتور لو</div><ul className="ticks" style={{ marginTop: 8 }}>{band.redFlags.map((s) => <li key={s}>{s}</li>)}</ul></section>
        </>
      ) : <div className="notice">أضيفي تاريخ الميلاد عشان نوريكي مراحل النمو.</div>}
      <div className="notice review small">معلومات عامة تحت مراجعة طبيب أطفال — مش تشخيص.</div>
      <Sheet open={open} onClose={() => setOpen(false)} title="قياس جديد">
        <div className="stack">
          <label className="field">التاريخ<input className="input" type="date" value={f.date} max={localDate()} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
          <div className="grid c2">
            <label className="field">الوزن (كجم)<input className="input" inputMode="decimal" value={f.w} onChange={(e) => setF({ ...f, w: e.target.value })} /></label>
            <label className="field">الطول (سم)<input className="input" inputMode="decimal" value={f.h} onChange={(e) => setF({ ...f, h: e.target.value })} /></label>
          </div>
          <button className="btn primary block lg" onClick={save}>حفظ</button>
        </div>
      </Sheet>
    </>
  );
}

function Health({ child }: { child: Child }) {
  const done = useCollection(vaccinesDone).filter((v) => v.childId === child.id);
  if (!child.birthDate) return <div className="notice">أضيفي تاريخ الميلاد من <Link to="/children" className="link">أطفالي</Link> عشان نحسب مواعيد التطعيمات.</div>;
  const today = localDate();
  return (
    <>
      <div className="stack" style={{ gap: 8 }}>
        {VACCINES.map((v) => {
          const date = vaccineDate(child.birthDate!, v.days);
          const rec = done.find((d) => d.vaccineId === v.id);
          
          return (
            <div key={v.id} className={`step-item ${rec ? 'done' : ''}`}>
              <span className="num">{rec ? '✓' : '💉'}</span>
              <span className="grow"><b>{v.when}</b><div className="small">{v.names}</div>
                <div className="small muted">{rec ? `اتعمل ${formatArabicDate(rec.date, { day: 'numeric', month: 'short', year: 'numeric' })}` : `ميعاده ${formatArabicDate(date, { day: 'numeric', month: 'short', year: 'numeric' })}`}</div></span>
              <button className="btn soft sm" onClick={() => (rec ? vaccinesDone.remove(rec.id) : vaccinesDone.upsert({ id: `${child.id}:${v.id}`, childId: child.id, vaccineId: v.id, date: date < today ? date : today }))}>{rec ? 'إلغاء' : 'اتعمل'}</button>
            </div>
          );
        })}
      </div>
      <div className="notice review small">الجدول ملخص للتطعيمات الإجبارية في مصر — راجعي كارت التطعيم ومكتب الصحة، والتطعيمات الإضافية مع دكتور الأطفال.</div>
    </>
  );
}

function Schedule({ child }: { child: Child }) {
  const list = useCollection(schedules).filter((s) => s.childId === child.id);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ title: '', kind: 'training' as ScheduleKind, days: [] as number[], time: '17:00', location: '', once: false, date: localDate() });
  const save = () => {
    if (!f.title.trim() && f.kind === 'other') return toast('اكتبي اسم الموعد');
    if (!f.once && !f.days.length) return toast('اختاري الأيام');
    schedules.upsert({ id: uid('sch'), childId: child.id, title: f.title.trim() || KIND_META[f.kind].label, kind: f.kind, repeat: f.once ? 'once' : 'weekly', days: f.days, date: f.once ? f.date : undefined, time: f.time, location: f.location || undefined });
    setOpen(false); setF({ ...f, title: '', days: [], location: '' }); toast('اتضاف للتقويم ✓');
  };
  return (
    <>
      <div className="grid c2 md3" style={{ gap: 8 }}>
        {DAY_NAMES.map((d, i) => { const items = list.filter((s) => s.repeat === 'weekly' && s.days.includes(i)); return (
          <div key={d} className="card" style={{ padding: 10 }}><b className="small">{d}</b>{items.length ? items.sort((a, b) => a.time.localeCompare(b.time)).map((s) => <div key={s.id} className="small">{KIND_META[s.kind].icon} {s.title} • {s.time}</div>) : <div className="small muted">—</div>}</div>
        ); })}
      </div>
      {list.length > 0 && <div className="card flat list">{list.map((s) => <div key={s.id} className="list-row"><span className="tile-icon">{KIND_META[s.kind].icon}</span><span className="grow"><div className="t">{s.title}</div><div className="d">{s.repeat === 'once' ? formatArabicDate(s.date!) : s.days.map((x) => DAY_NAMES[x]).join('، ')} • {s.time}{s.location ? ` • ${s.location}` : ''}</div></span><button className="icon-btn sm" aria-label="حذف" onClick={() => schedules.remove(s.id)}><Trash2 size={16} /></button></div>)}</div>}
      <button className="btn secondary block" onClick={() => setOpen(true)}><Plus size={18} /> تمرين، درس، دكتور…</button>
      <Sheet open={open} onClose={() => setOpen(false)} title="موعد جديد">
        <div className="stack">
          <div className="chips">{(Object.keys(KIND_META) as ScheduleKind[]).map((k) => <button key={k} className="chip-btn" aria-pressed={f.kind === k} onClick={() => setF({ ...f, kind: k, once: k === 'doctor' })}>{KIND_META[k].icon} {KIND_META[k].label}</button>)}</div>
          <label className="field">الاسم<input className="input" value={f.title} placeholder={KIND_META[f.kind].label} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label className="check"><input type="checkbox" checked={f.once} onChange={(e) => setF({ ...f, once: e.target.checked })} /> مرة واحدة</label>
          {f.once ? <label className="field">التاريخ<input className="input" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></label>
            : <div className="chips">{DAY_NAMES.map((d, i) => <button key={d} className="chip-btn" aria-pressed={f.days.includes(i)} onClick={() => setF({ ...f, days: f.days.includes(i) ? f.days.filter((x) => x !== i) : [...f.days, i] })}>{d}</button>)}</div>}
          <div className="grid c2">
            <label className="field">الساعة<input className="input" type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
            <label className="field">المكان<input className="input" value={f.location} onChange={(e) => setF({ ...f, location: e.target.value })} /></label>
          </div>
          <button className="btn primary block lg" onClick={save}>حفظ</button>
        </div>
      </Sheet>
    </>
  );
}

function Memories({ child }: { child: Child }) {
  const photos = photosOfChild(useCollection(album), child.id).sort((a, b) => a.date.localeCompare(b.date));
  const years = [...new Set(photos.map((p) => p.date.slice(0, 4)))];
  const has = new Set(photos.filter((p) => p.kind === 'milestone').map((p) => p.refId));
  return (
    <>
      <div className="small muted">{photos.length} من {MAX_PHOTOS_PER_CHILD} صورة</div>
      <section className="card flat list">
        {MEMORY_MILESTONES.filter((m) => !has.has(m.id)).map((m) => (
          <div key={m.id} className="list-row"><span className="tile-icon">{m.icon}</span><span className="grow"><div className="t">{m.title}</div></span>
            <AddPhotoButton className="btn soft sm" childIds={[child.id]} kind="milestone" refId={m.id} title={m.title} label="صورة" /></div>
        ))}
      </section>
      {years.length ? years.map((y) => (
        <section key={y} className="timeline">
          <div className="tl-year">{y}</div>
          <div className="photo-grid">{photos.filter((p) => p.date.startsWith(y)).map((p) => (
            <div key={p.id}><PhotoThumb photoId={p.photoId} alt={p.title} /><div className="small center" style={{ fontWeight: 700 }}>{p.title}</div>
              <button className="btn ghost sm block" onClick={() => { if (confirm('نحذف الصورة؟')) album.remove(p.id); }}>حذف</button></div>
          ))}</div>
        </section>
      )) : <Empty icon="📸" text="ذكرياته هتتجمع هنا سنة ورا سنة" />}
    </>
  );
}

function Journey({ child }: { child: Child }) {
  const lessons = useCollection(lessonProgress).filter((l) => l.childId === child.id);
  const surahs = useCollection(surahProgress).filter((s) => s.childId === child.id && s.status === 'memorized');
  const weeks = useCollection(weekProgress).filter((w) => w.done);
  const won = useCollection(agreements).filter((a) => a.childId === child.id && a.status !== 'active');
  const stars = lessons.reduce((n, l) => n + l.stars, 0);
  return (
    <>
      <div className="facts">
        <div className="fact"><small>نجوم الدروس</small><b>⭐ {stars}</b></div>
        <div className="fact"><small>دروس خلّصها</small><b>{lessons.length}</b></div>
        <div className="fact"><small>سور حفظها</small><b>{surahs.length}</b></div>
        <div className="fact"><small>أسابيع البرنامج</small><b>{weeks.length}</b></div>
        <div className="fact"><small>مكافآت كسبها</small><b>{won.length}</b></div>
      </div>
      <div className="chips"><Link className="chip-btn" to="/program">البرنامج</Link><Link className="chip-btn" to="/islands">الجزر</Link><Link className="chip-btn" to="/rewards">المكافآت</Link></div>
    </>
  );
}
