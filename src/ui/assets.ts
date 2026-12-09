/** Brand images, referenced once so the single-file build embeds each only once. */
export const IMG = {
  mark: './brand/mark.webp',
  island: './brand/akhlaq-island.webp',
  stories: './brand/heroes/stories.webp',
  rewards: './brand/heroes/rewards.webp',
  activities: './brand/heroes/activities.webp',
  outings: './brand/heroes/outings.webp',
  islamic: './brand/heroes/islamic.webp',
  videos: './brand/heroes/videos.webp',
};

/** Resolves a public file path; the single-file build embeds files into window.__EM_ASSETS__. */
declare global { interface Window { __EM_ASSETS__?: Record<string, string> } }
export const asset = (path: string) => (typeof window !== 'undefined' && window.__EM_ASSETS__?.[path]) || path;
