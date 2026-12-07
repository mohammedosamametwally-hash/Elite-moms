/** Family's own organising states and where they stopped — never a score for the child. */
import { Collection, type Entity } from '../../core/storage/collection';
export type LearnState = 'started' | 'tried' | 'revisit';
export const STATE_LABEL: Record<LearnState, string> = { started: 'بدأناه', tried: 'جرّبناه', revisit: 'نحب نرجع له' };
export interface LearnProgress extends Entity { topicId: string; state?: LearnState; position: number; level?: string; at: string }
export const learnProgress = new Collection<LearnProgress>('learn_progress', 'learn_progress');
export function savePosition(topicId: string, position: number, level: string) {
  const cur = learnProgress.get(topicId);
  learnProgress.upsert({ id: topicId, topicId, position, level, state: cur?.state ?? 'started', at: new Date().toISOString() });
}
export const setState = (topicId: string, state: LearnState) => { const cur = learnProgress.get(topicId); learnProgress.upsert({ id: topicId, topicId, position: cur?.position ?? 0, level: cur?.level, state, at: new Date().toISOString() }); };
