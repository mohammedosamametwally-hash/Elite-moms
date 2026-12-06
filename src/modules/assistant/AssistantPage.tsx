import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound, Send, ShieldCheck, Square, Trash2 } from 'lucide-react';
import { Screen, Sheet, toast, useOnline } from '../../ui/kit';
import { useActiveChild } from '../../core/children/children';
import { GOALS } from '../../core/children/goals';
import { INDEX, KIND_META, search } from '../discover/contentIndex';
import { SUGGESTED } from '../discover/SearchPage';
import { aiMode, ask, errorText, giveConsent, hasConsent, setTestKey, testKey, type Ref, type Turn } from './ai';

const STORE = 'em:aiChat';
const load = (): Turn[] => { try { return JSON.parse(sessionStorage.getItem(STORE) ?? '[]') as Turn[]; } catch { return []; } };
const save = (t: Turn[]) => { try { sessionStorage.setItem(STORE, JSON.stringify(t.slice(-20))); } catch { /* */ } };

/** «اسألي مساعد التربية» — test phase. Sends the question, the child's age and goals; never the name or photos. */
export function AssistantPage() {
  const [params] = useSearchParams();
  const { child, age } = useActiveChild();
  const online = useOnline();
  const [turns, setTurns] = useState<Turn[]>(load);
  const [draft, setDraft] = useState(params.get('q') ?? '');
  const [busy, setBusy] = useState(false);
  const [consent, setConsent] = useState(hasConsent);
  const [keyOpen, setKeyOpen] = useState(false);
  const [mode, setMode] = useState(aiMode);
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { save(turns); end.current?.scrollIntoView({ block: 'end' }); }, [turns]);

  const send = async (text = draft) => {
    const q = text.trim();
    if (!q || busy) return;
    if (!consent) return toast('وافقي الأول على طريقة استخدام المساعد');
    if (!mode) { setKeyOpen(true); return; }
    if (!online) return toast('المساعد محتاج نت');
    const hits = search(q, { goals: child?.goals, age, limit: 8 }).filter((h) => h.kind !== 'place').slice(0, 6);
    const refs: Ref[] = hits.map((h) => ({ token: `[[${h.kind}:${h.id}]]`, title: h.title, kind: KIND_META[h.kind].label }));
    const next: Turn[] = [...turns, { role: 'user', text: q }];
    setTurns([...next, { role: 'assistant', text: '' }]);
    setDraft(''); setBusy(true);
    abort.current = new AbortController();
    let acc = '';
    try {
      await ask(next, { age, goals: (child?.goals ?? []).map((g) => GOALS[g].label), refs }, (t) => { acc += t; setTurns([...next, { role: 'assistant', text: acc }]); }, abort.current.signal);
    } catch (e) {
      const msg = await errorText(e);
      setTurns([...next, { role: 'assistant', text: acc ? `${acc}\n\n— ${msg}` : `⚠️ ${msg}` }]);
    } finally { setBusy(false); abort.current = null; }
  };

  return (
    <Screen title="مساعد التربية" sub="تجريبي • مش بديل عن المختص" back="/"
      actions={<>{turns.length > 0 && <button className="icon-btn" aria-label="محادثة جديدة" onClick={() => { setTurns([]); sessionStorage.removeItem(STORE); }}><Trash2 size={18} /></button>}
        {mode !== 'proxy' && <button className="icon-btn" aria-label="إعدادات التجربة" onClick={() => setKeyOpen(true)}><KeyRound size={18} /></button>}</>}>
      {!consent ? (
        <section className="card stack">
          <div className="card-title"><ShieldCheck size={18} /> قبل ما تبدئي</div>
          <ul className="ticks small">
            <li>المساعد بيستخدم ذكاء اصطناعي (Claude) — ردوده إرشاد عام، مش تشخيص ولا بديل عن دكتور أو أخصائي.</li>
            <li>بنبعت سؤالك + سن {child?.name ? 'طفلك' : 'الطفل'} + أهدافك بس. <b>مش بنبعت اسمه ولا صوره ولا ملفه.</b></li>
            <li>ما تكتبيش في السؤال اسم كامل أو عنوان أو أي بيانات شخصية.</li>
            <li>المحادثة بتتمسح لما تقفلي التطبيق.</li>
          </ul>
          <button className="btn primary block lg" onClick={() => { giveConsent(true); setConsent(true); }}>موافقة — نبدأ</button>
        </section>
      ) : (
        <>
          {!turns.length && (
            <section className="stack">
              <div className="card tint small">احكيلي الموقف بالتفصيل — سنه، حصل إمتى، وإنتِ عملتي إيه. وأنا أديكي خطوات وأرشحلك من التطبيق.</div>
              <div className="chips">{SUGGESTED.slice(0, 6).map((s) => <button key={s} className="chip-btn" onClick={() => send(s)}>{s}</button>)}</div>
            </section>
          )}
          <div className="stack" aria-live="polite">
            {turns.map((t, i) => (
              <div key={i} className={`bubble ${t.role}`}>{t.role === 'assistant' ? (t.text ? <Answer text={t.text} /> : <span className="typing" aria-label="بيكتب">•••</span>) : t.text}</div>
            ))}
            <div ref={end} />
          </div>
          <form className="chat-bar" onSubmit={(e) => { e.preventDefault(); void send(); }}>
            <textarea className="input" rows={1} value={draft} placeholder="اكتبي سؤالك…" onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void send(); } }} aria-label="سؤالك" />
            {busy ? <button type="button" className="icon-btn" aria-label="وقّفي" onClick={() => abort.current?.abort()}><Square size={18} /></button>
              : <button type="submit" className="icon-btn on-primary" aria-label="ابعتي" disabled={!draft.trim()}><Send size={18} /></button>}
          </form>
        </>
      )}
      <Sheet open={keyOpen} onClose={() => setKeyOpen(false)} title="وضع التجربة">
        <KeyForm onDone={() => { setMode(aiMode()); setKeyOpen(false); }} />
      </Sheet>
    </Screen>
  );
}

function KeyForm({ onDone }: { onDone: () => void }) {
  const [k, setK] = useState(testKey());
  return (
    <div className="stack">
      <p className="small">لحد ما نشغّل السيرفر، المساعد بيشتغل بمفتاح Claude API بتاعك. المفتاح بيتحفظ على الموبايل ده بس، وما يتبعتش لأي حد غير Anthropic.</p>
      <label className="field">مفتاح API<input className="input" dir="ltr" type="password" autoComplete="off" value={k} placeholder="sk-ant-…" onChange={(e) => setK(e.target.value)} /></label>
      <button className="btn primary block lg" onClick={() => { setTestKey(k); toast(k ? 'اتحفظ ✓' : 'اتمسح'); onDone(); }}>حفظ</button>
      {testKey() && <button className="btn ghost block" onClick={() => { setTestKey(''); setK(''); onDone(); }}>امسحي المفتاح</button>}
      <p className="small muted">للتجربة بس — ما تستخدميش مفتاح عليه رصيد كبير، وما تديهوش لحد.</p>
    </div>
  );
}

/** Light formatting: numbered/bulleted lines, **bold**, and [[kind:id]] → app links. */
function Answer({ text }: { text: string }) {
  const idx = INDEX();
  const inline = (s: string, key: string): ReactNode[] => s.split(/(\[\[[a-z]+:[^\]]+\]\]|\*\*[^*]+\*\*)/g).map((part, i) => {
    const m = part.match(/^\[\[([a-z]+):([^\]]+)\]\]$/);
    if (m) { const it = idx.find((x) => x.kind === m[1] && x.id === m[2]); return it ? <Link key={key + i} to={it.to} className="ref-chip">{it.icon} {it.title}</Link> : null; }
    if (/^\*\*[^*]+\*\*$/.test(part)) return <b key={key + i}>{part.slice(2, -2)}</b>;
    return <Fragment key={key + i}>{part}</Fragment>;
  });
  return <div className="answer">{text.split('\n').map((line, i) => line.trim() ? <p key={i} className={/^\s*(\d+[.)-]|[-•])\s/.test(line) ? 'li' : undefined}>{inline(line, `l${i}-`)}</p> : null)}</div>;
}
