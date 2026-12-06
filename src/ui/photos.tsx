import { useEffect, useRef, useState } from 'react';
import { Camera } from 'lucide-react';
import { compressImage, getPhoto, putPhoto } from '../core/media/photoStore';
import { album, MAX_PHOTOS_PER_CHILD, photosOfChild, type AlbumPhoto } from '../core/media/album';
import { uid, localDate } from '../core/ids';
import { toast } from './kit';

export function PhotoThumb({ photoId, alt = '', className = 'thumb' }: { photoId: string; alt?: string; className?: string }) {
  const [url, setUrl] = useState<string>();
  useEffect(() => {
    let u: string | undefined; let live = true;
    getPhoto(photoId).then((b) => { if (b && live) { u = URL.createObjectURL(b); setUrl(u); } }).catch(() => undefined);
    return () => { live = false; if (u) URL.revokeObjectURL(u); };
  }, [photoId]);
  return url ? <img className={className} src={url} alt={alt} /> : <div className={`${className} ph`} aria-hidden>📷</div>;
}

/** Pick a photo → compress → IndexedDB → album entry (max 30 per child). */
export function AddPhotoButton(props: { childIds: string[]; kind: AlbumPhoto['kind']; refId: string; title: string; date?: string; label?: string; className?: string }) {
  const ref = useRef<HTMLInputElement>(null);
  const onFile = async (f?: File) => {
    if (!f) return;
    const all = album.all();
    if (props.childIds.some((c) => photosOfChild(all, c).length >= MAX_PHOTOS_PER_CHILD)) return toast(`الألبوم وصل ${MAX_PHOTOS_PER_CHILD} صورة — احذفي صورة الأول`);
    try {
      const blob = await compressImage(f);
      const photoId = uid('ph');
      await putPhoto(photoId, blob);
      album.upsert({ id: uid('alb'), childIds: props.childIds, kind: props.kind, refId: props.refId, title: props.title, date: props.date ?? localDate(), photoId });
      toast('الصورة اتحفظت في الذكريات 📸');
    } catch { toast('ماقدرناش نحفظ الصورة'); }
  };
  return (
    <>
      <button className={props.className ?? 'btn secondary'} onClick={() => ref.current?.click()}><Camera size={18} /> {props.label ?? 'صورة للذكرى'}</button>
      <input ref={ref} type="file" accept="image/*" hidden onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ''; }} />
    </>
  );
}
