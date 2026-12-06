export interface Art { emoji: string; bg: string }
export interface Media { path?: string; art: Art; alt?: string }
export type DataOrigin = 'production' | 'sample' | 'mock';
