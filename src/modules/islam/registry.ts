/**
 * All lessons in one registry:
 *  - mother-led sessions (program foundations + Islamic basics), from content/lessons.json + foundations.ts
 *  - Akhlaq island lessons (30-second video + story → evidence → question → commitment), from content/akhlaq.json
 * Religious text: only the single verse supplied by the product owner (النساء 58) is shown;
 * all other evidence is a reference + plain explanation until reviewed.
 */
import lessonsJson from '../../content/lessons.json';
import akhlaqJson from '../../content/akhlaq.json';
import { FOUNDATION_LESSONS } from './foundations';
import type { AkhlaqSpec, Lesson } from './types';

export const AKHLAQ = akhlaqJson as unknown as Record<string, AkhlaqSpec>;
export const SESSION_LESSONS: Lesson[] = [...Object.values(lessonsJson as unknown as Record<string, Lesson>), ...FOUNDATION_LESSONS];

export interface IslandPlace {
  id: string; name: string; subtitle: string;
  hotspot: [number, number, number, number]; // % of the island image: left, top, width, height
  groups: { title: string; lessons: string[] }[];
}
export const PLACES: IslandPlace[] = [
  { id: 'home', name: 'البيت', subtitle: 'مع أهلي', hotspot: [12.5, 53, 17, 37], groups: [
    { title: 'مع أهلي', lessons: ['برّ الوالدين', 'شكر الوالدين', 'الرفق', 'الصدق', 'الكلمة الطيبة', 'إفشاء السلام'] },
    { title: 'على المائدة', lessons: ['آداب الطعام', 'آداب العطاس', 'الحياء', 'لا نعيب الطعام', 'آداب الشرب', 'ترك الإسراف'] },
    { title: 'يومي', lessons: ['دعاء الاستيقاظ', 'البدء باليمين', 'آداب النوم'] },
  ] },
  { id: 'relatives', name: 'الأقارب والجيران', subtitle: 'مع أقاربي وجيراني', hotspot: [9.8, 8.5, 19, 40], groups: [
    { title: 'مع أقاربي', lessons: ['صلة الرحم', 'توقير الكبير', 'الرحمة بالصغار', 'إكرام الضيف', 'عيادة المريض'] },
    { title: 'مع جيراني', lessons: ['إكرام الجار'] },
  ] },
  { id: 'mosque', name: 'المسجد', subtitle: 'في بيت الله', hotspot: [36, 26, 21.5, 53], groups: [
    { title: 'في بيت الله', lessons: ['آداب المسجد', 'التفسّح في المجلس', 'خفض الصوت'] },
    { title: 'لساني وغضبي', lessons: ['حفظ اللسان', 'ترك الغيبة', 'ترك الغضب'] },
  ] },
  { id: 'school', name: 'المدرسة', subtitle: 'في مدرستي', hotspot: [36, 0, 19.5, 30], groups: [
    { title: 'في مدرستي', lessons: ['الأمانة', 'الوجه الطلق', 'ترك الحسد', 'لا نتهامس دون صاحبنا', 'ترك السخرية', 'آداب التثاؤب', 'الوفاء بالوعد'] },
  ] },
  { id: 'market', name: 'السوق', subtitle: 'مع الناس', hotspot: [65, 10, 18.5, 36], groups: [
    { title: 'مع الناس', lessons: ['الاستئذان', 'إماطة الأذى', 'المصالحة'] },
    { title: 'الرحمة بالمخلوقات', lessons: ['الرحمة بالحيوان', 'الصبر', 'حسن الخلق'] },
  ] },
  { id: 'playground', name: 'الملعب', subtitle: 'مع أصحابي', hotspot: [65, 47.5, 25, 37], groups: [
    { title: 'مع أصحابي', lessons: ['حبّ الخير للناس', 'التعاون', 'مساعدة الآخرين', 'الإصلاح بين الأصحاب', 'العفو', 'التواضع', 'ألّا أؤذي أحدًا'] },
  ] },
];

export const akhlaqId = (title: string) => `ak-${title}`;
export const placeOfValue = (title: string) => PLACES.find((p) => p.groups.some((g) => g.lessons.includes(title)));

function fromSpec(title: string, placeId: string): Lesson {
  const c = AKHLAQ[title];
  const verified = Boolean(c.quranText);
  return {
    id: akhlaqId(title), title, icon: c.icon, placeId, summary: c.commitment.replace('، إن شاء الله.', '.'),
    ageMin: c.ageMin ?? 4, ageMax: 10, minutes: 3, objectives: [], values: [title], blocks: [], ageNotes: {}, practice: [], discussion: [],
    scenario: { scene: c.scene, text: c.text, question: c.question, options: c.options.map((label, i) => ({ id: String(i), label })), correct: String(c.correct), outcome: c.outcome },
    evidence: c.quran
      ? { kind: 'quran', ref: c.quran, text: c.quranText, explain: c.explain, verified }
      : { kind: 'hadith', ref: `حديث شريف عن ${title} (يُضاف النص ومصدره بعد المراجعة)`, explain: c.explain, verified: false },
    questions: [{ id: 'q1', type: 'mcq', prompt: c.quiz, options: c.quizOptions.map((label, i) => ({ id: String(i), label })), correct: String(c.quizCorrect) }],
    commitment: c.commitment, praise: c.praise, videoUrl: c.videoUrl,
    sources: [{ label: c.quran ? `القرآن الكريم — ${c.quran}` : 'حديث شريف — بعد المراجعة', verified }],
    reviewStatus: verified ? 'verified' : 'pending_review',
  };
}

export const AKHLAQ_LESSONS: Lesson[] = PLACES.flatMap((p) => p.groups.flatMap((g) => g.lessons.filter((t) => AKHLAQ[t]).map((t) => fromSpec(t, p.id))));
export const ALL_LESSONS: Lesson[] = [...SESSION_LESSONS, ...AKHLAQ_LESSONS];
export const lessonById = (id: string) => ALL_LESSONS.find((l) => l.id === id);
