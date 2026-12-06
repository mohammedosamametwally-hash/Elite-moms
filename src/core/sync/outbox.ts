/**
 * Sync outbox: every mutation of a synced table is queued here, coalesced per
 * record, so offline edits sync once (and idempotently) when online.
 */
export interface OutboxEntry { key: string; table: string; op: 'upsert' | 'delete'; id: string; payload: unknown; queuedAt: string; attempts: number }
const KEY = 'em:__outbox';
type Store = { get(): OutboxEntry[]; set(v: OutboxEntry[]): void };
let mem: OutboxEntry[] = [];
let store: Store = {
  get: () => { try { return typeof localStorage !== 'undefined' ? JSON.parse(localStorage.getItem(KEY) || '[]') : mem; } catch { return []; } },
  set: (v) => { mem = v; try { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* full */ } },
};
export function setOutboxStore(s: Store) { store = s; }
export function enqueue(e: Pick<OutboxEntry, 'table' | 'op' | 'id' | 'payload'>) {
  const key = `${e.table}:${e.id}`;
  store.set([...store.get().filter((x) => x.key !== key), { ...e, key, queuedAt: new Date().toISOString(), attempts: 0 }]);
}
export const pending = () => store.get();
export function markDone(keys: string[]) { const s = new Set(keys); store.set(store.get().filter((x) => !s.has(x.key))); }
export function markFailed(keys: string[]) { const s = new Set(keys); store.set(store.get().map((x) => (s.has(x.key) ? { ...x, attempts: x.attempts + 1 } : x))); }
