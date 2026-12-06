import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Screen, Sheet, toast } from '../../ui/kit';
import { children, setActiveChild, useChildren, type Child } from '../../core/children/children';
import { ageInYears, ageText } from '../../core/children/age';
import { localDate, uid } from '../../core/ids';
import { ChildSetup } from './ChildSetup';

const AVATARS = ['👦', '👧', '🧒', '👶', '🦁', '🐰', '🦋', '🌟', '🐻', '🌸'];
export function ChildrenPage() {
  const list = useChildren();
  const [edit, setEdit] = useState<Partial<Child> | null>(null);
  const [setupId, setSetupId] = useState<string | null>(null);
  const save = () => {
    if (!edit?.name?.trim()) return toast('اكتبي الاسم');
    const isNew = !edit.id;
    const c = children.upsert({ ...edit, id: edit.id ?? uid('child'), name: edit.name.trim(), birthDate: edit.birthDate || undefined, avatar: edit.avatar ?? '🧒', gender: edit.gender } as Child);
    setActiveChild(c.id); setEdit(null);
    if (isNew) setSetupId(c.id);
  };
  return (
    <Screen title="أطفالي" back>
      <div className="card flat list">
        {list.map((c) => (
          <div key={c.id} className="list-row"><span className="tile-icon">{c.avatar}</span><span className="grow"><div className="t">{c.name}</div><div className="d">{ageText(ageInYears(c.birthDate))}</div></span>
            <button className="icon-btn sm" aria-label="تعديل" onClick={() => setEdit(c)}><Pencil size={16} /></button>
            <button className="icon-btn sm" aria-label="حذف" onClick={() => { if (confirm(`نحذف ${c.name}؟`)) children.remove(c.id); }}><Trash2 size={16} /></button></div>
        ))}
        {!list.length && <div className="list-row muted">لسه مفيش أطفال</div>}
      </div>
      <button className="btn primary block lg" onClick={() => setEdit({ avatar: '🧒' })}><Plus size={18} /> إضافة طفل</button>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'تعديل' : 'طفل جديد'}>
        {edit && (
          <div className="stack">
            <label className="field">الاسم<input className="input" value={edit.name ?? ''} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></label>
            <label className="field">تاريخ الميلاد<input className="input" type="date" max={localDate()} value={edit.birthDate ?? ''} onChange={(e) => setEdit({ ...edit, birthDate: e.target.value })} /></label>
            <div className="chips"><button className="chip-btn" aria-pressed={edit.gender === 'boy'} onClick={() => setEdit({ ...edit, gender: 'boy' })}>ولد</button><button className="chip-btn" aria-pressed={edit.gender === 'girl'} onClick={() => setEdit({ ...edit, gender: 'girl' })}>بنت</button></div>
            <div className="pick-grid">{AVATARS.map((a) => <button key={a} aria-pressed={edit.avatar === a} onClick={() => setEdit({ ...edit, avatar: a })}>{a}</button>)}</div>
            <button className="btn primary block lg" onClick={save}>حفظ</button>
          </div>
        )}
      </Sheet>
      <ChildSetup child={list.find((c) => c.id === setupId)} open={!!setupId} onClose={() => setSetupId(null)} />
    </Screen>
  );
}
