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
/**
 * Memorisation videos: playlist «حفظ القران للاطفال - حفظ جزء عم» by قناة داوود للأطفال (40 videos).
 * One per surah; النبأ has only part 2 in the playlist; المطففين also has a part-1 video.
 */
export const PLAYLIST = { id: 'PLKhm8Z5pXdOXjBYqLvu2L2YCghTEPkMJj', channel: 'قناة داوود للأطفال' };
export const SURAH_VIDEOS: Record<number, { id: string; label?: string }[]> = {
  1: [{ id: 'PDgi0UJBy0E' }], 78: [{ id: 'ylvlM6a-BNs', label: 'المقطع التاني' }], 79: [{ id: 'bZrcbuZPG4A' }], 80: [{ id: 'xpUWAu0ON2w' }],
  81: [{ id: '97e7Q0WoKHs' }], 82: [{ id: 'pBcVrp_KTcQ' }], 83: [{ id: 'L0Qm6yROqN4' }, { id: 'HV1LkGjJ0Lg', label: 'المقطع الأول' }], 84: [{ id: 'hX8I9fu6jFM' }],
  85: [{ id: 'zd2CepCfXlA' }], 86: [{ id: 'GlJ2fdL_EpQ' }], 87: [{ id: 'JHPaYguYCGU' }], 88: [{ id: 'ZVnwUIRcfuQ' }], 89: [{ id: 's7r-elIrrsc' }],
  90: [{ id: 'eQSrO23iwco' }], 91: [{ id: 'nKbJKOtoNqY' }], 92: [{ id: 'nN-4Ta9iZyo' }], 93: [{ id: 'oQxRZf7-6Nk' }], 94: [{ id: 'D9GE8QOVkrg' }],
  95: [{ id: 'JE61l5hqTLs' }], 96: [{ id: 'hMvaybM39gE' }], 97: [{ id: 'i5CtZYj1-wU' }], 98: [{ id: 'ECKLNn_yUcA' }], 99: [{ id: '9byHLbiNQ-A' }],
  100: [{ id: 'KzJOlvUnWAU' }], 101: [{ id: 'qCfDjmm7RJE' }], 102: [{ id: '30zXQb_01d8' }], 103: [{ id: 'gpLZWfc4YO0' }], 104: [{ id: 'waPhdcJEWQ0' }],
  105: [{ id: 'pUAfmL9LDVE' }], 106: [{ id: '0w71_r-Z-gg' }], 107: [{ id: 'DPo4BwCOW8g' }], 108: [{ id: 's3-uQVnvjA0' }], 109: [{ id: 'g5tWOVZbJcA' }],
  110: [{ id: 'k4nmjCFedBw' }], 111: [{ id: 'AIYD2q7p1SM' }], 112: [{ id: 'hPBWgbP2GNg' }], 113: [{ id: 'svyUGy8OR2I' }], 114: [{ id: 'Kymt0nz7m5o' }],
};
/** Bonus outside the plan. */
export const AYAT_AL_KURSI = { title: 'آية الكرسي', ref: 'البقرة: 255', videoId: 'yE494gYJ-7M' };
export const surahByN = (n: number) => SURAHS.find((s) => s.n === n);
export const TOTAL_AYAHS = SURAHS.reduce((t, s) => t + s.ayahs, 0);

export type SurahStatus = 'none' | 'listening' | 'learning' | 'memorized' | 'review';
export const STATUS_META: Record<SurahStatus, { label: string; icon: string }> = {
  none: { label: 'لسه', icon: '⚪' }, listening: { label: 'بيسمعها', icon: '🎧' }, learning: { label: 'بيحفظها', icon: '📝' }, memorized: { label: 'حفظها', icon: '✅' }, review: { label: 'محتاج يراجعها', icon: '🔁' },
};
export interface SurahProgress extends Entity { childId: string; surah: number; status: SurahStatus; lastReview?: string }
export const surahProgress = new Collection<SurahProgress>('quran_progress', 'quran_progress');
