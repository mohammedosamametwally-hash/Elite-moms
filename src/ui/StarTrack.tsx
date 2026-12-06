/** Compress any target into ≤20 visible stars. */
export function pathLayout(required: number) { const slots = Math.max(1, Math.min(required, 20)); return { slots, perSlot: Math.ceil(required / slots) }; }
export function StarTrack({ required, progress, goal }: { required: number; progress: number; goal: string }) {
  const { slots, perSlot } = pathLayout(required);
  const lit = Math.min(slots, Math.floor(progress / perSlot));
  return (
    <div className="star-track" role="img" aria-label={`${Math.min(progress, required)} من ${required} نجمة`}>
      {Array.from({ length: slots }, (_, i) => <span key={i} className={`s ${i < lit ? 'on' : ''}`} aria-hidden>⭐</span>)}
      <span className="goal" aria-hidden>{progress >= required ? goal : '🎁'}</span>
    </div>
  );
}
