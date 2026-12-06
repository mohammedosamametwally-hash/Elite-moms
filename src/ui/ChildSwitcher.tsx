import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, Check, UserPlus } from 'lucide-react';
import { setActiveChild, useActiveChild, useChildren } from '../core/children/children';
import { ageInYears, ageText } from '../core/children/age';
import { Sheet } from './kit';

export function ChildSwitcher() {
  const { child } = useActiveChild();
  const list = useChildren();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="child-chip" onClick={() => setOpen(true)} aria-label={`الطفل الحالي: ${child?.name ?? 'لا يوجد'} — تغيير`}>
        <span className="av" aria-hidden>{child?.avatar ?? '👶'}</span><span className="n">{child?.name ?? 'أضيفي طفل'}</span><ChevronDown size={16} />
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title="أطفالي">
        <div className="card flat list">
          {list.map((c) => (
            <button key={c.id} className="list-row" onClick={() => { setActiveChild(c.id); setOpen(false); }}>
              <span className="tile-icon">{c.avatar}</span>
              <span className="grow"><div className="t">{c.name}</div><div className="d">{ageText(ageInYears(c.birthDate))}</div></span>
              {c.id === child?.id && <Check size={20} color="var(--success)" />}
            </button>
          ))}
        </div>
        <Link className="btn secondary block" style={{ marginTop: 12 }} to="/children" onClick={() => setOpen(false)}><UserPlus size={18} /> إضافة أو تعديل</Link>
      </Sheet>
    </>
  );
}
