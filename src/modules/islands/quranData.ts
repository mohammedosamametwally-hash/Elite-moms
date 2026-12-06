/** Juz ʿAmma + Al-Fatiha, in the order children usually memorise (shortest first). */
import { Collection, type Entity } from '../../core/storage/collection';

export interface Surah { n: number; name: string; ayahs: number }
export const SURAHS: Surah[] = [
  { n: 1, name: 'الفاتحة', ayahs: 7 }, { n: 114, name: 'الناس', ayahs: 6 }, { n: 113, name: 'الفلق', ayahs: 5 }, { n: 112, name: 'الإخلاص', ayahs: 4 },
  { n: 111, name: 'المسد', ayahs: 5 }, { n: 110, name: 'النصر', ayahs: 3 }, { n: 109, name: 'الكافرون', ayahs: 6 }, { n: 108, name: 'الكوثر', ayahs: 3 },
  { n: 107, name: 'الماعون', ayahs: 7 }, { n: 106, name: 'قريش', ayahs: 4 }, { n: 105, name: 'الفيل', ayahs: 5 }, { n: 104, name: 'الهمزة', ayahs: 9 },
  { n: 103, name: 'العصر', ayahs: 3 }, { n: 102, name: 'التكاثر', ayahs: 8 }, { n: 101, name: 'القارعة', ayahs: 11 }, { n: 100, name: 'العاديات', ayahs: 11 },
  { n: 99, name: 'الزلزلة', ayahs: 8 }, { n: 98, name: 'البينة', ayahs: 8 }, { n: 97, name: 'القدر', ayahs: 5 }, { n: 96, name: 'العلق', ayahs: 19 },
  { n: 95, name: 'التين', ayahs: 8 }, { n: 94, name: 'الشرح', ayahs: 8 }, { n: 93, name: 'الضحى', ayahs: 11 }, { n: 92, name: 'الليل', ayahs: 21 },
  { n: 91, name: 'الشمس', ayahs: 15 }, { n: 90, name: 'البلد', ayahs: 20 }, { n: 89, name: 'الفجر', ayahs: 30 }, { n: 88, name: 'الغاشية', ayahs: 26 },
  { n: 87, name: 'الأعلى', ayahs: 19 }, { n: 86, name: 'الطارق', ayahs: 17 }, { n: 85, name: 'البروج', ayahs: 22 }, { n: 84, name: 'الانشقاق', ayahs: 25 },
  { n: 83, name: 'المطففين', ayahs: 36 }, { n: 82, name: 'الانفطار', ayahs: 19 }, { n: 81, name: 'التكوير', ayahs: 29 }, { n: 80, name: 'عبس', ayahs: 42 },
  { n: 79, name: 'النازعات', ayahs: 46 }, { n: 78, name: 'النبأ', ayahs: 40 },
];
/** Video per surah (repeat-after-me style). Empty until the channel's videos are linked. */
export const SURAH_VIDEOS: Record<number, string> = {};
export const CHANNEL_QUERY = 'تعلم مع زكريا';

export type SurahStatus = 'none' | 'listening' | 'learning' | 'memorized';
export const STATUS_META: Record<SurahStatus, { label: string; icon: string }> = {
  none: { label: 'لسه', icon: '⚪' }, listening: { label: 'بيسمعها', icon: '🎧' }, learning: { label: 'بيحفظها', icon: '📝' }, memorized: { label: 'حفظها', icon: '✅' },
};
export interface SurahProgress extends Entity { childId: string; surah: number; status: SurahStatus; lastReview?: string }
export const surahProgress = new Collection<SurahProgress>('quran_progress', 'quran_progress');
