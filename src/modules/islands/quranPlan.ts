/**
 * Juz ʿAmma memorisation plan: the mother picks a finish time, memorising days, one weekly
 * review/recitation day and repetitions. Surahs are split into equal small portions and laid
 * over her days. The calendar is the single source of truth for what is done.
 */
import { Collection, type Entity } from '../../core/storage/collection';
import { applyPlan, clearPlan, type CalendarEvent } from '../../core/calendar/calendar';
import { addDays, localDate, weekday } from '../../core/ids';
import { SURAHS, TOTAL_AYAHS, surahProgress, type Surah, type SurahStatus } from './quranData';

export type MotherMode = 'with' | 'own' | 'follow';
export const MOTHER_MODES: Record<MotherMode, { label: string; hint: string }> = {
  with: { label: 'بحفظ معاه', hint: 'تحفظوا نفس الآيات سوا' },
  own: { label: 'براجع حفظي', hint: 'هو بيحفظ وإنتِ بتراجعي اللي حافظاه' },
  follow: { label: 'بتابعه بس', hint: 'تقعدي معاه وتسمعيله' },
};
export interface QuranPlan extends Entity {
  childId: string; startDate: string; months: number; days: number[]; time: string;
  reviewDay: number; reps: number; mother: MotherMode; portion: number; active: boolean;
}
export const quranPlans = new Collection<QuranPlan>('quran_plans', 'quran_plans');
export const planId = (childId: string) => `quran:${childId}`;

/** Gentle defaults by age (2 → 10). */
export function suggestFor(age?: number) {
  if (age === undefined) return { months: 9, reps: 7, listen: false };
  if (age <= 4) return { months: 12, reps: 10, listen: true };
  if (age <= 7) return { months: 9, reps: 7, listen: false };
  return { months: 6, reps: 5, listen: false };
}
/** Comfortable new ayahs per sitting for the age. */
export const comfortableAyahs = (age?: number) => (age === undefined ? 5 : age <= 4 ? 2 : age <= 7 ? 4 : 7);

export interface Chunk { key: string; surah: Surah; from: number; to: number; whole: boolean; last: boolean }
export function chunksFor(portion: number): Chunk[] {
  const out: Chunk[] = [];
  for (const s of SURAHS) {
    const parts = Math.max(1, Math.ceil(s.ayahs / portion));
    const size = Math.ceil(s.ayahs / parts);
    for (let i = 0; i < parts; i++) {
      const from = i * size + 1, to = Math.min(s.ayahs, (i + 1) * size);
      if (from > s.ayahs) break;
      out.push({ key: `${s.n}:${from}-${to}`, surah: s, from, to, whole: parts === 1, last: to === s.ayahs });
    }
  }
  return out;
}
/** Memorising sittings available between start and start + months. */
export function sittings(start: string, months: number, days: number[], reviewDay: number) {
  const [y, m, d] = start.split('-').map(Number);
  const end = localDate(new Date(y, m - 1 + months, d, 12));
  let n = 0;
  for (let x = start; x < end; x = addDays(x, 1)) if (days.includes(weekday(x)) && weekday(x) !== reviewDay) n++;
  return { n, end };
}
/** Smallest portion (ayahs per sitting) that finishes in time. */
export function portionFor(sittingsCount: number) {
  for (let p = 1; p <= 40; p++) if (chunksFor(p).length <= sittingsCount) return p;
  return 40;
}
export const chunkLabel = (c: Pick<Chunk, 'surah' | 'from' | 'to' | 'whole'>) => (c.whole ? `سورة ${c.surah.name} كاملة` : `سورة ${c.surah.name} (آيات ${c.from}–${c.to})`);

type Ev = Omit<CalendarEvent, 'id' | 'updatedAt' | 'status' | 'planId'>;
/** Calendar events for the remaining (not done) portions, from `from` onward. */
export function planEvents(p: QuranPlan, childName: string, done: Set<string>, from = localDate(), listen = false): { events: Ev[]; end?: string } {
  const left = chunksFor(p.portion).filter((c) => !done.has(c.key));
  const base = { group: 'quran' as const, groupTitle: `📗 جزيرة القرآن — ${childName}`, childIds: [p.childId], time: p.time };
  const events: Ev[] = [];
  const verb = listen ? 'اسمعوا وردّدوا' : 'احفظوا';
  let i = 0, prev: Chunk | undefined, week: Chunk[] = [], end: string | undefined;
  const memorised = SURAHS.filter((s) => chunksFor(p.portion).filter((c) => c.surah.n === s.n).every((c) => done.has(c.key)));
  let rot = 0;
  for (let d = from; i < left.length || week.length; d = addDays(d, 1)) {
    const wd = weekday(d);
    if (wd === p.reviewDay && (week.length || memorised.length)) {
      const names = [...new Set(week.map((c) => c.surah.name))];
      if (names.length) events.push({ ...base, date: d, title: `سمّعيله اللي حفظه الأسبوع ده: ${names.join('، ')}`, link: '/islands/quran', notes: 'tasmee' });
      const older = memorised.length ? [memorised[rot % memorised.length], memorised[(rot + 1) % memorised.length]] : [];
      rot += 2;
      const rev = [...new Set(older.filter(Boolean).map((s) => s.name))];
      if (rev.length) events.push({ ...base, date: d, title: `راجعوا من القديم: ${rev.join('، ')}`, link: '/islands/quran', notes: 'review' });
      week.forEach((c) => { if (c.last && !memorised.includes(c.surah)) memorised.push(c.surah); });
      week = [];
      if (i >= left.length) break;
      continue;
    }
    if (i < left.length && p.days.includes(wd)) {
      const c = left[i++];
      if (prev) events.push({ ...base, date: d, title: `راجعوا اللي حفظتوه آخر مرة: ${chunkLabel(prev)}`, link: `/islands/quran/${prev.surah.n}`, notes: 'warmup' });
      events.push({ ...base, date: d, title: `${verb} ${chunkLabel(c)} • كرروا كل آية ${p.reps} مرات${c.last && !c.whole ? ' • وسمّعوها كاملة' : ''}`, link: `/islands/quran/${c.surah.n}`, notes: `chunk:${c.key}` });
      if (p.mother === 'own') events.push({ ...base, date: d, title: 'وإنتِ: راجعي من حفظك 5 دقايق', notes: 'mother' });
      week.push(c); prev = c; end = d;
    }
    if (d > addDays(from, 800)) break;
  }
  return { events, end };
}

export function doneChunks(events: CalendarEvent[], childId: string) {
  const id = planId(childId);
  return new Set(events.filter((e) => e.planId === id && e.status === 'done' && e.notes?.startsWith('chunk:')).map((e) => e.notes!.slice(6)));
}
export function savePlan(p: Omit<QuranPlan, 'id' | 'updatedAt' | 'active'>, childName: string, done: Set<string>, listen: boolean) {
  const plan = quranPlans.upsert({ ...p, id: p.childId, active: true });
  const { events, end } = planEvents(plan, childName, done, localDate() > plan.startDate ? localDate() : plan.startDate, listen);
  applyPlan(planId(plan.childId), events);
  return { plan, end };
}
export function stopPlan(childId: string) { quranPlans.patch(childId, { active: false }); clearPlan(planId(childId)); }

/** Status shown for a surah: the mother's choice wins, otherwise derived from the plan. */
export function surahStatus(n: number, childId: string | undefined, done: Set<string>, portion?: number): SurahStatus {
  const rec = childId ? surahProgress.get(`${childId}:${n}`) : undefined;
  if (rec) return rec.status;
  if (!portion) return 'none';
  const cs = chunksFor(portion).filter((c) => c.surah.n === n);
  return cs.some((c) => done.has(c.key)) ? 'learning' : 'none';
}
export { TOTAL_AYAHS };
