/** One photo album for everything: child milestones and family traditions. */
import { Collection, type Entity } from '../storage/collection';
export interface AlbumPhoto extends Entity {
  childIds: string[];
  kind: 'milestone' | 'tradition' | 'moment';
  refId: string; // milestone id / tradition id
  title: string;
  date: string;
  caption?: string;
  photoId: string;
}
export const album = new Collection<AlbumPhoto>('album', 'album');
export const MAX_PHOTOS_PER_CHILD = 30;
export const photosOfChild = (all: AlbumPhoto[], childId: string) => all.filter((p) => p.childIds.includes(childId));
