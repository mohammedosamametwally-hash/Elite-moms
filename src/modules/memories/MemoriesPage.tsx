import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { Empty, Screen, Sheet, toast } from '../../ui/kit';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { AddPhotoButton, PhotoThumb } from '../../ui/photos';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { album, MAX_PHOTOS_PER_CHILD, photosOfChild, type AlbumPhoto } from '../../core/media/album';
import { formatArabicDate } from '../../core/ids';
import { MEMORY_MILESTONES } from '../child/childData';

export function MemoriesPage() {
  const { child } = useActiveChild();
  const photos = photosOfChild(useCollection(album), child?.id ?? '').sort((a, b) => b.date.localeCompare(a.date));
  const [view, setView] = useState<AlbumPhoto | null>(null);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [edit, setEdit] = useState<AlbumPhoto | null>(null);
  const [name, setName] = useState('');
  const live = view ? photos.find((p) => p.id === view.id) ?? null : null;
  const del = (p: AlbumPhoto) => { if (!confirm('نحذف الصورة دي من الذكريات؟')) return; album.remove(p.id); setView(null); };
  const startEdit = (p: AlbumPhoto) => { setEdit(p); setName(p.title); };
  const saveEdit = () => { if (!edit) return; if (!name.trim()) return toast('اكتبي اسم للذكرى'); album.patch(edit.id, { title: name.trim() }); setEdit(null); };
  const has = new Set(photos.filter((p) => p.kind === 'milestone').map((p) => p.refId));
  if (!child) return <Screen title="ذكرياتنا" back="/"><Empty icon="📸" text="أضيفي طفلك الأول عشان تبدئي تحفظي ذكرياته"><Link className="btn primary" to="/children">إضافة طفل</Link></Empty></Screen>;
  return (
    <Screen title="ذكرياتنا" sub={`${child.name} • ${photos.length} من ${MAX_PHOTOS_PER_CHILD} صورة`} back="/" actions={<ChildSwitcher />}>
      <button className="btn primary block lg" onClick={() => setAdding(true)}><Plus size={18} /> ذكرى جديدة</button>
      {photos.length ? (
        <div className="mem-grid">
          {photos.map((p) => (
            <div key={p.id} className="mem-card">
              <button className="mem-pic" aria-label={`افتحي ${p.title}`} onClick={() => setView(p)}><PhotoThumb photoId={p.photoId} alt={p.title} /></button>
              <div className="mem-meta"><b className="small">{p.title}</b><div className="small muted">{formatArabicDate(p.date, { day: 'numeric', month: 'short', year: 'numeric' })}</div></div>
            </div>
          ))}
        </div>
      ) : <Empty icon="📸" text="ذكرياتك هتتجمع هنا — ابدئي بأول صورة" />}

      {live && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={live.title}>
          <div className="row"><b className="grow" style={{ color: '#fff' }}>{live.title}</b><button className="glass-btn" aria-label="إغلاق" onClick={() => setView(null)}><X size={20} /></button></div>
          <div className="lb-img"><PhotoThumb photoId={live.photoId} alt={live.title} className="lb-photo" /></div>
          <div className="lb-bar">
            <button className="icon-btn" aria-label="تعديل الاسم" onClick={() => startEdit(live)}><Pencil size={20} /></button>
            <button className="icon-btn" aria-label="حذف الصورة" onClick={() => del(live)}><Trash2 size={20} /></button>
          </div>
        </div>
      )}

      <Sheet open={adding} onClose={() => setAdding(false)} title="ذكرى جديدة">
        <div className="stack">
          <label className="field">اسم الذكرى<input className="input" value={title} placeholder="مثلًا: أول يوم حضانة" onChange={(e) => setTitle(e.target.value)} /></label>
          <div className="chips">{MEMORY_MILESTONES.filter((m) => !has.has(m.id)).map((m) => <button key={m.id} className="chip-btn" onClick={() => setTitle(m.title)}>{m.icon} {m.title}</button>)}</div>
          {title.trim() ? <AddPhotoButton className="btn primary block lg" childIds={[child.id]} kind="moment" refId={`m-${Date.now()}`} title={title.trim()} label="اختاري الصورة" /> : <div className="small muted center">اكتبي اسم الذكرى الأول</div>}
        </div>
      </Sheet>
      <Sheet open={!!edit} onClose={() => setEdit(null)} title="تعديل الذكرى">
        <div className="stack"><label className="field">الاسم<input className="input" value={name} onChange={(e) => setName(e.target.value)} /></label><button className="btn primary block lg" onClick={saveEdit}>حفظ</button></div>
      </Sheet>
    </Screen>
  );
}
