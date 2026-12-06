import { Collection, type Entity } from './storage/collection';
import { useCollection } from './storage/useCollection';
export type FavoriteKind = 'story' | 'activity' | 'place' | 'video' | 'situation';
export interface Favorite extends Entity { kind: FavoriteKind; itemId: string }
export const favorites = new Collection<Favorite>('favorites', 'favorites');
const fid = (k: FavoriteKind, i: string) => `${k}:${i}`;
export function toggleFavorite(k: FavoriteKind, i: string) { const id = fid(k, i); if (favorites.get(id)) favorites.remove(id); else favorites.upsert({ id, kind: k, itemId: i }); }
export const isFavorite = (k: FavoriteKind, i: string) => Boolean(favorites.get(fid(k, i)));
export function useFavorites(k: FavoriteKind) { return new Set(useCollection(favorites).filter((f) => f.kind === k).map((f) => f.itemId)); }
