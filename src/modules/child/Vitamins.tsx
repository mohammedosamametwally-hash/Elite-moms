import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Sheet, toast } from '../../ui/kit';
import { Collection, type Entity } from '../../core/storage/collection';
import { useCollection } from '../../core/storage/useCollection';
import { schedules } from '../../core/calendar/schedules';
import { localDate, uid } from '../../core/ids';
import type { Child } from '../../core/children/children';

/** Whatever the doctor prescribed — typed by the mother. The app never suggests a name or a dose. */
export interface Supplement extends Entity { childId: string; name: string; dose: string; times: string[]; scheduleIds: string[] }
export const supplements = new Collection<Supplement>('child_supplements', 'child_supplements');

export function Vitamins({ child }: { child: Child }) {
  const list = useCollection(supplements).filter((s) => s.childId === child.id);
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', dose: '', times: ['08:00'] });
  const save = () => {
    const name = f.name.trim(); const dose = f.dose.trim();
    if (!name) return toast('اكتبي الاسم زي ما الدكتور كاتبه');
    if (!dose) return toast('اكتبي الجرعة زي ما الدكتور كاتبها');
    const times = [...new Set(f.times.filter(Boolean))].sort();
    if (!times.length) return toast('اختاري ميعاد واحد على الأقل');
    const ids = times.map(() => uid('sch'));
    times.forEach((t, i) => schedules.upsert({ id: ids[i], childId: child.id, title: `💊 ${name} — ${dose}`, kind: 'doctor', repeat: 'weekly', days: [0, 1, 2, 3, 4, 5, 6], time: t, from: localDate() }));
    supplements.upsert({ id: uid('sup'), childId: child.id, name, dose, times, scheduleIds: ids });
    setOpen(false); setF({ name: '', dose: '', times: ['08:00'] }); toast('هنفكرك في التقويم ✓');
  };
  const del = (s: Supplement) => { if (!confirm(`نشيل «${s.name}» وتذكيراته؟`)) return; schedules.removeMany(s.scheduleIds); supplements.remove(s.id); };
  return (
    <section className="stack" style={{ gap: 10 }}>
      <h3 className="group-title">💊 الفيتامينات والمعادن</h3>
      <div className="notice review small">اكتبي الاسم والجرعة ومواعيدها زي ما دكتور الأطفال كاتبها بالظبط — التطبيق بيفكرك بس، ومبيقترحش أي دواء أو جرعة.</div>
      {list.length > 0 && <div className="card flat list">{list.map((s) => (
        <div key={s.id} className="list-row"><span className="tile-icon">💊</span><span className="grow"><div className="t">{s.name}</div><div className="d">{s.dose} • {s.times.join('، ')}</div></span>
          <button className="icon-btn sm" aria-label={`حذف ${s.name}`} onClick={() => del(s)}><Trash2 size={16} /></button></div>
      ))}</div>}
      <button className="btn secondary block" onClick={() => setOpen(true)}><Plus size={18} /> إضافة تذكير</button>
      <div className="notice info small">🩸 اعملي تحاليل دم دورية <b>كل 6 شهور</b> بإشراف دكتور الأطفال، وهو اللي يحدد لو محتاج فيتامينات أو معادن.</div>
      <Sheet open={open} onClose={() => setOpen(false)} title="تذكير جرعة">
        <div className="stack">
          <label className="field">الاسم (من الروشتة)<input className="input" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
          <label className="field">الجرعة (من الروشتة)<input className="input" value={f.dose} onChange={(e) => setF({ ...f, dose: e.target.value })} /></label>
          <div className="field">المواعيد في اليوم</div>
          {f.times.map((t, i) => (
            <div key={i} className="row"><input className="input grow" type="time" value={t} onChange={(e) => setF({ ...f, times: f.times.map((x, k) => (k === i ? e.target.value : x)) })} />
              {f.times.length > 1 && <button className="icon-btn sm" aria-label="شيل الميعاد" onClick={() => setF({ ...f, times: f.times.filter((_, k) => k !== i) })}><Trash2 size={16} /></button>}</div>
          ))}
          {f.times.length < 4 && <button className="btn soft sm" onClick={() => setF({ ...f, times: [...f.times, '20:00'] })}>+ ميعاد تاني</button>}
          <button className="btn primary block lg" onClick={save}>حفظ</button>
        </div>
      </Sheet>
    </section>
  );
}
