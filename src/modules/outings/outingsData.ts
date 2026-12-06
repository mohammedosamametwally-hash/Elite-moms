import type { DataOrigin, Media } from '../../content/types';
import data from '../../content/imported/places.json';
export interface Place {
  id: string; name: string; nameEn?: string; categoryId: string; description?: string; governorate: string; area: string; address?: string;
  ageMin?: number; ageMax?: number; image: Media; socialUrl?: string; venueType?: string; workingHours?: string; phone?: string; origin: DataOrigin;
}
export interface Branch { id: string; placeId: string; name: string; governorate: string; area: string; address?: string }
const d = data as unknown as { places: Place[]; branches: Branch[]; areas: { governorate: string; area: string }[]; categories: { id: string; name: string; icon: string }[] };
export const PLACES = d.places;
export const BRANCHES = d.branches;
export const AREAS = d.areas;
export const PLACE_CATEGORIES = d.categories;
export const placeById = (id: string) => PLACES.find((p) => p.id === id);
export const branchesOf = (id: string) => BRANCHES.filter((b) => b.placeId === id);
export const GOVERNORATES = [...new Set(AREAS.map((a) => a.governorate))].sort((a, b) => a.localeCompare(b, 'ar'));
/** Prices file is coming from the owner — keyed by place id. */
export const PRICES: Record<string, string> = {};

/** Outings that cost nothing — ideas, not venues. */
export const FREE_OUTINGS: { icon: string; title: string; how: string }[] = [
  { icon: '🌳', title: 'نزهة في أقرب جنينة', how: 'خدي أكل من البيت وكورة، ودوّروا على 5 ألوان في الطبيعة.' },
  { icon: '🕌', title: 'صلاة الجمعة أو العصر في المسجد', how: 'علّميه آداب المسجد قبلها، وبعدها كلموا الإمام أو اقروا لوحة المسجد.' },
  { icon: '📚', title: 'المكتبة العامة', how: 'كتير من المكتبات العامة بتسمح بالقراءة جوّه مجانًا — اسألي عن ركن الأطفال.' },
  { icon: '🚶', title: 'مشية استكشاف في الحي', how: 'اعدّوا العربيات الحمرا، وصوّروا أحلى باب، واتكلموا عن الجيران.' },
  { icon: '🌅', title: 'نتفرج على الغروب', how: 'من البلكونة أو من مكان عالي، واحكوا عن خلق ربنا.' },
  { icon: '👵', title: 'زيارة الجدة أو الأقارب', how: 'خلّيه يجهّز كارت أو رسمة هدية — صلة رحم وذكرى.' },
  { icon: '🛒', title: 'مشوار السوق مع مهمة', how: 'ادّيله قائمة صغيرة يدوّر عليها بنفسه ويحسب الفلوس.' },
  { icon: '🏖️', title: 'الكورنيش أو البحر', how: 'لعب في الرمل، وجمع صدف، واتكلموا عن البحر.' },
];
