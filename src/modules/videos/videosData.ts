/**
 * Curated video library. Lists are chosen by the Elite Moms team (fill CURATED
 * with reviewed YouTube links); the mother can also add her own vetted links.
 * Channel suggestions are SEARCH links only — no invented video ids.
 */
import { Collection, type Entity } from '../../core/storage/collection';
export interface VideoCategory { id: string; name: string; icon: string }
export const VIDEO_CATEGORIES: VideoCategory[] = [
  { id: 'quran', name: 'قرآن', icon: '📗' }, { id: 'arabic', name: 'عربي', icon: 'أ' }, { id: 'english', name: 'English', icon: 'A' },
  { id: 'math', name: 'رياضيات', icon: '🔢' }, { id: 'movement', name: 'حركة ورياضة', icon: '🤸' }, { id: 'seerah', name: 'السيرة', icon: '🌴' }, { id: 'islamic', name: 'قصص إسلامية', icon: '🌙' },
];
export const CHANNEL_SUGGESTIONS: { category: string; name: string; query: string; note: string }[] = [
  { category: 'quran', name: 'تعلّم مع زكريا', query: 'تعلم مع زكريا', note: 'ترديد السور آية آية' },
  { category: 'arabic', name: 'الحروف العربية', query: 'تعليم الحروف العربية للأطفال أنشودة', note: 'أناشيد الحروف' },
  { category: 'english', name: 'Super Simple Songs', query: 'Super Simple Songs', note: 'أغاني إنجليزي للصغار' },
  { category: 'english', name: 'Alphablocks', query: 'Alphablocks', note: 'نطق الحروف' },
  { category: 'math', name: 'Numberblocks', query: 'Numberblocks', note: 'الأرقام والعد' },
  { category: 'movement', name: 'GoNoodle', query: 'GoNoodle', note: 'اجري واقفز مع الكرتون' },
  { category: 'movement', name: 'Cosmic Kids Yoga', query: 'Cosmic Kids Yoga', note: 'يوجا بالحكايات' },
  { category: 'seerah', name: 'السيرة النبوية للأطفال', query: 'السيرة النبوية للأطفال', note: 'اختاري ما لا يصوّر النبي ﷺ' },
  { category: 'islamic', name: 'Omar & Hana', query: 'Omar and Hana', note: 'أناشيد وقصص إسلامية' },
];
export interface Video extends Entity { title: string; youtubeId: string; vertical: boolean; category: string; curated?: boolean }
export const videos = new Collection<Video>('kid_videos', 'kid_videos');
/** Team-curated list (fill after review). */
export const CURATED: Omit<Video, 'updatedAt'>[] = [];
