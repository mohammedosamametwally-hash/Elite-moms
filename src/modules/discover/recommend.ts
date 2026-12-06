/**
 * «اقتراح النهارده»: one activity that fits the child today — goals, time, interests,
 * what they did lately and how it went. Stable for the day; «غيّري» walks down the list.
 */
import { Collection, type Entity } from '../../core/storage/collection';
import { addDays, localDate } from '../../core/ids';
import type { Child } from '../../core/children/children';
import { ACTIVITIES, type Activity } from '../activities/activitiesData';
import { INDEX } from './contentIndex';
import { STORIES, storiesForValue, type Story } from '../stories/storiesData';

export interface ActivityLog extends Entity { childId: string; activityId: string; date: string; enjoyed?: 'yes' | 'meh' | 'no'; level?: 'easy' | 'right' | 'hard' }
export const activityLog = new Collection<ActivityLog>('activity_log', 'activity_log');

const INTEREST_CATS: Record<string, string[]> = {
  'رسم وتلوين': ['arts_crafts'], 'تجارب': ['science'], 'ألغاز': ['find_collect', 'magic'], 'كورة': ['battles', 'outdoor'], 'طبيعة': ['outdoor', 'find_collect'],
  'مكعبات وتركيب': ['handmade'], 'عربيات': ['handmade', 'battles'], 'حيوانات': ['find_collect', 'arts_crafts'], 'عرايس': ['handmade', 'arts_crafts'], 'طبخ': ['science'],
};
/** Small deterministic hash so the pick is stable for a child on a given day. */
function hash(s: string) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967295; }

export interface Pick { activity: Activity; reasons: string[]; score: number }
export function rankActivities(child: Child | undefined, log: ActivityLog[], today = localDate()): Pick[] {
  const goals = child?.goals ?? [];
  const mins = child?.dailyMinutes;
  const mine = log.filter((l) => l.childId === child?.id);
  const recent = new Set(mine.filter((l) => l.date >= addDays(today, -30)).map((l) => l.activityId));
  const byCat = (cat: string) => mine.filter((l) => ACTIVITIES.find((a) => a.id === l.activityId)?.categoryId === cat);
  const idx = new Map(INDEX().filter((i) => i.kind === 'activity').map((i) => [i.id, i]));
  const liked = new Set((child?.interests ?? []).flatMap((i) => INTEREST_CATS[i] ?? []));
  return ACTIVITIES.map((a) => {
    const reasons: string[] = [];
    let s = hash(`${child?.id ?? 'x'}|${today}|${a.id}`) * 2; // gentle daily variety
    const g = idx.get(a.id)?.goals ?? [];
    const hit = goals.filter((x) => g.includes(x));
    if (hit.length) { s += 3 * hit.length; reasons.push('goal'); }
    if (mins && a.activeMinutes && a.activeMinutes <= mins) { s += 2; reasons.push('time'); }
    else if (mins && a.activeMinutes && a.activeMinutes > mins + 10) s -= 3;
    if (liked.has(a.categoryId)) { s += 2; reasons.push('interest'); }
    if (recent.has(a.id)) s -= 8; else if (!mine.some((l) => l.activityId === a.id)) { s += 1; reasons.push('new'); }
    const cat = byCat(a.categoryId);
    s += cat.filter((l) => l.enjoyed === 'yes').length * 0.8 - cat.filter((l) => l.enjoyed === 'no').length * 1.5;
    if (cat.filter((l) => l.level === 'hard').length >= 2) s -= 1.5;
    return { activity: a, reasons, score: s };
  }).sort((x, y) => y.score - x.score);
}

/** Tonight's story: the program week's value first, then the child's goals. */
export function storyTonight(child: Child | undefined, weekValue?: string, today = localDate()): Story | undefined {
  const fromWeek = weekValue ? storiesForValue(weekValue) : [];
  const pool = fromWeek.length ? fromWeek : STORIES.filter((s) => s.pages.some((p) => p.text || p.image.path));
  const real = pool.filter((s) => s.origin !== 'mock');
  const list = real.length ? real : pool;
  return [...list].sort((a, b) => hash(`${child?.id}|${today}|${a.id}`) - hash(`${child?.id}|${today}|${b.id}`))[0];
}
