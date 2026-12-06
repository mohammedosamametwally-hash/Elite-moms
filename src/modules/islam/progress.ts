import { Collection, type Entity } from '../../core/storage/collection';
export interface LessonProgress extends Entity { childId: string; lessonId: string; stars: number; completedAt: string }
export const lessonProgress = new Collection<LessonProgress>('lesson_progress', 'lesson_progress');
/** Read (2 args) or record (4 args) completion of a lesson for a child. */
export function lessonDone(childId: string | undefined, lessonId: string, set?: boolean, stars = 3): boolean {
  if (!childId) return false;
  const id = `${childId}:${lessonId}`;
  if (set) lessonProgress.upsert({ id, childId, lessonId, stars, completedAt: new Date().toISOString() });
  return Boolean(lessonProgress.get(id));
}
