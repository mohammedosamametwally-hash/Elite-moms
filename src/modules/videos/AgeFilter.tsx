import { useEffect, useRef } from 'react';

/** «طفلك سنه كام؟» — one age; videos whose band includes it show up. */
export function AgeFilter({ age, onChange }: { age: number | null; onChange: (a: number | null) => void }) {
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => { row.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }, [age]);
  return (
    <section className="age-filter" aria-label="سن الطفل">
      <b>طفلك سنه كام؟</b>
      <div className="age-chips" role="radiogroup" ref={row}>
        <button role="radio" aria-checked={age === null} className="chip-btn" onClick={() => onChange(null)}>الكل</button>
        {Array.from({ length: 12 }, (_, i) => i + 1).map((a) => <button key={a} role="radio" aria-checked={age === a} className="chip-btn" onClick={() => onChange(a)}>{a} {a === 1 ? 'سنة' : a <= 10 ? 'سنين' : 'سنة'}</button>)}
      </div>
    </section>
  );
}
export const defaultAge = (a?: number) => (a === undefined ? null : Math.min(12, Math.max(1, a)));
