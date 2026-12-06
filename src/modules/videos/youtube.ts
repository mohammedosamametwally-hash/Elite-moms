/** YouTube id from watch / shorts / youtu.be / embed links. */
export function youtubeId(url?: string): { id: string; vertical: boolean } | undefined {
  if (!url) return undefined;
  const m = url.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/);
  return m ? { id: m[1], vertical: url.includes('/shorts/') } : undefined;
}
