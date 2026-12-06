import type { Block } from './types';
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="stack">
      {blocks.map((b, i) => {
        switch (b.type) {
          case 'text': return <p key={i} style={{ fontSize: 17, lineHeight: 1.9 }}>{b.text}</p>;
          case 'story': return <div key={i} className="stack">{b.paragraphs.map((p) => <p key={p} style={{ fontSize: 17, lineHeight: 1.9 }}>{p}</p>)}</div>;
          case 'steps': return <div key={i} className="stack">{b.title && <b style={{ color: 'var(--primary)' }}>{b.title}</b>}<ol className="numbered">{b.steps.map((s, j) => <li key={j}>{s.icon} {s.text}</li>)}</ol></div>;
          case 'list': return <div key={i} className="stack"><b style={{ color: 'var(--primary)' }}>{b.title}</b><ul className="ticks">{b.items.map((x) => <li key={x}>{x}</li>)}</ul></div>;
          case 'quran_ref': return <div key={i} className="card tint"><b>📖 سورة {b.surah}{b.ayahs ? ` — الآيات ${b.ayahs}` : ''}</b><p className="small muted" style={{ marginTop: 4 }}>{b.note}</p></div>;
        }
      })}
    </div>
  );
}
