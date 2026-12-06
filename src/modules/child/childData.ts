/**
 * Child file: growth entries, developmental milestones (guidance only),
 * vaccines (Egypt MOH mandatory schedule — verify against the child's card),
 * and memory milestones for the timeline.
 */
import { Collection, type Entity } from '../../core/storage/collection';
import { localDate } from '../../core/ids';

export interface GrowthEntry extends Entity { childId: string; date: string; weightKg?: number; heightCm?: number; note?: string }
export const growth = new Collection<GrowthEntry>('child_growth', 'child_growth');

/** Milestones by age band (months). General guidance pending pediatric review. */
export interface MilestoneBand { from: number; to: number; label: string; skills: string[]; redFlags: string[] }
export const MILESTONES: MilestoneBand[] = [
  { from: 0, to: 6, label: 'من الولادة لـ6 شهور', skills: ['يبتسم لما تكلميه', 'يرفع راسه وهو على بطنه', 'يتابع الحاجات بعينه', 'يضحك ويناغي'], redFlags: ['ما بيتابعش الوش أو الحاجات بعينه', 'ما بيتفاعلش مع الأصوات العالية', 'جسمه مرخي أو متيبس جدًا'] },
  { from: 6, to: 12, label: '6 – 12 شهر', skills: ['يقعد من غير سند', 'يحبي', 'يقول «بابا/ماما»', 'يعمل باي باي'], redFlags: ['ما بيقعدش بمساعدة عند 9 شهور', 'ما بيناغيش', 'ما بيستجبش لاسمه'] },
  { from: 12, to: 24, label: 'سنة – سنتين', skills: ['يمشي لوحده', 'يقول كلمات مفردة', 'يشاور على اللي عايزه', 'يقلد اللي حواليه'], redFlags: ['ما بيمشيش عند 18 شهر', 'ما بيقولش أي كلمة عند 16 شهر', 'فقد مهارة كان بيعملها'] },
  { from: 24, to: 36, label: '2 – 3 سنين', skills: ['يقول جمل من كلمتين', 'يجري', 'يلعب لعب تخيلي', 'ينفذ أمر من خطوتين'], redFlags: ['ما بيقولش جمل من كلمتين عند سنتين', 'ما بيلعبش مع أطفال', 'بيقع كتير جدًا'] },
  { from: 36, to: 60, label: '3 – 5 سنين', skills: ['يحكي قصة بسيطة', 'يركب عجلة بثلاث عجلات', 'يرسم دائرة وإنسان بسيط', 'يلعب بالدور مع غيره'], redFlags: ['كلامه مش مفهوم للناس الغريبة عند 4 سنين', 'ما بيلعبش لعب تخيلي', 'عدواني جدًا أو منعزل جدًا'] },
  { from: 60, to: 132, label: '5 – 10 سنين', skills: ['يقرأ ويكتب كلمات', 'يتبع قواعد اللعب', 'يعبر عن مشاعره بالكلام', 'يكوّن صداقات'], redFlags: ['صعوبة مستمرة في القراءة', 'تشتت شديد مأثر على الدراسة', 'حزن أو قلق مستمر'] },
];
export const bandFor = (months?: number) => (months === undefined ? undefined : MILESTONES.find((m) => months >= m.from && months < m.to));

/** Egypt MOH mandatory schedule (summary). Ages in days after birth. */
export interface Vaccine { id: string; days: number; when: string; names: string }
export const VACCINES: Vaccine[] = [
  { id: 'v0', days: 0, when: 'عند الولادة', names: 'الالتهاب الكبدي B (جرعة صفرية) + شلل الأطفال الفموي (جرعة صفرية)' },
  { id: 'v1', days: 30, when: 'خلال الشهر الأول', names: 'الدرن (BCG)' },
  { id: 'v2', days: 61, when: 'شهرين', names: 'شلل الأطفال الفموي + الخماسي' },
  { id: 'v4', days: 122, when: '4 شهور', names: 'شلل الأطفال الفموي + الخماسي + شلل الأطفال بالحقن' },
  { id: 'v6', days: 183, when: '6 شهور', names: 'شلل الأطفال الفموي + الخماسي' },
  { id: 'v9', days: 274, when: '9 شهور', names: 'شلل الأطفال الفموي + فيتامين أ' },
  { id: 'v12', days: 365, when: 'سنة', names: 'الحصبة والنكاف والحصبة الألمانية (MMR)' },
  { id: 'v18', days: 548, when: 'سنة ونص', names: 'MMR + شلل الأطفال الفموي + الثلاثي البكتيري (منشطة) + فيتامين أ' },
];
export interface VaccineDone extends Entity { childId: string; vaccineId: string; date: string }
export const vaccinesDone = new Collection<VaccineDone>('child_vaccines', 'child_vaccines');
export function vaccineDate(birth: string, days: number) { const [y, m, d] = birth.split('-').map(Number); return localDate(new Date(y, m - 1, d + days, 12)); }

/** «أول مرة» milestones for the memories timeline. */
export const MEMORY_MILESTONES: { id: string; icon: string; title: string }[] = [
  { id: 'birth', icon: '👶', title: 'يوم الولادة' }, { id: 'sobou', icon: '🕯️', title: 'السبوع' }, { id: 'tooth', icon: '🦷', title: 'أول سنّة' },
  { id: 'step', icon: '👣', title: 'أول خطوة' }, { id: 'word', icon: '💬', title: 'أول كلمة' }, { id: 'bday1', icon: '🎂', title: 'عيد الميلاد الأول' },
  { id: 'nursery', icon: '🎒', title: 'أول يوم حضانة' }, { id: 'school', icon: '🏫', title: 'أول يوم مدرسة' }, { id: 'surah', icon: '📗', title: 'أول سورة حفظها' },
  { id: 'prayer', icon: '🕌', title: 'أول صلاة معانا' }, { id: 'fast', icon: '🌙', title: 'أول يوم صيام' }, { id: 'ride', icon: '🚲', title: 'أول مرة يركب عجلة' },
];
