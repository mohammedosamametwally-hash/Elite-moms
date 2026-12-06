/**
 * One index over everything in the section, so search, suggestions and the assistant
 * all find the same content. Each item keeps its own home (route) — nothing is copied.
 */
import { normalizeAr } from '../../core/text';
import type { GoalId } from '../../core/children/goals';
import { ACTIVITIES, ACTIVITY_CATEGORIES } from '../activities/activitiesData';
import { STORIES } from '../stories/storiesData';
import { SITUATIONS } from '../situations/situationsData';
import { PLACES, PLACE_CATEGORIES, FREE_OUTINGS } from '../outings/outingsData';
import { AKHLAQ_LESSONS, SESSION_LESSONS } from '../islam/registry';
import { WEEKS } from '../program/programData';
import { TRADITION_IDEAS } from '../traditions/traditionsData';
import { SURAHS } from '../islands/quranData';
import { ADHKAR } from '../islands/adhkarData';

export type Kind = 'situation' | 'story' | 'activity' | 'lesson' | 'week' | 'place' | 'free' | 'tradition' | 'surah' | 'dhikr';
export const KIND_META: Record<Kind, { label: string; plural: string; icon: string }> = {
  situation: { label: 'موقف وحل', plural: 'تتعاملي إزاي', icon: '🧭' },
  story: { label: 'قصة', plural: 'قصص', icon: '🌙' },
  activity: { label: 'نشاط', plural: 'أنشطة', icon: '🎨' },
  lesson: { label: 'درس', plural: 'دروس الجزيرة', icon: '🏝️' },
  week: { label: 'أسبوع', plural: 'من البرنامج', icon: '📖' },
  tradition: { label: 'عادة', plural: 'عادات عيلتنا', icon: '🏡' },
  free: { label: 'خروجة ببلاش', plural: 'خروجات ببلاش', icon: '💚' },
  place: { label: 'مكان', plural: 'أماكن', icon: '📍' },
  surah: { label: 'سورة', plural: 'جزيرة القرآن', icon: '📗' },
  dhikr: { label: 'ذكر', plural: 'أذكار', icon: '🤲' },
};
export interface Item {
  kind: Kind; id: string; title: string; sub?: string; to: string; icon: string; goals: GoalId[];
  text: string; // normalised search text
  minutes?: number; ageMin?: number; ageMax?: number;
}

/** Everyday words a mother types → words used in the content. */
export const SYNONYMS: [string[], string[], Kind[]?][] = [
  [['بيشارك', 'يشارك', 'مشاركه', 'انانيه', 'العابه', 'لعبه'], ['مشاركه', 'يشارك', 'الايثار', 'التعاون', 'الدور']],
  [['نوم', 'بينام', 'ينام', 'السرير', 'سهران'], ['النوم', 'ينام', 'قبل النوم', 'اداب النوم']],
  [['اكل', 'بياكل', 'ياكل', 'الاكل', 'الخضار'], ['الاكل', 'ياكل', 'اداب الطعام', 'الاسراف']],
  [['عناد', 'عنيد', 'مش بيسمع', 'بيسمع الكلام', 'بيرفض'], ['عنيد', 'يسمع', 'اختيارين', 'بر الوالدين']],
  [['كذب', 'بيكذب', 'يكذب'], ['الكذب', 'الصدق', 'الحقيقه']],
  [['ضرب', 'بيضرب', 'عنيف', 'عدواني'], ['يضرب', 'الضرب', 'الرفق', 'الرحمه']],
  [['غيره', 'غيران', 'اخوه', 'اخته', 'البيبي', 'المولود'], ['غيره', 'اخوه', 'الصغير', 'الاخوات']],
  [['خوف', 'خايف', 'بيخاف', 'الضلمه', 'الظلام'], ['الخوف', 'يخاف', 'الضلمه', 'الشجاعه']],
  [['زعل', 'غضب', 'عصبي', 'بيزعق', 'صريخ', 'نوبه'], ['غضب', 'نوبه', 'يزعق', 'الهدوء', 'المشاعر']],
  [['موبايل', 'شاشه', 'تابلت', 'يوتيوب', 'تليفزيون', 'ايباد'], ['الشاشه', 'الفيديوهات', 'مؤقت']],
  [['مذاكره', 'واجب', 'دراسه', 'تركيز'], ['يذاكر', 'الواجب', 'التركيز']],
  [['قران', 'سوره', 'حفظ', 'يحفظ'], ['القران', 'سوره', 'الحفظ'], ['surah']],
  [['صلاه', 'يصلي', 'الصلاه'], ['الصلاه', 'المسجد', 'الوضوء']],
  [['زهقان', 'ملل', 'مزهق', 'فاضي', 'نعمل ايه'], ['نشاط', 'لعب', 'العاب'], ['activity', 'free', 'tradition']],
  [['يعتمد على نفسه', 'استقلال', 'يلبس', 'يرتب', 'ترتيب'], ['يرتب', 'ترتيب', 'نفسه', 'الاستقلال']],
  [['خجول', 'كسوف', 'مكسوف'], ['خجول', 'الخجل', 'الحياء']],
  [['حرامي', 'سرق', 'اخد حاجه'], ['الامانه', 'مش بتاعته']],
];
/** Kinds a query is clearly about (e.g. «زهقان» → activities). */
export function preferredKinds(q: string): Kind[] {
  const n = normalizeAr(q);
  return SYNONYMS.filter(([k, , kinds]) => kinds && k.some((x) => n.includes(normalizeAr(x)))).flatMap(([, , kinds]) => kinds ?? []);
}
export function expandQuery(q: string): string[] {
  const n = normalizeAr(q);
  const words = n.split(/\s+/).filter((w) => w.length > 1 && !['ابني', 'بنتي', 'طفلي', 'ازاي', 'عايزه', 'مش', 'في', 'من', 'على', 'عن', 'بس', 'ولا'].includes(w));
  const extra = SYNONYMS.filter(([k]) => k.some((x) => n.includes(normalizeAr(x)))).flatMap(([, v]) => v.map(normalizeAr));
  return [...new Set([...words, ...extra])];
}

const ACT_GOALS: Record<string, GoalId[]> = {
  arts_crafts: ['creativity', 'motor'], handmade: ['creativity', 'motor', 'thinking'], science: ['thinking', 'language'], magic: ['thinking', 'creativity'],
  find_collect: ['thinking', 'motor'], battles: ['motor', 'social'], outdoor: ['motor', 'social'],
};
const PLACE_GOALS: Record<string, GoalId[]> = {
  'sports-active': ['motor'], 'art-music-dance': ['creativity'], 'courses-camps-workshops': ['thinking', 'creativity'], 'animal-fun': ['thinking', 'emotions'],
  'fun-play': ['motor', 'social'], 'explore-the-city': ['thinking', 'language'], 'outdoor-nature': ['motor'], 'shows-cinema': ['creativity', 'language'], 'theme-parks': ['motor', 'social'],
  birthdays: ['social'], 'baby-toddler': ['motor', 'language'],
};
const SKILL_GOALS: [RegExp, GoalId][] = [[/لغ|كلم|نطق|مفردات|تعبير/, 'language'], [/حرك|عضل|توازن|تآزر|يد/, 'motor'], [/تفكير|حل|منطق|ملاحظ|تركيز|ذاكر|علمي|رياض/, 'thinking'], [/تعاون|مشارك|جماع|فريق/, 'social'], [/ثق|مشاعر|صبر|هدوء/, 'emotions'], [/إبداع|ابداع|خيال|فن/, 'creativity'], [/اعتماد|استقلال|ترتيب|مسؤولي/, 'independence']];
const SOCIAL_VALUES = /السلام|التعاون|المشاركة|الإيثار|الجار|الأقارب|الرحم|الضيف|الاستئذان|الرفق/;
const uniq = <T,>(a: T[]) => [...new Set(a)];
const join = (...p: (string | undefined)[]) => normalizeAr(p.filter(Boolean).join(' '));

export function buildIndex(): Item[] {
  const items: Item[] = [];
  for (const s of SITUATIONS) items.push({ kind: 'situation', id: s.id, title: s.title, sub: s.why, to: `/situations/${s.id}`, icon: s.icon,
    goals: s.group === 'feelings' ? ['emotions'] : s.group === 'behavior' ? ['values', 'social'] : s.group === 'daily' ? ['independence'] : ['emotions', 'faith'],
    text: join(s.title, s.why, s.say, ...s.now, ...s.longTerm) });
  for (const s of STORIES) items.push({ kind: 'story', id: s.id, title: s.title, sub: s.summary, to: `/stories/${s.id}`, icon: '🌙', goals: uniq(['values', 'language', ...(s.valueKeys.some((v) => SOCIAL_VALUES.test(v)) ? ['social' as const] : [])]),
    text: join(s.title, s.summary, s.lesson, ...s.valueKeys), minutes: s.minutes, ageMin: s.ageMin, ageMax: s.ageMax });
  for (const a of ACTIVITIES) {
    const sk = SKILL_GOALS.filter(([r]) => a.skills.some((x) => r.test(x))).map(([, g]) => g);
    items.push({ kind: 'activity', id: a.id, title: a.title, sub: [ACTIVITY_CATEGORIES.find((c) => c.id === a.categoryId)?.name, a.durationText].filter(Boolean).join(' • '), to: `/activities/${a.id}`, icon: ACTIVITY_CATEGORIES.find((c) => c.id === a.categoryId)?.icon ?? '🎨',
      goals: uniq([...(ACT_GOALS[a.categoryId] ?? []), ...sk]), text: join(a.title, ...a.skills, ...a.materials, ACTIVITY_CATEGORIES.find((c) => c.id === a.categoryId)?.name), minutes: a.activeMinutes });
  }
  for (const l of [...SESSION_LESSONS, ...AKHLAQ_LESSONS]) items.push({ kind: 'lesson', id: l.id, title: l.title, sub: l.summary, to: l.placeId ? `/lesson/${l.id}` : `/islam/lesson/${l.id}`, icon: l.icon,
    goals: l.placeId ? uniq(['values', ...(SOCIAL_VALUES.test(l.title) ? ['social' as const] : [])]) : l.id === 'lesson-feelings' ? ['emotions'] : ['faith'], text: join(l.title, l.summary, l.commitment), ageMin: l.ageMin, ageMax: l.ageMax });
  for (const w of WEEKS) items.push({ kind: 'week', id: String(w.n), title: `الأسبوع ${w.n}: ${w.title}`, sub: w.familyQuestion, to: `/program/week/${w.n}`, icon: w.icon,
    goals: w.phase === 'foundations' ? (w.n === 11 ? ['emotions'] : ['faith']) : ['values'], text: join(w.title, w.agreement, w.place) });
  for (const t of TRADITION_IDEAS) items.push({ kind: 'tradition', id: t.title, title: t.title, sub: t.how, to: '/traditions', icon: t.icon, goals: ['social', 'emotions'], text: join(t.title, t.how) });
  for (const f of FREE_OUTINGS) items.push({ kind: 'free', id: f.title, title: f.title, sub: f.how, to: '/outings', icon: f.icon, goals: ['motor', 'social'], text: join(f.title, f.how, 'خروجه ببلاش مجاني') });
  for (const p of PLACES) { const c = PLACE_CATEGORIES.find((x) => x.id === p.categoryId); items.push({ kind: 'place', id: p.id, title: p.name, sub: `${p.area} • ${c?.name ?? ''}`, to: `/outings/${p.id}`, icon: c?.icon ?? '📍', goals: PLACE_GOALS[p.categoryId] ?? [], text: join(p.name, p.nameEn, p.area, p.governorate, c?.name, 'خروجه مكان') }); }
  for (const s of SURAHS) items.push({ kind: 'surah', id: String(s.n), title: `سورة ${s.name}`, sub: `${s.ayahs} آيات`, to: `/islands/quran/${s.n}`, icon: '📗', goals: ['faith'], text: join('سوره', s.name, 'قران حفظ') });
  for (const d of ADHKAR) items.push({ kind: 'dhikr', id: d.id, title: d.when, sub: d.tip, to: '/islands/adhkar', icon: d.icon, goals: ['faith'], text: join(d.when, d.time, d.tip, 'ذكر اذكار') });
  return items;
}
let cache: Item[] | null = null;
export const INDEX = () => (cache ??= buildIndex());

const KIND_WEIGHT: Record<Kind, number> = { situation: 3, story: 2, activity: 2, lesson: 2, week: 1.5, tradition: 1.2, free: 1.2, surah: 1, dhikr: 1, place: 0.6 };
/** Ranked search: title hits beat body hits; the child's goals nudge ties. */
export function search(q: string, opts: { goals?: GoalId[]; age?: number; limit?: number } = {}) {
  const terms = expandQuery(q);
  if (!terms.length) return [];
  const own = normalizeAr(q).split(/\s+/).filter((w) => terms.includes(w));
  const prefer = preferredKinds(q);
  const scored = INDEX().map((it) => {
    const title = normalizeAr(it.title);
    let s = 0;
    for (const t of terms) { if (title.includes(t)) s += 4; else if (it.text.includes(t)) s += 1.5; }
    if (!s) return null;
    s *= KIND_WEIGHT[it.kind];
    if (own.length && own.every((w) => title.includes(w))) s += 12; // the title says exactly what she typed
    else if (own.length > 1 && own.every((w) => title.includes(w) || it.text.includes(w))) s *= 1.5;
    if (prefer.includes(it.kind)) s *= 2.5;
    if (opts.goals?.some((g) => it.goals.includes(g))) s += 1;
    if (opts.age !== undefined && ((it.ageMin !== undefined && opts.age < it.ageMin) || (it.ageMax !== undefined && opts.age > it.ageMax))) s *= 0.6;
    return { it, s };
  }).filter((x): x is { it: Item; s: number } => Boolean(x)).sort((a, b) => b.s - a.s);
  return scored.slice(0, opts.limit ?? 60).map((x) => x.it);
}
