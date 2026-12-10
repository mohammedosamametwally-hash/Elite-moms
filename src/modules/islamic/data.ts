import curriculum from '../../content/curriculum.json';
import { Collection, type Entity } from '../../core/storage/collection';

export interface IUnit { n: number; title: string; intro: string[] }
export interface ILesson {
  id: string; unit: number; n: number; title: string; image: string;
  intro?: string[]; goal?: string[]; explain?: string[]; activity?: string[]; app?: string[]; story?: string[]; summary?: string[]; next?: string[];
  review?: string;
  island?: string[]; stories?: { title: string; id: string }[]; adhkar?: string[];
}
export const UNITS = (curriculum as unknown as { units: IUnit[] }).units;
export const LESSONS = (curriculum as unknown as { lessons: ILesson[] }).lessons.map((l) => ({ ...l, image: `./${l.image}` }));
export const lessonOf = (id: string) => LESSONS.find((l) => l.id === id);
export const lessonsOfUnit = (n: number) => LESSONS.filter((l) => l.unit === n);

/** One row per child per finished lesson (never a score). */
export interface IslamicDone extends Entity { childId: string; lessonId: string; at: string }
export const islamicDone = new Collection<IslamicDone>('islamic_done', 'islamic_done');
export const doneKey = (childId: string, lessonId: string) => `${childId}:${lessonId}`;
export const toggleDone = (childId: string, lessonId: string, on: boolean) => {
  if (on) islamicDone.upsert({ id: doneKey(childId, lessonId), childId, lessonId, at: new Date().toISOString() });
  else islamicDone.remove(doneKey(childId, lessonId));
};
