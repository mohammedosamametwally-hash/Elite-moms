import raw from '../../content/net3allem/topics.json';
import { normalizeAr } from '../../ui/kit';
import type { Door, Level, Mode, SituationEntry, Topic } from './types';

const data = raw as unknown as { doors: Door[]; topics: Topic[]; planned: Record<string, string[]>; situations: SituationEntry[] };

/** Pilot build: pilot topics are visible with a mother-only badge. Before launch set to false → only approved/published show. */
export const SHOW_PILOT = true;
const visible = (t: Topic) => t.status === 'approved' || t.status === 'published' || (SHOW_PILOT && t.status === 'pilot');

export const DOORS = data.doors;
export const TOPICS = data.topics.filter(visible);
export const PLANNED = data.planned;
export const SITUATIONS = data.situations;
export const topicById = (id: string) => TOPICS.find((t) => t.topic_id === id);
export const topicsInDoor = (door: string) => TOPICS.filter((t) => t.parent_categories.includes(door));

export const LEVELS: { id: Level; label: string }[] = [
  { id: '2-3', label: '2–3 سنين' }, { id: '4-5', label: '4–5 سنين' }, { id: '6-8', label: '6–8 سنين' }, { id: '9-10', label: '9–10 سنين' },
];
export const levelForAge = (age?: number): Level => (age === undefined ? '4-5' : age <= 3 ? '2-3' : age <= 5 ? '4-5' : age <= 8 ? '6-8' : '9-10');
export const MODE_META: Record<Mode, { label: string; icon: string }> = {
  story: { label: 'حكاية', icon: '📖' }, conversation: { label: 'حوار', icon: '💬' }, practice: { label: 'تجربة عملية', icon: '🖐️' },
  explore: { label: 'اكتشاف', icon: '🔎' }, activity: { label: 'نشاط ولعب', icon: '🧩' },
};
/** The level guides the experience; it never hides a topic. */
export const blocksFor = (t: Topic, level: Level) => t.blocks.filter((b) => !b.levels || b.levels.includes(level));

const SYN: [string[], string[]][] = [
  [['بيكدب', 'بيكذب', 'كذب', 'كدب', 'بيخبي'], ['كذب', 'الصدق', 'غلط']],
  [['يصلي', 'صلاه', 'الصلاه'], ['صلاه', 'وضوء']],
  [['ربنا', 'الله', 'حب الله', 'مين خلق'], ['ربنا', 'الخلق', 'الله']],
  [['ياكل', 'الاكل', 'السفره'], ['الاكل', 'بسم الله']],
  [['يساعد', 'البيت', 'ترتيب'], ['مساعده', 'البيت']],
  [['قران', 'سوره'], ['قران', 'سوره']],
];
/** Free search over titles, summary and keywords, with everyday phrasings. */
export function searchTopics(q: string): Topic[] {
  const n = normalizeAr(q);
  if (!n) return [];
  const terms = new Set(n.split(/\s+/).filter((w) => w.length > 1 && !['ابني', 'بنتي', 'طفلي', 'مش', 'عايز', 'عن'].includes(w)));
  SYN.forEach(([k, v]) => { if (k.some((x) => n.includes(normalizeAr(x)))) v.forEach((x) => terms.add(normalizeAr(x))); });
  return TOPICS.map((t) => {
    const title = normalizeAr(`${t.title_parent} ${t.title_child}`);
    const body = normalizeAr([t.summary, ...t.keywords, ...t.situations, t.internal_category].join(' '));
    let s = 0;
    terms.forEach((w) => { if (title.includes(w)) s += 3; else if (body.includes(w)) s += 1; });
    return { t, s };
  }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s).map((x) => x.t);
}
