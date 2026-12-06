/**
 * Program enrollment (one per family) and per-week progress.
 * Enrolling = one-time setup: the whole year is written to the calendar as
 * weekly groups («📖 الأسبوع 7: الصدق») with small ✓ sub-tasks.
 */
import { Collection, type Entity } from '../../core/storage/collection';
import { applyPlan, clearPlan, type CalendarEvent } from '../../core/calendar/calendar';
import { addDays, localDate, weekday } from '../../core/ids';
import { WEEKS, TOTAL_WEEKS, type Week } from './programData';
import { storiesForValue } from '../stories/storiesData';
import { lessonById } from '../islam/registry';

export interface Enrollment extends Entity {
  // id = 'program'
  childIds: string[];
  startDate: string; // first day of week 1
  sessionDay: number; sessionTime: string;
  storyDays: number[]; storyTime: string;
  islandDays: number[]; islandTime: string;
  familyDay: number; familyTime: string;
  active: boolean;
}
export interface WeekProgress extends Entity { n: number; done: boolean; notes?: string; doneAt?: string }

export const enrollment = new Collection<Enrollment>('program_enrollment', 'program_enrollment');
export const weekProgress = new Collection<WeekProgress>('program_weeks', 'program_weeks');

export const DEFAULT_ENROLLMENT: Omit<Enrollment, 'id' | 'updatedAt' | 'childIds' | 'startDate'> = {
  sessionDay: 6, sessionTime: '17:00', storyDays: [0, 2, 4], storyTime: '20:00', islandDays: [1, 3], islandTime: '18:30', familyDay: 5, familyTime: '11:00', active: true,
};

/** Next occurrence of `day` on or after `from`. */
export function nextDay(from: string, day: number) { let d = from; while (weekday(d) !== day) d = addDays(d, 1); return d; }

/** Week number for a date (1-based), or 0 before start. */
export function weekNumberOn(e: Pick<Enrollment, 'startDate'>, date = localDate()) {
  if (date < e.startDate) return 0;
  const [y1, m1, d1] = e.startDate.split('-').map(Number);
  const [y2, m2, d2] = date.split('-').map(Number);
  const days = Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
  return Math.min(TOTAL_WEEKS, Math.floor(days / 7) + 1);
}

/** The dated sub-tasks for one program week. */
export function weekEvents(e: Enrollment, w: Week): Omit<CalendarEvent, 'id' | 'updatedAt' | 'status' | 'planId'>[] {
  const start = addDays(e.startDate, (w.n - 1) * 7);
  const dayOf = (wd: number) => { for (let i = 0; i < 7; i++) { const d = addDays(start, i); if (weekday(d) === wd) return d; } return start; };
  const groupTitle = `الأسبوع ${w.n}: ${w.title}`;
  const base = { group: 'program' as const, groupTitle, childIds: e.childIds };
  const out: Omit<CalendarEvent, 'id' | 'updatedAt' | 'status' | 'planId'>[] = [
    { ...base, date: dayOf(e.sessionDay), time: e.sessionTime, title: `جلسة الافتتاح: ${w.title}`, link: `/program/week/${w.n}` },
  ];
  const stories = w.valueKey ? storiesForValue(w.valueKey) : [];
  e.storyDays.forEach((d, i) => {
    const s = stories[i % Math.max(1, stories.length)];
    out.push({ ...base, group: 'story', date: dayOf(d), time: e.storyTime, title: s ? `قصة قبل النوم: ${s.title}` : 'قصة قبل النوم من اختيارك', link: s ? `/stories/read/${s.id}` : '/stories' });
  });
  const lesson = lessonById(w.lessonId);
  if (w.phase === 'values' && lesson) e.islandDays.forEach((d) => out.push({ ...base, group: 'island', date: dayOf(d), time: e.islandTime, title: `فيديو الجزيرة: ${w.title}`, link: `/lesson/${encodeURIComponent(lesson.id)}` }));
  else if (w.islandLink) out.push({ ...base, group: 'island', date: dayOf(e.islandDays[0] ?? 1), time: e.islandTime, title: w.islandLink.includes('quran') ? 'جزيرة القرآن: اسمعوا سورة' : 'جزيرة الأذكار: ذكر جديد', link: w.islandLink });
  out.push({ ...base, date: dayOf(e.familyDay), time: e.familyTime, title: `قعدة العيلة: ${w.familyQuestion}`, link: `/program/week/${w.n}` });
  return out;
}

export function enroll(e: Omit<Enrollment, 'id' | 'updatedAt'>) {
  const saved = enrollment.upsert({ ...e, id: 'program' });
  applyPlan('program', WEEKS.flatMap((w) => weekEvents(saved, w)));
  return saved;
}

export function stopProgram() {
  enrollment.patch('program', { active: false });
  clearPlan('program');
}

export function markWeek(n: number, done: boolean, notes?: string) {
  weekProgress.upsert({ id: `week:${n}`, n, done, notes, doneAt: done ? new Date().toISOString() : undefined });
}
