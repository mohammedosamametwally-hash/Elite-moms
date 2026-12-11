import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Baby, BookOpen, Camera, ChevronRight, Clapperboard, Heart, Leaf, MapPin, MoonStar, Palette, Search as SearchIcon, X, Lightbulb, HelpCircle, FlaskConical, type LucideIcon } from 'lucide-react';
import type { DataOrigin, Media } from '../content/types';
import { toggleFavorite, useFavorites, type FavoriteKind } from '../core/favorites';
import { asset } from './assets';

/** Sub-page: glass top bar (back on the right) + optional blurred photo behind. */
export function Screen(props: { title: string; sub?: string; back?: string | boolean; actions?: ReactNode; lead?: ReactNode; bg?: string; children: ReactNode }) {
  const nav = useNavigate();
  useEffect(() => { document.title = `${props.title} — Elite Moms`; }, [props.title]);
  return (
    <div className={props.bg ? 'glass-dark' : undefined}>
      {props.bg && <div className="bg-photo" style={{ backgroundImage: `url(${props.bg})` }} aria-hidden />}
      <header className="topbar">
        <div className="topbar-in">
          {props.back && <button className="icon-btn ghost" aria-label="رجوع" onClick={() => (typeof props.back === 'string' ? nav(props.back) : nav(-1))}><ChevronRight size={24} /></button>}
          {props.lead}
          <div className="grow"><h1>{props.title}</h1>{props.sub && <div className="sub">{props.sub}</div>}</div>
          {props.actions}
        </div>
      </header>
      <main className="wrap stack-lg" style={{ paddingTop: 8, paddingBottom: 16 }}>{props.children}</main>
    </div>
  );
}

/** Section page in the «أنا» style: photo header with the title + glass cards over the blurred photo. */
export function HeroScreen(props: { title: string; sub?: string; image?: string; back?: string | false; actions?: ReactNode; heroClass?: string; children: ReactNode }) {
  const nav = useNavigate();
  useEffect(() => { document.title = `${props.title} — Elite Moms`; }, [props.title]);
  const bg = { backgroundImage: props.image ? `url(${props.image})` : 'linear-gradient(160deg,#cf918d,#e7c1b6 55%,#f8e9e4)' };
  return (
    <div className={props.image ? 'glass-dark' : undefined}>
      {props.image && <div className="bg-photo" style={bg} aria-hidden />}
      <header className={`hero ${props.heroClass ?? ''}`} style={bg}>
        <div className="hero-bar">
          {props.back !== false && <button className="glass-btn" aria-label="رجوع" onClick={() => nav(props.back || '/')}><ChevronRight size={22} /></button>}
          <span className="grow" />
          {props.actions}
        </div>
        <div className="hero-text"><h1>{props.title}</h1>{props.sub && <p>{props.sub}</p>}</div>
      </header>
      <main className="wrap stack-lg" style={{ paddingTop: 18, paddingBottom: 16 }}>{props.children}</main>
    </div>
  );
}

export function Art({ media, className = 'cover', size = 52 }: { media: Media; className?: string; size?: number }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className={`art ${className}`} style={{ background: media.art.bg }}>
      {media.path && !failed ? <img src={asset(media.path)} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)} /> : <span style={{ fontSize: size, lineHeight: 1 }} aria-hidden>{media.art.emoji}</span>}
    </div>
  );
}

export function OriginBadge({ origin, inline }: { origin: DataOrigin; inline?: boolean }) {
  if (origin === 'production') return null;
  return <span className={`badge ${inline ? 'inline' : ''}`}>{origin === 'mock' ? 'تجريبي' : 'عينة'}</span>;
}

export function FavButton({ kind, id }: { kind: FavoriteKind; id: string }) {
  const on = useFavorites(kind).has(id);
  return (
    <button className={`icon-btn sm ${on ? 'on' : ''}`} aria-pressed={on} aria-label={on ? 'إزالة من المفضلة' : 'إضافة للمفضلة'} onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleFavorite(kind, id); }}>
      <Heart size={18} fill={on ? 'currentColor' : 'none'} />
    </button>
  );
}

export function SectionHead({ title, action }: { title: ReactNode; action?: ReactNode }) {
  return <div className="section-head"><h3>{title}</h3>{action}</div>;
}

export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-handle" />
        <div className="sheet-head"><h2>{title}</h2><button className="icon-btn sm" aria-label="إغلاق" onClick={onClose}><X size={18} /></button></div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Empty states use line icons (DESIGN.md); legacy emoji names map to the same set. */
const EMPTY_ICONS: Record<string, LucideIcon> = { '🔍': SearchIcon, '🤔': HelpCircle, '🎬': Clapperboard, '📖': BookOpen, '📗': BookOpen, '🎨': Palette, '📸': Camera, '🕌': MoonStar, '🌿': Leaf, '📍': MapPin, '👶': Baby };
export function Empty({ icon, text, children }: { icon: ReactNode; text: string; children?: ReactNode }) {
  const I = typeof icon === 'string' ? EMPTY_ICONS[icon] : undefined;
  return <div className="empty"><span className="tile-icon lg">{I ? <I size={26} strokeWidth={1.9} /> : icon}</span><div>{text}</div>{children}</div>;
}
/** Shown wherever a screen needs a child first: one tap to the add form. */
export function NeedChild({ text = 'أضيفي طفلك الأول عشان تبدئي' }: { text?: string }) {
  const nav = useNavigate();
  return <Empty icon="👶" text={text}><button className="btn primary" onClick={() => nav('/children?add=1')}>إضافة طفل</button></Empty>;
}

let toastSetter: ((t: string | null) => void) | null = null;
export const toast = (m: string) => toastSetter?.(m);
export function ToastHost() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => { toastSetter = setMsg; return () => { toastSetter = null; }; }, []);
  useEffect(() => { if (!msg) return; const t = setTimeout(() => setMsg(null), 2400); return () => clearTimeout(t); }, [msg]);
  return msg ? <div className="toast" role="status">{msg}</div> : null;
}

export function Search({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return <label className="search"><SearchIcon size={20} /><span className="sr-only">{placeholder}</span><input type="search" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} /></label>;
}

/** First-visit explainer (3 steps); re-open with the (?) button. */
export function HowItWorks({ id, title, steps, open, onClose }: { id: string; title: string; steps: string[]; open?: boolean; onClose?: () => void }) {
  const key = `em:how:${id}`;
  const [seen, setSeen] = useState(() => { try { return localStorage.getItem(key) === '1'; } catch { return false; } });
  if (seen && !open) return null;
  const dismiss = () => { try { localStorage.setItem(key, '1'); } catch { /* */ } setSeen(true); onClose?.(); };
  return (
    <section className="how" aria-label={title}>
      <h3><Lightbulb size={18} color="var(--primary)" /> {title}</h3>
      <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <button className="btn soft block" onClick={dismiss}>فهمت</button>
    </section>
  );
}
export function HelpButton({ onClick, glass }: { onClick: () => void; glass?: boolean }) {
  return <button className={glass ? 'glass-btn' : 'icon-btn'} aria-label="إزاي يشتغل القسم ده؟" onClick={onClick}><HelpCircle size={20} /></button>;
}

/** "Why this section" card. */
export function Purpose({ title, points }: { title: string; points: string[] }) {
  return (
    <section className="card">
      <div className="card-title">{title}</div>
      <div className="tags" style={{ marginTop: 10 }}>{points.map((p) => <span key={p} className="tag rose" style={{ fontSize: 13, padding: '4px 12px' }}>{p}</span>)}</div>
    </section>
  );
}

export function ReviewNote({ text = 'محتوى ديني بانتظار المراجعة الشرعية قبل الإطلاق.' }: { text?: string }) {
  return <div className="notice review"><FlaskConical size={16} /> <span>{text}</span></div>;
}

export function Seg<T extends string>({ value, onChange, options }: { value: T; onChange: (v: T) => void; options: { id: T; label: ReactNode }[] }) {
  return <div className="seg" role="tablist">{options.map((o) => <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)}>{o.label}</button>)}</div>;
}

export function normalizeAr(s: string) { return s.toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').trim(); }
export const matches = (q: string, ...f: (string | undefined)[]) => { const n = normalizeAr(q); return !n || f.some((x) => x && normalizeAr(x).includes(n)); };

export function useOnline() {
  const [on, setOn] = useState(typeof navigator === 'undefined' ? true : navigator.onLine);
  useEffect(() => { const a = () => setOn(true), b = () => setOn(false); window.addEventListener('online', a); window.addEventListener('offline', b); return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b); }; }, []);
  return on;
}
