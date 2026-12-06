import { useSyncExternalStore } from 'react';
import type { Collection, Entity } from './collection';
export function useCollection<T extends Entity>(c: Collection<T>): T[] { return useSyncExternalStore(c.subscribe, c.all, c.all); }
