import { arDigits } from '../../core/ids';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { GROUP_META, setStatus } from '../../core/calendar/calendar';
import { KIND_META, type Occurrence } from '../../core/calendar/schedules';
import { useChildren } from '../../core/children/children';
import type { DayGroup } from './useDay';

/** Grouped header + small sub-tasks with ✓ and «فوّتي». Nothing turns red. */
export function TaskGroups({ groups, appts, limit }: { groups: DayGroup[]; appts: Occurrence[]; limit?: number }) {
  const kids = useChildren();
  const name = (id: string) => kids.find((k) => k.id === id)?.name ?? '';
  let shown = 0;
  return (
    <div className="stack" style={{ gap: 10 }}>
      {appts.map((o) => (
        <div key={o.item.id + o.date} className="task-group" style={{ borderInlineStartColor: '#6f9fc4' }}>
          <header style={{ borderInlineStartColor: '#6f9fc4' }}>{KIND_META[o.item.kind].icon} {o.item.title}<span className="grow" /><span className="small muted">{arDigits(o.item.time)} • {name(o.item.childId)}</span></header>
          {o.item.location && <div className="task-row small muted">📍 {o.item.location}</div>}
        </div>
      ))}
      {groups.map((g) => {
        if (limit && shown >= limit) return null;
        const items = limit ? g.items.slice(0, limit - shown) : g.items; shown += items.length;
        const meta = GROUP_META[g.group];
        return (
          <div key={g.key} className="task-group">
            <header style={{ borderInlineStartColor: meta.color }}>{g.title.startsWith(meta.icon) ? g.title : `${meta.icon} ${g.title}`}<span className="grow" />{items[0]?.time && <span className="small muted">{arDigits(items[0].time)}</span>}</header>
            {items.map((e) => (
              <div key={e.id} className={`task-row ${e.status}`}>
                <button className="ck" aria-label={e.status === 'done' ? 'إلغاء التعليم' : 'خلصت'} aria-pressed={e.status === 'done'} onClick={() => setStatus(e.id, e.status === 'done' ? 'planned' : 'done')}>{e.status === 'done' && <Check size={16} color="#fff" />}</button>
                {e.link ? <Link to={e.link} className="tt grow">{e.title}</Link> : <span className="tt grow">{e.title}</span>}
                {e.status === 'planned' && <button className="btn ghost sm" onClick={() => setStatus(e.id, 'skipped')}>فوّتي</button>}
                {e.status === 'skipped' && <button className="btn ghost sm" onClick={() => setStatus(e.id, 'planned')}>رجّعي</button>}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
