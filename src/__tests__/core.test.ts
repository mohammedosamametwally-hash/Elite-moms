import { beforeEach, describe, expect, it } from 'vitest';
import { setStorageBackend } from '../core/storage/collection';
import { addDays, localDate, weekday } from '../core/ids';
import { applyPlan, calendarEvents } from '../core/calendar/calendar';
import { expandSchedules, type ScheduleItem } from '../core/calendar/schedules';
import { buildIcs } from '../core/calendar/ics';
import { FAITH_GROUPS } from '../modules/islam/faithData';
import { VIDEOS, VIDEO_CATEGORIES, fitsAge, addWatch, watchLog } from '../modules/videos/videosData';
import { DOORS, TOPICS, SITUATIONS as LEARN_SITUATIONS, blocksFor, searchTopics, topicById } from '../modules/learn/data';
import { AKHLAQ_LESSONS, ALL_LESSONS } from '../modules/islam/registry';
import { SITUATIONS } from '../modules/situations/situationsData';
import { occurrences, saveTradition } from '../modules/traditions/traditionsData';
import { VACCINES, vaccineDate, bandFor } from '../modules/child/childData';
import { SURAHS } from '../modules/islands/quranData';
import { ACTIVITIES } from '../modules/activities/activitiesData';
import { PLACES, PRICES, priceLabel } from '../modules/outings/outingsData';
import { pathLayout } from '../ui/StarTrack';
import { STORIES, storiesForValue } from '../modules/stories/storiesData';
import { existsSync } from 'node:fs';
import { chunksFor, planEvents, portionFor, sittings, suggestFor, type QuranPlan } from '../modules/islands/quranPlan';
import { SURAH_VIDEOS, TOTAL_AYAHS } from '../modules/islands/quranData';
import { AREA_CENTERS, MOBILE_AREA, distanceTo, inPriceFilter, km } from '../modules/outings/nearby';
import { AREAS, BRANCHES } from '../modules/outings/outingsData';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
beforeEach(() => setStorageBackend(mem()));

describe('نتعلم سوا content', () => {
  it('pilot: 6 topics, one per door, all five presentation modes', () => {
    expect(TOPICS).toHaveLength(6);
    expect(new Set(TOPICS.map((t) => t.door))).toEqual(new Set(DOORS.map((d) => d.id)));
    expect(new Set(TOPICS.map((t) => t.mode))).toEqual(new Set(['story', 'conversation', 'practice', 'explore', 'activity']));
  });
  it('every record has the fields the spec requires and valid links', () => {
    for (const t of TOPICS) {
      expect(t.topic_id && t.version && t.title_parent && t.title_child && t.summary, t.topic_id).toBeTruthy();
      expect(t.discover.length).toBeGreaterThan(0);
      expect(t.blocks.length).toBeGreaterThan(0);
      expect(t.parent_guide.expected_questions.length).toBeGreaterThan(0);
      expect(t.parent_guide.if_not_engaged && t.parent_guide.alert && t.parent_guide.opener).toBeTruthy();
      for (const r of t.ending.related) expect(topicById(r), r).toBeTruthy();
    }
    for (const s of LEARN_SITUATIONS) { for (const id of s.topics) expect(topicById(id), id).toBeTruthy(); if (s.also) expect(SITUATIONS.some((x) => `/situations/${x.id}` === s.also), s.also).toBe(true); }
  });
  it('no verse/hadith text before verification; nothing scored', () => {
    for (const t of TOPICS) {
      for (const e of t.evidence) if (e.status !== 'verified') expect(e.text).toBeNull();
      const strings = (v: unknown): string[] => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(strings) : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []);
      for (const str of strings(t.blocks)) expect(str).not.toMatch(/[﴿﴾{}]|قال رسول الله|قال تعالى/);
      expect(JSON.stringify([t.blocks, t.ending])).not.toMatch(/نقاط|درجة|درجات|\d\/\d|ترتيبك|كسبت/);
    }
  });
  it('level adapts blocks without hiding the topic; search understands situations', () => {
    const ikhlas = topicById('surah-ikhlas-meaning')!;
    expect(blocksFor(ikhlas, '4-5').length).toBeLessThan(blocksFor(ikhlas, '9-10').length);
    expect(searchTopics('ابني بيكدب')[0].topic_id).toBe('when-we-make-mistakes');
    expect(searchTopics('الوضوء')[0].topic_id).toBe('wudu-step-by-step');
  });
});

describe('videos from the sheet', () => {
  it('402 videos in 9 categories, each with a lesson, a channel and a valid YouTube id', () => {
    expect(VIDEO_CATEGORIES).toHaveLength(9);
    expect(VIDEOS).toHaveLength(402);
    expect(new Set(VIDEOS.map((v) => v.id)).size).toBe(402);
    for (const v of VIDEOS) { expect(v.id).toMatch(/^[\w-]{11}$/); expect(v.lesson.length).toBeGreaterThan(3); expect(VIDEO_CATEGORIES.some((c) => c.id === v.category)).toBe(true); }
  });
  it('age filter: inside the band, or no band (movement) fits all', () => {
    const math = VIDEOS.find((v) => v.category === 'math' && v.ageMin === 2)!;
    expect(fitsAge(math, 4)).toBe(true); expect(fitsAge(math, 8)).toBe(false);
    expect(VIDEOS.filter((v) => v.category === 'movement').every((v) => fitsAge(v, 1) && fitsAge(v, 12))).toBe(true);
    expect(VIDEOS.filter((v) => fitsAge(v, 5)).length).toBeGreaterThan(100);
  });
  it('watch log adds seconds and marks done near the end', () => {
    addWatch('k', 'abc', 100, 300, 100); addWatch('k', 'abc', 180, 300, 280);
    const w = watchLog.get('k:abc')!; expect(w.seconds).toBe(280); expect(w.done).toBe(true);
  });
});

describe('faith section', () => {
  it('every lesson in «أعرف ربي وديني» exists, none twice', () => {
    const ids = FAITH_GROUPS.flatMap((g) => g.ids);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(ALL_LESSONS.some((l) => l.id === id), id).toBe(true);
    expect(ids.length).toBe(27);
  });
});

describe('religious text rule', () => {
  it('only the owner-supplied verse texts are present in Akhlaq lessons', () => {
    const texts = ALL_LESSONS.map((l) => l.evidence).filter((e) => e?.text).map((e) => e!.ref);
    expect(texts.length).toBeGreaterThan(0);
    for (const r of texts) expect(r).toMatch(/النساء|التوبة/);
  });
  it('akhlaq lessons: 47', () => expect(AKHLAQ_LESSONS.length).toBe(47));
});

describe('calendar', () => {
  it('applyPlan replaces future planned events but keeps done ones', () => {
    const t = localDate();
    const ev = (d: string, title: string) => ({ date: d, group: 'program' as const, groupTitle: 'g', title, childIds: [] });
    applyPlan('p', [ev(t, 'a'), ev(addDays(t, 1), 'b')]);
    const a = calendarEvents.all().find((e) => e.title === 'a')!;
    calendarEvents.patch(a.id, { status: 'done' });
    applyPlan('p', [ev(t, 'a'), ev(addDays(t, 2), 'c')]);
    const titles = calendarEvents.all().map((e) => e.title).sort();
    expect(titles).toEqual(['a', 'c']);
  });
  it('expands weekly schedules and exports RRULE', () => {
    const it0: ScheduleItem = { id: 's', updatedAt: '', childId: 'k', title: 'تمرين', kind: 'training', repeat: 'weekly', days: [1, 3], time: '17:00' };
    const from = '2026-01-04';
    const occ = expandSchedules([it0], from, addDays(from, 13));
    expect(occ).toHaveLength(4);
    expect(occ.every((o) => [1, 3].includes(weekday(o.date)))).toBe(true);
    expect(buildIcs([], [it0], () => 'سارة')).toContain('RRULE:FREQ=WEEKLY;BYDAY=MO,WE');
  });
});

describe('traditions', () => {
  it('weekly occurrences land on the chosen day', () => {
    const o = occurrences({ rhythm: 'weekly', day: 5, date: '2026-01-01' }, '2026-01-01', 4);
    expect(o).toHaveLength(4);
    expect(o.every((d) => weekday(d) === 5)).toBe(true);
  });
  it('saving creates calendar events', () => {
    saveTradition({ icon: '🗣️', title: 'قعدة الجمعة', rhythm: 'weekly', how: 'x', day: 5, date: localDate(), childIds: [] });
    expect(calendarEvents.all().filter((e) => e.group === 'tradition').length).toBe(26);
  });
});

describe('content', () => {
  it('24 situations, each with 3 steps', () => { expect(SITUATIONS).toHaveLength(24); SITUATIONS.forEach((s) => expect(s.now).toHaveLength(3)); });
  it('Juz Amma + Fatiha = 38 surahs', () => expect(SURAHS).toHaveLength(38));
  it('imported data', () => { expect(ACTIVITIES).toHaveLength(73); expect(PLACES).toHaveLength(432); });
  it('vaccine dates from birth', () => { expect(vaccineDate('2025-01-01', 0)).toBe('2025-01-01'); expect(VACCINES[0].days).toBe(0); expect(bandFor(30)?.from).toBe(24); });
  it('prices: only app places, zero means not listed', () => {
    const ids = new Set(PLACES.map((p) => p.id));
    expect(Object.keys(PRICES).every((id) => ids.has(id))).toBe(true);
    expect(Object.keys(PRICES)).toHaveLength(307);
    expect(Object.values(PRICES).filter((p) => p.from).length).toBe(161);
    expect(Object.values(PRICES).every((p) => p.from === null || p.from > 0)).toBe(true);
    expect(priceLabel('place-p002')).toContain('١٥٠');
    expect(priceLabel('place-p001')).toBeUndefined();
  });
  it('price ranges: boundaries, unknown price hidden, budget', () => {
    expect(inPriceFilter(200, '0-200')).toBe(true);
    expect(inPriceFilter(200, '200-400')).toBe(false);
    expect(inPriceFilter(201, '200-400')).toBe(true);
    expect(inPriceFilter(5000, '1000+')).toBe(true);
    expect(inPriceFilter(null, '0-200')).toBe(false);
    expect(inPriceFilter(null, '')).toBe(true);
    expect(inPriceFilter(300, 'budget', 300)).toBe(true);
    expect(inPriceFilter(301, 'budget', 300)).toBe(false);
  });
  it('every area in the data has a centre', () => {
    const missing = [...new Set([...AREAS.map((a) => a.area), ...BRANCHES.map((b) => b.area)])].filter((a) => a !== MOBILE_AREA && !AREA_CENTERS[a.trim()]);
    expect(missing).toEqual([]);
  });
  it('nearest: area distances; mobile services count from their governorate', () => {
    const maadi = AREA_CENTERS['المعادي'];
    expect(km(maadi, AREA_CENTERS['مصر القديمة'])).toBeLessThan(km(maadi, AREA_CENTERS['الإسكندرية']));
    const p = PLACES[0];
    expect(distanceTo(maadi, { ...p, area: MOBILE_AREA, governorate: 'القاهرة' }, [])).toBeLessThan(15);
    expect(distanceTo(AREA_CENTERS['الإسكندرية'], { ...p, area: MOBILE_AREA, governorate: 'القاهرة' }, [])).toBeGreaterThan(150);
    expect(distanceTo(maadi, { ...p, area: MOBILE_AREA, governorate: 'جميع المحافظات' }, [])).toBeUndefined();
    expect(distanceTo(maadi, { ...p, area: 'المعادي', governorate: 'القاهرة' }, [])).toBeLessThan(1);
  });
  it('58 stories from the Drive: cover + 3 illustrated pages, files exist, no mock left', () => {
    expect(STORIES).toHaveLength(58);
    expect(STORIES.every((s) => s.origin === 'production')).toBe(true);
    for (const s of STORIES) {
      expect(s.pages).toHaveLength(3);
      expect(s.pages.every((p) => p.text && p.text.length > 40)).toBe(true);
      for (const m of [s.cover, ...s.pages.map((p) => p.image)]) expect(existsSync(`public/${m.path!.slice(2)}`), m.path).toBe(true);
    }
    expect(storiesForValue('الصدق').map((s) => s.title)).toContain('الصدق');
  });
  it('quran: every surah has a video; chunks cover every ayah once', () => {
    expect(SURAHS.every((x) => SURAH_VIDEOS[x.n]?.length)).toBe(true);
    for (const p of [1, 3, 5, 9]) {
      const cs = chunksFor(p);
      expect(cs.reduce((t, c) => t + c.to - c.from + 1, 0)).toBe(TOTAL_AYAHS);
      expect(cs.every((c) => c.to - c.from + 1 <= p)).toBe(true);
    }
  });
  it('quran plan fits the chosen months, nothing new on review day, done portions skipped', () => {
    const start = '2026-01-03';
    const { n } = sittings(start, 6, [6, 0, 1, 2, 3], 5);
    const portion = portionFor(n);
    expect(chunksFor(portion).length).toBeLessThanOrEqual(n);
    expect(suggestFor(3).months).toBe(12);
    const plan: QuranPlan = { id: 'k', updatedAt: '', childId: 'k', startDate: start, months: 6, days: [6, 0, 1, 2, 3], time: '17:00', reviewDay: 5, reps: 7, mother: 'own', portion, active: true };
    const { events, end } = planEvents(plan, 'يوسف', new Set(), start);
    const mem = events.filter((e) => e.notes?.startsWith('chunk:'));
    expect(mem).toHaveLength(chunksFor(portion).length);
    expect(mem.every((e) => weekday(e.date) !== 5)).toBe(true);
    expect(events.some((e) => e.notes === 'tasmee' && weekday(e.date) === 5)).toBe(true);
    expect(events.some((e) => e.notes === 'mother')).toBe(true);
    const [y, m, d] = start.split('-').map(Number);
    expect(end! < localDate(new Date(y, m - 1 + 6, d, 12))).toBe(true);
    const first = chunksFor(portion).slice(0, 5).map((c) => c.key);
    const again = planEvents(plan, 'يوسف', new Set(first), start).events.filter((e) => e.notes?.startsWith('chunk:'));
    expect(again).toHaveLength(mem.length - 5);
  });
  it('star track compresses', () => expect(pathLayout(60)).toEqual({ slots: 20, perSlot: 3 }));
});
