/** «عادات عيلتنا»: small rituals that repeat — they become the child's memories. */
import { Collection, type Entity } from '../../core/storage/collection';
import { applyPlan, clearPlan } from '../../core/calendar/calendar';
import { addDays, localDate, uid, weekday } from '../../core/ids';

export type Rhythm = 'weekly' | 'monthly' | 'yearly';
export const RHYTHM_LABEL: Record<Rhythm, string> = { weekly: 'كل أسبوع', monthly: 'كل شهر', yearly: 'كل سنة' };
export interface TraditionIdea { icon: string; title: string; rhythm: Rhythm; how: string; day?: number; month?: number }
export const TRADITION_IDEAS: TraditionIdea[] = [
  { icon: '🗣️', title: 'قعدة الجمعة', rhythm: 'weekly', day: 5, how: 'بعد الغدا: كل واحد يحكي أحلى حاجة حصلت ويرد على سؤال الأسبوع.' },
  { icon: '🥞', title: 'فطار الجمعة الكبير', rhythm: 'weekly', day: 5, how: 'الأطفال يساعدوا في التحضير، وكل أسبوع حد يختار الأكلة.' },
  { icon: '🎬', title: 'سهرة فيلم العيلة', rhythm: 'weekly', day: 4, how: 'فيلم مناسب + فشار + نتكلم عن الفيلم بعده.' },
  { icon: '🎲', title: 'ليلة الألعاب', rhythm: 'weekly', day: 3, how: 'لعبة جماعية من غير شاشات — الكسبان يختار لعبة الأسبوع الجاي.' },
  { icon: '🌳', title: 'يوم الطبيعة', rhythm: 'monthly', how: 'خروجة في الهوا الطلق أول جمعة في الشهر.' },
  { icon: '🤝', title: 'يوم الخير', rhythm: 'monthly', how: 'نعمل حاجة لغيرنا: نتبرع بلعبة، نزور حد عيان، نطعم قطط الشارع.' },
  { icon: '💌', title: 'جواب لكل طفل', rhythm: 'monthly', how: 'ماما تكتب لكل طفل جواب صغير عن حاجة فخورة بيها — تتجمع في علبة.' },
  { icon: '📏', title: 'نقيس الطول على الحيطة', rhythm: 'monthly', how: 'علامة على الحيطة أو الباب بالتاريخ — وسجّليها في ملفه.' },
  { icon: '🌙', title: 'تزيين البيت لرمضان', rhythm: 'yearly', how: 'فانوس + زينة من صنع الأطفال + لوحة «أعمالي في رمضان».' },
  { icon: '🐑', title: 'العيد بتاعنا', rhythm: 'yearly', how: 'لبس العيد، صلاة العيد سوا، والعيدية — وصورة كل سنة في نفس المكان.' },
  { icon: '🎂', title: 'يوم ميلاده', rhythm: 'yearly', how: 'سؤال كل سنة: «إيه أكتر حاجة بتحبها؟» نكتب الإجابة ونقارن السنين.' },
  { icon: '📸', title: 'صورة أول يوم دراسة', rhythm: 'yearly', month: 9, how: 'نفس المكان ونفس الوقفة كل سنة — تتفرجوا عليها لما يكبر.' },
];
/** Rotating Friday talk topics. */
export const FRIDAY_TOPICS = [
  'إيه أحلى حاجة حصلت الأسبوع ده؟', 'مين ساعدك الأسبوع ده… ومين إنت ساعدته؟', 'حاجة صعبة عملتها وكنت شجاع؟', 'لو تقدر تشكر ربنا على 3 حاجات… إيه هي؟',
  'حاجة جديدة اتعلمتها؟', 'مين صاحبك الجديد؟', 'إمتى زعلت… وعملت إيه؟', 'نفسك نعمل إيه سوا الأسبوع الجاي؟',
];
export const fridayTopic = (date = localDate()) => FRIDAY_TOPICS[Math.floor(new Date(date).getTime() / (7 * 864e5)) % FRIDAY_TOPICS.length];

export interface Tradition extends Entity { icon: string; title: string; rhythm: Rhythm; how: string; day?: number; date: string; time?: string; childIds: string[]; active: boolean }
export const traditions = new Collection<Tradition>('family_traditions', 'family_traditions');

export function occurrences(t: Pick<Tradition, 'rhythm' | 'day' | 'date'>, from = localDate(), count = 12): string[] {
  const out: string[] = [];
  if (t.rhythm === 'weekly') { let d = from; while (weekday(d) !== (t.day ?? weekday(t.date))) d = addDays(d, 1); for (let i = 0; i < count; i++) out.push(addDays(d, i * 7)); }
  else {
    const [y, m, dd] = t.date.split('-').map(Number);
    for (let i = 0; out.length < count && i < count * 2; i++) {
      const dt = t.rhythm === 'monthly' ? new Date(y, m - 1 + i, Math.min(dd, 28), 12) : new Date(y + i, m - 1, dd, 12);
      const s = localDate(dt); if (s >= from) out.push(s);
    }
  }
  return out;
}
export function saveTradition(t: Omit<Tradition, 'id' | 'updatedAt' | 'active'> & { id?: string }) {
  const full = traditions.upsert({ ...t, id: t.id ?? uid('trd'), active: true });
  const count = full.rhythm === 'weekly' ? 26 : full.rhythm === 'monthly' ? 12 : 3;
  applyPlan(`tradition:${full.id}`, occurrences(full, localDate(), count).map((date) => ({
    date, time: full.time, group: 'tradition', groupTitle: `${full.icon} ${full.title}`, title: full.title === 'قعدة الجمعة' ? `سؤال: ${fridayTopic(date)}` : full.how.split(/[.—]/)[0], link: `/traditions`, childIds: full.childIds,
  })));
  return full;
}
export function stopTradition(id: string) { traditions.remove(id); clearPlan(`tradition:${id}`); }
