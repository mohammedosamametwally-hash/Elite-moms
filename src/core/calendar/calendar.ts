/**
 * The mother's calendar for this section. Items are grouped under a header
 * (e.g. «📖 الأسبوع 7: الصدق») with small sub-tasks she can tick ✓ or skip
 * («فوّتي النهارده») — nothing ever turns red.
 */
import { Collection, type Entity } from '../storage/collection';
import { localDate, uid } from '../ids';

export type CalGroup = 'program' | 'story' | 'island' | 'activity' | 'outing' | 'tradition' | 'quran' | 'islamic' | 'manual';
export const GROUP_META: Record<CalGroup, { icon: string; color: string; label: string }> = {
  program: { icon: '📖', color: '#5b8a78', label: 'البرنامج' },
  story: { icon: '🌙', color: '#7a5f86', label: 'قصة' },
  island: { icon: '🏝️', color: '#4f86b0', label: 'الجزيرة' },
  activity: { icon: '🎨', color: '#e0a23a', label: 'نشاط' },
  outing: { icon: '📍', color: '#8e6d67', label: 'خروجة' },
  tradition: { icon: '🏡', color: '#c06a7a', label: 'عادة عيلتنا' },
  quran: { icon: '📗', color: '#3f8f6e', label: 'القرآن' },
  islamic: { icon: '🕌', color: '#3f8f6e', label: 'التربية الإسلامية' },
  manual: { icon: '📌', color: '#b76e6b', label: 'موعد' },
};

export interface CalendarEvent extends Entity {
  date: string;
  time?: string;
  group: CalGroup;
  groupTitle: string; // header the sub-task appears under
  title: string; // the small sub-task
  link?: string; // in-app route
  childIds: string[];
  status: 'planned' | 'done' | 'skipped';
  planId?: string;
  notes?: string;
}

export const calendarEvents = new Collection<CalendarEvent>('calendar_events', 'calendar_events');

export function addEvent(e: Omit<CalendarEvent, 'id' | 'updatedAt' | 'status'>): { duplicate: boolean } {
  const dup = calendarEvents.all().find((x) => x.date === e.date && x.link === e.link && x.title === e.title);
  if (dup) return { duplicate: true };
  calendarEvents.upsert({ ...e, id: uid('evt'), status: 'planned' });
  return { duplicate: false };
}

export const setStatus = (id: string, status: CalendarEvent['status']) => calendarEvents.patch(id, { status });

/** Replace a plan's future, not-yet-done events with a new list (one write). */
export function applyPlan(planId: string, events: Omit<CalendarEvent, 'id' | 'updatedAt' | 'status' | 'planId'>[]) {
  const today = localDate();
  const old = calendarEvents.all().filter((e) => e.planId === planId && e.date >= today && e.status === 'planned');
  const keep = new Set(calendarEvents.all().filter((e) => e.planId === planId && e.status !== 'planned').map((e) => `${e.date}|${e.title}`));
  calendarEvents.removeMany(old.map((e) => e.id));
  calendarEvents.upsertMany(
    events.filter((e) => e.date >= today && !keep.has(`${e.date}|${e.title}`)).map((e, i) => ({ ...e, id: `${planId}:${e.date}:${i}`, status: 'planned' as const, planId })),
  );
}

export function clearPlan(planId: string) {
  const today = localDate();
  calendarEvents.removeMany(calendarEvents.all().filter((e) => e.planId === planId && e.date >= today && e.status === 'planned').map((e) => e.id));
}
