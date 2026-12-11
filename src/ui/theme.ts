import { useEffect, useState } from 'react';
type Mode = 'light' | 'dark';
const KEY = 'em:mode';
/** Dark mode is off until every screen is themed (DESIGN.md → Dark mode). Flip DARK_READY to bring it back. */
const DARK_READY = false;
function initial(): Mode { if (!DARK_READY) return 'light'; try { const v = localStorage.getItem(KEY); if (v === 'light' || v === 'dark') return v; } catch { /* */ } return typeof matchMedia !== 'undefined' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; }
export const applyMode = (m: Mode) => { document.documentElement.dataset.mode = m; };
export function useMode(): [Mode, () => void] {
  const [m, setM] = useState<Mode>(initial);
  useEffect(() => applyMode(m), [m]);
  return [m, () => setM((x) => { const n = x === 'dark' ? 'light' : 'dark'; try { localStorage.setItem(KEY, n); } catch { /* */ } return n; })];
}
if (typeof document !== 'undefined') applyMode(initial());
