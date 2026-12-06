/** Offline-first local collections (localStorage) with change events and sync outbox. */
import { enqueue } from '../sync/outbox';
export interface Entity { id: string; updatedAt: string; deleted?: boolean }
export interface KeyValueStorage { getItem(k: string): string | null; setItem(k: string, v: string): void }
const memoryStorage = (): KeyValueStorage => { const m = new Map<string, string>(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) }; };
function safe(s: Storage): KeyValueStorage { try { s.setItem('__p', '1'); s.removeItem('__p'); return s; } catch { return memoryStorage(); } }
let backend: KeyValueStorage = typeof localStorage !== 'undefined' ? safe(localStorage) : memoryStorage();
const registry = new Set<Collection<Entity>>();
export function setStorageBackend(b: KeyValueStorage) { backend = b; registry.forEach((c) => c.reload()); }

export class Collection<T extends Entity> {
  private items = new Map<string, T>();
  private listeners = new Set<() => void>();
  private snapshot: T[] = [];
  constructor(readonly name: string, readonly remoteTable?: string) { this.reload(); registry.add(this as unknown as Collection<Entity>); }
  reload() {
    this.items = new Map();
    try { const raw = backend.getItem(`em:${this.name}`); if (raw) for (const it of JSON.parse(raw) as T[]) this.items.set(it.id, it); } catch { /* corrupted → empty */ }
    this.refresh();
  }
  private refresh() { this.snapshot = [...this.items.values()].filter((i) => !i.deleted); this.listeners.forEach((l) => l()); }
  private persist() { try { backend.setItem(`em:${this.name}`, JSON.stringify([...this.items.values()])); } catch (e) { console.warn('storage full', e); } this.refresh(); }
  all = (): T[] => this.snapshot;
  get = (id: string): T | undefined => { const it = this.items.get(id); return it && !it.deleted ? it : undefined; };
  subscribe = (fn: () => void) => { this.listeners.add(fn); return () => void this.listeners.delete(fn); };
  upsert(item: Omit<T, 'updatedAt'> & { updatedAt?: string }): T {
    const full = { ...item, deleted: false, updatedAt: new Date().toISOString() } as T;
    this.items.set(full.id, full); this.persist();
    if (this.remoteTable) enqueue({ table: this.remoteTable, op: 'upsert', id: full.id, payload: full });
    return full;
  }
  /** Many writes, one persist (used by plan generators). */
  upsertMany(list: (Omit<T, 'updatedAt'>)[]) {
    const now = new Date().toISOString();
    for (const it of list) { const full = { ...it, deleted: false, updatedAt: now } as T; this.items.set(full.id, full); if (this.remoteTable) enqueue({ table: this.remoteTable, op: 'upsert', id: full.id, payload: full }); }
    this.persist();
  }
  patch(id: string, changes: Partial<T>): T | undefined { const cur = this.get(id); return cur ? this.upsert({ ...cur, ...changes, id }) : undefined; }
  remove(id: string) { this.removeMany([id]); }
  removeMany(ids: string[]) {
    const now = new Date().toISOString();
    for (const id of ids) { const cur = this.items.get(id); if (!cur) continue; const t = { ...cur, deleted: true, updatedAt: now }; this.items.set(id, t); if (this.remoteTable) enqueue({ table: this.remoteTable, op: 'delete', id, payload: t }); }
    this.persist();
  }
}
