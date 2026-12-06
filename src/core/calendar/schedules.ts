/** Children's appointments (training, nursery, tutor, doctor…), stored as rules and expanded for display. */
import { Collection, type Entity } from '../storage/collection';
import { addDays, weekday } from '../ids';

export type ScheduleKind = 'training' | 'lesson' | 'nursery' | 'tutor' | 'doctor' | 'quran' | 'other';
export const KIND_META: Record<ScheduleKind, { label: string; icon: string }> = {
  training: { label: 'تمرين', icon: '⚽' }, lesson: { label: 'درس / كورس', icon: '📚' }, nursery: { label: 'حضانة / مدرسة', icon: '🏫' },
  tutor: { label: 'مدرس خصوصي', icon: '✏️' }, doctor: { label: 'دكتور', icon: '🩺' }, quran: { label: 'تحفيظ قرآن', icon: '📖' }, other: { label: 'موعد آخر', icon: '📌' },
};
export interface ScheduleItem extends Entity {
  childId: string; title: string; kind: ScheduleKind; repeat: 'weekly' | 'once'; days: number[]; date?: string;
  time: string; endTime?: string; location?: string; notes?: string; from?: string; until?: string;
}
export const schedules = new Collection<ScheduleItem>('child_schedules', 'child_schedules');
export interface Occurrence { item: ScheduleItem; date: string }
export function expandSchedules(items: ScheduleItem[], from: string, to: string): Occurrence[] {
  const out: Occurrence[] = [];
  for (const it of items) {
    if (it.repeat === 'once') { if (it.date && it.date >= from && it.date <= to) out.push({ item: it, date: it.date }); continue; }
    for (let d = from; d <= to; d = addDays(d, 1)) if (it.days.includes(weekday(d)) && (!it.from || d >= it.from) && (!it.until || d <= it.until)) out.push({ item: it, date: d });
  }
  return out.sort((a, b) => (a.date + a.item.time).localeCompare(b.date + b.item.time));
}
