/** «نتعلم سوا» topic record — canonical, versioned, read by the screens (no lesson text inside components). */
export type Level = '2-3' | '4-5' | '6-8' | '9-10';
export type Mode = 'story' | 'conversation' | 'practice' | 'explore' | 'activity';
export type Status = 'draft' | 'pilot' | 'approved' | 'published';
export interface Art { emoji: string; bg: string }
interface Base { levels?: Level[]; title?: string }
export type Block = Base & (
  | { type: 'scene'; label: string; title: string; art: Art; text: string; source_note?: string }
  | { type: 'pause'; question: string; prompts: string[]; mom_hint?: string }
  | { type: 'talk'; title: string; art: Art; question: string; axes: string[]; mom_hint?: string }
  | { type: 'steps'; title: string; steps: { icon: string; title: string; how: string; kid: string }[] }
  | { type: 'explore'; title: string; intro: string; items: { icon: string; name: string; look: string; think: string; discover: string; deeper?: string }[] }
  | { type: 'cards'; title: string; intro: string; cards: { icon: string; front: string; back: string }[] }
  | { type: 'listen'; title: string; art: Art; text: string; link: string; link_label: string }
);
export interface Evidence { kind: 'quran' | 'hadith'; ref: string; text: string | null; status: 'verified' | 'candidate' | 'needs_source'; note?: string }
export interface ParentGuide {
  goal: string; idea: string; opener: string; start_tip: string; alert: string;
  expected_questions: { q: string; a: string; status: string }[];
  if_not_engaged: string; after: string; sources: { label: string; status: string }[];
}
export interface Topic {
  topic_id: string; version: string; status: Status; sensitivity: 'normal' | 'review' | 'sensitive';
  door: string; parent_categories: string[]; internal_category: string;
  title_parent: string; title_child: string; summary: string; discover: string[];
  mode: Mode; minutes: number; levels: Level[]; tools: string[]; tools_note: string;
  keywords: string[]; situations: string[]; parent_guide: ParentGuide; evidence: Evidence[];
  blocks: Block[]; ending: { ask: string; try: string; life_idea: string; related: string[] };
  review: Record<'source' | 'religious' | 'educational' | 'editorial' | 'family', boolean>;
}
export interface Door { id: string; title: string; icon: string; sub: string; note: string }
export interface SituationEntry { label: string; topics: string[]; also?: string; note?: string }
