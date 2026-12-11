import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, Plus } from 'lucide-react';
import { Empty, Screen, Sheet, toast } from '../../ui/kit';
import { useCollection } from '../../core/storage/useCollection';
import { addEvent, calendarEvents, GROUP_META } from '../../core/calendar/calendar';
import { expandSchedules, schedules } from '../../core/calendar/schedules';
import { buildIcs, downloadIcs } from '../../core/calendar/ics';
import { useChildren } from '../../core/children/children';
import { formatArabicDate, localDate, arDigits } from '../../core/ids';
import { useDay } from './useDay';
import { TaskGroups } from './TaskGroups';

const HEAD = ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'];

export function CalendarPage() {
  const today = localDate();
  const [sel, setSel] = useState(today);
  const [month, setMonth] = useState(() => today.slice(0, 7));
  const [kid, setKid] = useState('');
  const [add, setAdd] = useState(false);
  const [f, setF] = useState({ title: '', time: '' });
  const kids = useChildren();
  const events = useCollection(calendarEvents);
  const items = useCollection(schedules);
  const { groups, appts } = useDay(sel, kid || undefined);

  const cells = useMemo(() => {
    const [y, m] = month.split('-').map(Number);
    const first = new Date(y, m - 1, 1, 12), days = new Date(y, m, 0).getDate();
    const out: (string | null)[] = Array(first.getDay()).fill(null);
    for (let d = 1; d <= days; d++) out.push(localDate(new Date(y, m - 1, d, 12)));
    return out;
  }, [month]);
  const occ = useMemo(() => {
    const valid = cells.filter(Boolean) as string[];
    return expandSchedules(items.filter((s) => !kid || s.childId === kid), valid[0], valid[valid.length - 1]);
  }, [cells, items, kid]);
  const dots = (d: string) => {
    const g = [...new Set(events.filter((e) => e.date === d && e.status !== 'skipped' && (!kid || !e.childIds.length || e.childIds.includes(kid))).map((e) => GROUP_META[e.group].color))];
    if (occ.some((o) => o.date === d)) g.push('#6f9fc4');
    return g.slice(0, 3);
  };
  const shift = (n: number) => { const [y, m] = month.split('-').map(Number); const d = new Date(y, m - 1 + n, 1, 12); setMonth(localDate(d).slice(0, 7)); };
  const exportIcs = () => {
    const from = today;
    downloadIcs(buildIcs(events.filter((e) => e.date >= from && e.status === 'planned'), items, (id) => kids.find((k) => k.id === id)?.name ?? ''));
    toast('اتحمّل الملف — افتحيه عشان يدخل تقويم الموبايل بتنبيهات');
  };
  const save = () => {
    if (!f.title.trim()) return toast('اكتبي الموعد');
    addEvent({ date: sel, time: f.time || undefined, group: 'manual', groupTitle: '📌 مواعيد', title: f.title.trim(), childIds: kid ? [kid] : [] });
    setAdd(false); setF({ title: '', time: '' });
  };
  const [y, m] = month.split('-').map(Number);
  return (
    <Screen title="التقويم" sub="كل اللي جاي في مكان واحد" actions={<button className="btn soft sm" onClick={exportIcs}><Download size={16} /> حفظ في تقويم الموبايل</button>}>
      {kids.length > 1 && <div className="chips"><button className="chip-btn" aria-pressed={!kid} onClick={() => setKid('')}>الكل</button>{kids.map((k) => <button key={k.id} className="chip-btn" aria-pressed={kid === k.id} onClick={() => setKid(k.id)}>{k.avatar} {k.name}</button>)}</div>}
      <section className="card">
        <div className="row" style={{ justifyContent: 'space-between', marginBottom: 8 }}>
          <button className="icon-btn sm" aria-label="الشهر اللي فات" onClick={() => shift(-1)}><ChevronRight size={18} /></button>
          <b>{new Date(y, m - 1, 1).toLocaleDateString('ar-EG', { month: 'long', year: 'numeric' })}</b>
          <button className="icon-btn sm" aria-label="الشهر الجاي" onClick={() => shift(1)}><ChevronLeft size={18} /></button>
        </div>
        <div className="cal-grid">
          {HEAD.map((h) => <div key={h} className="cal-h">{h}</div>)}
          {cells.map((d, i) => d ? (
            <button key={d} className={`cal-d ${d === today ? 'today' : ''} ${d === sel ? 'sel' : ''}`} onClick={() => setSel(d)} aria-label={formatArabicDate(d)}>
              <span>{arDigits(Number(d.slice(8)))}</span><i>{dots(d).map((c) => <b key={c} style={{ background: c }} />)}</i>
            </button>
          ) : <span key={`e${i}`} />)}
        </div>
      </section>
      <div className="section-head"><h3>{sel === today ? 'النهارده' : formatArabicDate(sel)}</h3><button className="btn soft sm" onClick={() => setAdd(true)}><Plus size={16} /> موعد</button></div>
      {groups.length || appts.length ? <TaskGroups groups={groups} appts={appts} /> : <Empty icon="🌿" text="يوم فاضي — استمتعي بيه" />}
      <Sheet open={add} onClose={() => setAdd(false)} title={`موعد يوم ${formatArabicDate(sel, { day: 'numeric', month: 'long' })}`}>
        <div className="stack">
          <label className="field">الموعد<input className="input" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></label>
          <label className="field">الوقت<input className="input" type="time" value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })} /></label>
          <button className="btn primary block lg" onClick={save}>حفظ</button>
        </div>
      </Sheet>
    </Screen>
  );
}
