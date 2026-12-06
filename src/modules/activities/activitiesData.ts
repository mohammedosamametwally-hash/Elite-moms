import type { DataOrigin, Media } from '../../content/types';
import data from '../../content/imported/activities.json';
export interface Activity {
  id: string; title: string; categoryId: string; activeMinutes?: number; durationText?: string; materials: string[]; steps: string[];
  skills: string[]; benefits: string[]; safety: string[]; image: Media; videoUrl?: string; origin: DataOrigin;
}
export const ACTIVITIES = (data as unknown as { activities: Activity[] }).activities;
export const ACTIVITY_CATEGORIES: { id: string; name: string; icon: string }[] = [
  { id: 'arts_crafts', name: 'فنون وأشغال', icon: '🎨' }, { id: 'handmade', name: 'صناعة بإيدينا', icon: '✂️' }, { id: 'science', name: 'تجارب علمية', icon: '🧪' },
  { id: 'magic', name: 'خدع وسحر', icon: '🪄' }, { id: 'find_collect', name: 'دوّر واجمع', icon: '🔍' }, { id: 'battles', name: 'تحديات ومسابقات', icon: '🏁' }, { id: 'outdoor', name: 'في الهوا الطلق', icon: '🌳' },
];
export const activityById = (id: string) => ACTIVITIES.find((a) => a.id === id);
export const catOf = (id: string) => ACTIVITY_CATEGORIES.find((c) => c.id === id);
