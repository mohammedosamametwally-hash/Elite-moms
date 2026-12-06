import { useEffect, useMemo, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronLeft, MessageCircleHeart, Search as SearchIcon } from 'lucide-react';
import { Empty, Screen } from '../../ui/kit';
import { useActiveChild } from '../../core/children/children';
import { KIND_META, search, type Item, type Kind } from './contentIndex';

const ORDER: Kind[] = ['situation', 'story', 'activity', 'lesson', 'week', 'tradition', 'free', 'surah', 'dhikr', 'place'];
export const SUGGESTED = ['ابني مش بيشارك ألعابه', 'مش راضي ينام', 'بيكذب', 'زهقان ومفيش وقت', 'خايف من الضلمة', 'نوبة غضب', 'قصة عن الصدق', 'خروجة ببلاش'];

/** «بتدوري على إيه لطفلك؟» — one search over guides, stories, activities, lessons and places. */
export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const { child, age } = useActiveChild();
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!q) input.current?.focus(); }, [q]);
  const results = useMemo(() => search(q, { goals: child?.goals, age, limit: 80 }), [q, child?.goals, age]);
  const groups = ORDER.map((k) => ({ k, items: results.filter((r) => r.kind === k).slice(0, k === 'place' ? 6 : 5) })).filter((g) => g.items.length);
  // Groups appear in the order of their best result, so the strongest answer is first.
  groups.sort((a, b) => results.indexOf(a.items[0]) - results.indexOf(b.items[0]));
  return (
    <Screen title="بتدوري على إيه؟" sub={child ? `لـ${child.name}` : undefined} back="/">
      <form className="search" onSubmit={(e) => { e.preventDefault(); const v = input.current?.value.trim() ?? ''; setParams(v ? { q: v } : {}); }}>
        <SearchIcon size={20} /><span className="sr-only">ابحثي</span>
        <input ref={input} type="search" defaultValue={q} key={q} placeholder="مشكلة، مهارة، قصة، نشاط، مكان…" enterKeyHint="search" />
      </form>
      {!q ? (
        <section>
          <div className="small muted" style={{ marginBottom: 8 }}>جربي:</div>
          <div className="chips">{SUGGESTED.map((s) => <button key={s} className="chip-btn" onClick={() => setParams({ q: s })}>{s}</button>)}</div>
        </section>
      ) : (
        <>
          <Link to={`/assistant?q=${encodeURIComponent(q)}`} className="card row" style={{ borderColor: 'var(--primary-light)' }}>
            <MessageCircleHeart size={22} color="var(--primary)" /><span className="grow"><b>اسألي مساعد التربية</b><div className="small muted">«{q}» — رد مخصوص لسن {child?.name ?? 'طفلك'}</div></span><ChevronLeft size={18} />
          </Link>
          {groups.length ? groups.map((g) => (
            <section key={g.k}>
              <h3 className="group-title">{KIND_META[g.k].icon} {KIND_META[g.k].plural}</h3>
              <div className="card flat list">{g.items.map((it) => <Row key={it.kind + it.id} it={it} />)}</div>
            </section>
          )) : <Empty icon="🔍" text="مالقيناش حاجة بالكلام ده — جربي كلمة تانية أو اسألي المساعد" />}
        </>
      )}
    </Screen>
  );
}
function Row({ it }: { it: Item }) {
  return (
    <Link to={it.to} className="list-row">
      <span className="tile-icon">{it.icon}</span>
      <span className="grow" style={{ minWidth: 0 }}><div className="t">{it.title}</div>{it.sub && <div className="d" style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{it.sub}</div>}</span>
      <ChevronLeft size={16} />
    </Link>
  );
}
