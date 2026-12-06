/** Pushes the outbox to Supabase (PostgREST) when online and configured. Fully local otherwise. */
import { markDone, markFailed, pending } from './outbox';
const url = import.meta.env?.VITE_SUPABASE_URL as string | undefined;
const anon = import.meta.env?.VITE_SUPABASE_ANON_KEY as string | undefined;
let accessToken: string | null = null;
/** Called by the host app's auth layer after sign-in. */
export function setAccessToken(t: string | null) { accessToken = t; void flush(); }
export const getAccessToken = () => accessToken;
export const syncConfigured = () => Boolean(url && anon);
/** Generic row: the record lives in `data`; family_id is filled server-side from the signed-in user. */
export function toRow(p: Record<string, unknown>) { return { id: p.id, updated_at: p.updatedAt, deleted: Boolean(p.deleted), data: p }; }
let running = false;
export async function flush() {
  if (running || !syncConfigured() || !accessToken || (typeof navigator !== 'undefined' && !navigator.onLine)) return;
  running = true;
  try {
    const byTable = new Map<string, ReturnType<typeof pending>>();
    for (const e of pending()) byTable.set(e.table, [...(byTable.get(e.table) ?? []), e]);
    for (const [table, entries] of byTable) {
      const res = await fetch(`${url}/rest/v1/${table}?on_conflict=family_id,id`, {
        method: 'POST',
        headers: { apikey: anon!, Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(entries.map((e) => toRow(e.payload as Record<string, unknown>))),
      }).catch(() => null);
      (res?.ok ? markDone : markFailed)(entries.map((e) => e.key));
    }
  } finally { running = false; }
}
export function startSync() { if (typeof window === 'undefined') return; window.addEventListener('online', () => void flush()); void flush(); }
