import { useCollection } from '../../core/storage/useCollection';
import { calendarEvents, type CalendarEvent } from '../../core/calendar/calendar';
import { expandSchedules, schedules, type Occurrence } from '../../core/calendar/schedules';

export interface DayGroup { key: string; title: string; group: CalendarEvent['group']; items: CalendarEvent[] }
export function groupEvents(list: CalendarEvent[]): DayGroup[] {
  const m = new Map<string, DayGroup>();
  for (const e of [...list].sort((a, b) => (a.time ?? '99').localeCompare(b.time ?? '99'))) {
    const g = m.get(e.groupTitle) ?? { key: e.groupTitle, title: e.groupTitle, group: e.group, items: [] };
    g.items.push(e); m.set(e.groupTitle, g);
  }
  return [...m.values()];
}
export function useDay(date: string, childId?: string): { groups: DayGroup[]; appts: Occurrence[] } {
  const ev = useCollection(calendarEvents).filter((e) => e.date === date && (!childId || !e.childIds.length || e.childIds.includes(childId)));
  const appts = expandSchedules(useCollection(schedules).filter((s) => !childId || s.childId === childId), date, date);
  return { groups: groupEvents(ev), appts };
}
