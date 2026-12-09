/**
 * Screen-time timer set by the mother. It stores the END time (not a counter), so it keeps running
 * across pages, reloads and short trips out of the app. When it ends, the app shows a full-screen
 * «وقت الشاشة خلص» over everything (including an open video), rings, vibrates and notifies.
 * Limits: it can cover only Elite Moms itself — not the YouTube app or other apps.
 */
import { useEffect, useState, useSyncExternalStore } from 'react';

export interface ScreenTime { minutes: number; endsAt?: number; leftMs?: number; ended?: boolean }
const KEY = 'em:screenTime';
const ls = new Set<() => void>();
let cache: ScreenTime | null = read();
function read(): ScreenTime | null { try { const v = localStorage.getItem(KEY); return v ? (JSON.parse(v) as ScreenTime) : null; } catch { return null; } }
function write(v: ScreenTime | null) { cache = v; try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { /* */ } ls.forEach((f) => f()); }
const sub = (f: () => void) => { ls.add(f); const s = (e: StorageEvent) => { if (e.key === KEY) { cache = read(); f(); } }; window.addEventListener('storage', s); return () => { ls.delete(f); window.removeEventListener('storage', s); }; };
const get = () => cache;

export const startTimer = (minutes: number) => write({ minutes, endsAt: Date.now() + minutes * 60000 });
export const pauseTimer = () => { const c = cache; if (c?.endsAt) write({ minutes: c.minutes, leftMs: Math.max(0, c.endsAt - Date.now()) }); };
export const resumeTimer = () => { const c = cache; if (c?.leftMs !== undefined) write({ minutes: c.minutes, endsAt: Date.now() + c.leftMs }); };
export const addMinutes = (m: number) => { const c = cache; if (!c) return startTimer(m); if (c.endsAt) write({ ...c, ended: false, endsAt: Math.max(c.endsAt, Date.now()) + m * 60000 }); else write({ ...c, leftMs: (c.leftMs ?? 0) + m * 60000 }); };
export const stopTimer = () => write(null);
export const markEnded = () => { const c = cache; if (c && !c.ended) write({ ...c, ended: true }); };

/** Current timer + seconds left (ticks every second while running). */
export function useScreenTime() {
  const t = useSyncExternalStore(sub, get, get);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!t?.endsAt) return;
    const i = setInterval(() => setNow(Date.now()), 1000);
    const vis = () => setNow(Date.now());
    document.addEventListener('visibilitychange', vis);
    return () => { clearInterval(i); document.removeEventListener('visibilitychange', vis); };
  }, [t?.endsAt]);
  const left = t?.endsAt ? Math.max(0, Math.ceil((t.endsAt - now) / 1000)) : t?.leftMs !== undefined ? Math.ceil(t.leftMs / 1000) : 0;
  const running = Boolean(t?.endsAt) && left > 0;
  const paused = t?.leftMs !== undefined && !t?.endsAt;
  return { t, left, running, paused, up: Boolean(t?.endsAt) && left === 0 };
}
export const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Gentle three-tone chime (no audio file needed). */
export function chime() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    [660, 880, 990].forEach((f, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.frequency.value = f; o.type = 'sine'; o.connect(g); g.connect(ctx.destination);
      const t0 = ctx.currentTime + i * 0.35; g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.32);
      o.start(t0); o.stop(t0 + 0.34);
    });
  } catch { /* audio not allowed */ }
}
export async function notifyEnd() {
  try { navigator.vibrate?.([300, 150, 300, 150, 300]); } catch { /* */ }
  try {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined;
    const opts = { body: 'يلا نقفل الشاشة ونعمل حاجة تانية سوا 💗', tag: 'em-screen-time', icon: './icon-192.png' } as NotificationOptions;
    if (reg) await reg.showNotification('وقت الشاشة خلص 🌙', opts); else new Notification('وقت الشاشة خلص 🌙', opts);
  } catch { /* */ }
}
export async function askNotifications() { try { return 'Notification' in window ? await Notification.requestPermission() : 'denied'; } catch { return 'denied'; } }
