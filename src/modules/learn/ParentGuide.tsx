import { Sheet } from '../../ui/kit';
import type { Block, Topic } from './types';

/** Mother-only guide; opens over the experience without moving the child's place. */
export function ParentGuide({ t, open, onClose, block }: { t: Topic; open: boolean; onClose: () => void; block?: Block }) {
  const g = t.parent_guide;
  const hint = block && 'mom_hint' in block ? block.mom_hint : undefined;
  return (
    <Sheet open={open} onClose={onClose} title="دليل ماما">
      <div className="stack">
        {hint && <div className="notice ok"><span><b>في الخطوة دي:</b> {hint}</span></div>}
        {block?.type === 'scene' && block.source_note && <div className="notice info small">📖 {block.source_note}</div>}
        <Item h="الفكرة الأساسية" body={g.idea} />
        <Item h="افتحي الحوار" body={g.opener} note="اقتراح — قوليه بطريقتك" />
        <section className="card"><div className="card-title">أسئلة ممكن يسألها</div>
          <div className="stack" style={{ marginTop: 8, gap: 10 }}>{g.expected_questions.map((x) => (
            <div key={x.q}><b className="small">«{x.q}»</b><div className="small" style={{ marginTop: 2 }}>{x.a}</div><div className="small muted">⏳ {x.status}</div></div>
          ))}</div></section>
        <Item h="لو ما اتفاعلش" body={g.if_not_engaged} />
        <Item h="تنبيه مهم" body={g.alert} warn />
        <Item h="بعد التجربة" body={g.after} />
      </div>
    </Sheet>
  );
}
function Item({ h, body, note, warn }: { h: string; body: string; note?: string; warn?: boolean }) {
  return <section className="card" style={warn ? { borderColor: '#e0a23a' } : undefined}><div className="card-title">{h}</div><p className="small" style={{ marginTop: 6, lineHeight: 1.9 }}>{body}</p>{note && <div className="small muted">{note}</div>}</section>;
}
