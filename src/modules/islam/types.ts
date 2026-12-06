import type { AgeGroup } from '../../core/children/age';

export type Block =
  | { type: 'text'; text: string }
  | { type: 'steps'; title?: string; steps: { icon: string; text: string }[] }
  | { type: 'quran_ref'; surah: string; ayahs?: string; note: string }
  | { type: 'story'; paragraphs: string[] }
  | { type: 'list'; title: string; items: string[] };

export interface Question { id: string; type: 'mcq' | 'picture' | 'order' | 'open'; prompt: string; options?: { id: string; label: string; icon?: string }[]; correct?: string | string[] }
export interface Source { label: string; verified: boolean }
export interface MotherGuide { background: string[]; sessionPlan: { min: number; title: string; text: string }[]; tips?: string[] }
export interface Scenario { scene: string; text: string; question: string; options: { id: string; label: string }[]; correct: string; outcome: string }
export interface Evidence { kind: 'quran' | 'hadith'; text?: string; ref: string; explain?: string; verified: boolean }

/** A lesson: either a mother-led session (blocks + mother guide) or an island lesson (scenario + evidence). */
export interface Lesson {
  id: string;
  title: string;
  subtitle?: string;
  icon: string;
  summary: string;
  ageMin: number;
  ageMax: number;
  minutes?: number;
  objectives: string[];
  values: string[];
  blocks: Block[];
  ageNotes: Partial<Record<AgeGroup, string>>;
  practice: string[];
  discussion: string[];
  questions: Question[];
  sources: Source[];
  reviewStatus: 'verified' | 'pending_review';
  mother?: MotherGuide;
  // island lessons
  placeId?: string;
  scenario?: Scenario;
  evidence?: Evidence;
  commitment?: string;
  praise?: string;
  videoUrl?: string; // 30-second video once produced
}

export interface AkhlaqSpec {
  icon: string; scene: string; text: string; question: string; options: string[]; correct: number; outcome: string;
  quiz: string; quizOptions: string[]; quizCorrect: number; commitment: string; praise: string;
  quran?: string; quranText?: string; explain: string; ageMin?: number; videoUrl?: string;
}
