/**
 * Curated video library from the owner's sheet (src/content/videos.json, via scripts/import-videos.py):
 * category, channel, title, «الدرس المستفاد», age band and YouTube id. Plus a per-child watch log.
 */
import data from '../../content/videos.json';
import { Collection, type Entity } from '../../core/storage/collection';

export interface VideoCategory { id: string; name: string; icon: string }
export interface Video { id: string; category: string; channel: string; order: number; title: string; lesson: string; ageText: string; ageMin: number | null; ageMax: number | null; tag?: string; vertical: boolean }
const d = data as unknown as { categories: VideoCategory[]; videos: Video[] };
export const VIDEO_CATEGORIES = d.categories;
export const VIDEOS = d.videos;
export const videoById = (id: string) => VIDEOS.find((v) => v.id === id);
export const categoryById = (id: string) => VIDEO_CATEGORIES.find((c) => c.id === id);
/** A video fits an age when the age is inside its band; videos with no band fit everyone. */
export const fitsAge = (v: Video, age: number | null) => age === null || v.ageMin === null || v.ageMax === null || (age >= v.ageMin && age <= v.ageMax);
export const thumb = (id: string) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

/** What a child watched and for how long (seconds actually playing). */
export interface WatchEntry extends Entity { childId: string; videoId: string; seconds: number; duration?: number; position?: number; done?: boolean; at: string }
export const watchLog = new Collection<WatchEntry>('video_watch', 'video_watch');
export const watchKey = (childId: string, videoId: string) => `${childId}:${videoId}`;
export function addWatch(childId: string, videoId: string, seconds: number, duration?: number, position?: number) {
  const id = watchKey(childId, videoId);
  const cur = watchLog.get(id);
  const total = (cur?.seconds ?? 0) + seconds;
  const dur = duration && duration > 0 ? duration : cur?.duration;
  watchLog.upsert({ id, childId, videoId, seconds: total, duration: dur, position: position ?? cur?.position, done: cur?.done || Boolean(dur && ((position ?? 0) >= dur * 0.9 || total >= dur * 0.9)), at: new Date().toISOString() });
}
export const minutesText = (s: number) => (s < 60 ? `${Math.max(0, Math.round(s))} ث` : `${Math.round(s / 60)} د`);
