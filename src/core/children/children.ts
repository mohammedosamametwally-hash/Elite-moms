/** Child profiles (shared by every module). Age is computed from the birth date. */
import { useSyncExternalStore } from 'react';
import { Collection, type Entity } from '../storage/collection';
import { useCollection } from '../storage/useCollection';
import { ageInYears } from './age';
import type { GoalId } from './goals';
export interface Child extends Entity {
  name: string; birthDate?: string; avatar: string; gender?: 'boy' | 'girl';
  /** Optional setup (skippable): 1–3 goals, interests, minutes a day together. */
  goals?: GoalId[]; interests?: string[]; dailyMinutes?: number; setupAt?: string;
}
export const children = new Collection<Child>('children', 'children');
const KEY = 'em:activeChild';
let active: string | null = (() => { try { return localStorage.getItem(KEY); } catch { return null; } })();
const ls = new Set<() => void>();
export function setActiveChild(id: string) { active = id; try { localStorage.setItem(KEY, id); } catch { /* */ } ls.forEach((l) => l()); }
const sub = (fn: () => void) => { ls.add(fn); const u = children.subscribe(fn); return () => { ls.delete(fn); u(); }; };
const getId = () => { const l = children.all(); return active && l.some((c) => c.id === active) ? active : l[0]?.id ?? null; };
export const useChildren = () => useCollection(children);
export function useActiveChild() {
  const id = useSyncExternalStore(sub, getId, getId);
  const child = useCollection(children).find((c) => c.id === id);
  return { child, age: ageInYears(child?.birthDate) };
}
