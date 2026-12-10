import { useState } from 'react';
import { CalendarPlus } from 'lucide-react';
import { Sheet, toast } from './kit';
import { addEvent, type CalGroup } from '../core/calendar/calendar';
import { useActiveChild, useChildren } from '../core/children/children';
import { localDate } from '../core/ids';

/** Add one item to the calendar under its group header. */
export function AddToCalendar(props: { open: boolean; onClose: () => void; group: CalGroup; groupTitle: string; title: string; link: string; heading?: string }) {
  const kids = useChildren();
  const { child } = useActiveChild();
  const [date, setDate] = useState(localDate());
  const [time, setTime] = useState('');
  const [sel, setSel] = useState<string[]>(child ? [child.id] : []);
  const save = () => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return toast('اختاري التاريخ');
    const { duplicate } = addEvent({ date, time: time || undefined, group: props.group, groupTitle: props.groupTitle, title: props.title, link: props.link, childIds: sel });
    toast(duplicate ? 'موجود بالفعل في نفس اليوم' : 'اتضاف للتقويم ✓');
    props.onClose();
  };
  return (
    <Sheet open={props.open} onClose={props.onClose} title={props.heading ?? 'أضيفي للتقويم'}>
      <div className="stack">
        <div className="card tint"><b>{props.title}</b></div>
        <div className="grid c2">
          <label className="field">التاريخ<input className="input" type="date" min={localDate()} value={date} onChange={(e) => setDate(e.target.value)} /></label>
          <label className="field">الوقت<input className="input" type="time" value={time} onChange={(e) => setTime(e.target.value)} /></label>
        </div>
        {kids.length > 1 && <div className="chips"><button className="chip-btn" aria-pressed={sel.length === kids.length} onClick={() => setSel(sel.length === kids.length ? [] : kids.map((k) => k.id))}>👨‍👩‍👧 كل الأطفال</button>{kids.map((k) => <button key={k.id} className="chip-btn" aria-pressed={sel.includes(k.id)} onClick={() => setSel((s) => (s.includes(k.id) ? s.filter((x) => x !== k.id) : [...s, k.id]))}>{k.avatar} {k.name}</button>)}</div>}
        <button className="btn primary block lg" onClick={save}><CalendarPlus size={18} /> حفظ</button>
      </div>
    </Sheet>
  );
}
