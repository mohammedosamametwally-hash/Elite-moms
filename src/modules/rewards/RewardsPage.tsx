import { useState } from 'react';
import { Plus, Undo2, Gift } from 'lucide-react';
import { HeroScreen, Sheet, toast, Empty } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { StarTrack } from '../../ui/StarTrack';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { AGREEMENT_IDEAS, REWARD_IDEAS, agreements, createAgreement, type Agreement } from './rewardsData';

const UNDO_MS = 10 * 60 * 1000;

export function RewardsPage() {
  const { child } = useActiveChild();
  const all = useCollection(agreements).filter((a) => a.childId === child?.id);
  const active = all.filter((a) => a.status === 'active');
  const past = all.filter((a) => a.status !== 'active');
  const [add, setAdd] = useState(false);
  const star = (a: Agreement) => {
    const stars = [...a.stars, { at: new Date().toISOString() }];
    const won = stars.length >= a.target;
    agreements.patch(a.id, { stars, status: won ? 'won' : 'active' });
    toast(won ? `🎉 ${child?.name} كسب: ${a.reward}` : 'نجمة جديدة ⭐');
  };
  const undo = (a: Agreement) => agreements.patch(a.id, { stars: a.stars.slice(0, -1), status: 'active' });
  const canUndo = (a: Agreement) => { const last = a.stars[a.stars.length - 1]; return last && Date.now() - new Date(last.at).getTime() < UNDO_MS; };
  return (
    <HeroScreen title="لوحة المكافآت" sub="اتفاق واضح… ونجوم… ومكافأة ليها قيمة" image={IMG.rewards} actions={<ChildSwitcher />}>
      <section className="card tint stack" style={{ gap: 6 }}>
        <div className="card-title">💡 قبل ما تبدئي</div>
        <ul className="ticks small">
          <li>المكافأة مؤقتة: بنستخدمها لحد ما العادة تثبت، وبعدين نقلّلها تدريجيًا ونكتفي بالتشجيع.</li>
          <li>اختاري مكافأة ليها قيمة وذكرى (وقت معاكي، خروجة) مش حاجة تتشترى كل مرة.</li>
          <li>اتفاق واحد أو اتنين بس في نفس الوقت، وخطوات صغيرة واضحة.</li>
        </ul>
      </section>
      {!child ? <Empty icon="👶" text="أضيفي طفل الأول" /> : (
        <>
          {active.map((a) => (
            <section key={a.id} className="reward-strip">
              <div className="row"><b className="grow" style={{ fontSize: 18 }}>{a.title}</b><span className="tag star">{a.stars.length}/{a.target}</span></div>
              <ul className="ticks small">{a.steps.map((s) => <li key={s}>{s}</li>)}</ul>
              <StarTrack required={a.target} progress={a.stars.length} goal={a.rewardIcon} />
              <div className="small">🎁 المكافأة: <b>{a.reward}</b></div>
              <div className="row">
                <button className="btn primary grow" onClick={() => star(a)}>⭐ نجمة</button>
                {canUndo(a) && <button className="btn secondary" onClick={() => undo(a)}><Undo2 size={16} /> تراجع</button>}
              </div>
            </section>
          ))}
          {!active.length && <Empty icon="⭐" text="مفيش اتفاق شغال — ابدئي اتفاق صغير" />}
          <button className="btn secondary block" onClick={() => setAdd(true)}><Plus size={18} /> اتفاق جديد</button>
          {past.length > 0 && (
            <section><h3 className="group-title">اللي كسبها</h3>
              <div className="card flat list">{past.map((a) => (
                <div key={a.id} className="list-row"><span className="tile-icon">{a.rewardIcon}</span><span className="grow"><div className="t">{a.title}</div><div className="d">{a.reward}</div></span>
                  {a.status === 'won' ? <button className="btn soft sm" onClick={() => agreements.patch(a.id, { status: 'redeemed' })}><Gift size={16} /> استلمها</button> : <span className="tag ok">✓ استلمها</span>}</div>
              ))}</div>
            </section>
          )}
        </>
      )}
      <NewAgreement open={add} onClose={() => setAdd(false)} childId={child?.id} />
    </HeroScreen>
  );
}

export function NewAgreement({ open, onClose, childId, preset }: { open: boolean; onClose: () => void; childId?: string; preset?: { title: string; steps: string[] } }) {
  const [title, setTitle] = useState(preset?.title ?? '');
  const [steps, setSteps] = useState((preset?.steps ?? []).join('\n'));
  const [target, setTarget] = useState(7);
  const [reward, setReward] = useState(REWARD_IDEAS[0]);
  const save = () => {
    if (!childId) return toast('أضيفي طفل الأول');
    if (!title.trim()) return toast('اكتبي اسم الاتفاق');
    createAgreement({ childId, title: title.trim(), steps: steps.split('\n').map((s) => s.trim()).filter(Boolean), reward: reward.title, rewardIcon: reward.icon, target, period: 'open' });
    toast('اتفاق جديد ✓'); onClose();
  };
  return (
    <Sheet open={open} onClose={onClose} title="اتفاق جديد">
      <div className="stack">
        {!preset && <div className="chips">{AGREEMENT_IDEAS.map((i) => <button key={i.title} className="chip-btn" aria-pressed={title === i.title} onClick={() => { setTitle(i.title); setSteps(i.steps.join('\n')); }}>{i.title}</button>)}</div>}
        <label className="field">الاتفاق<input className="input" value={title} onChange={(e) => setTitle(e.target.value)} /></label>
        <label className="field">الخطوات (كل خطوة في سطر)<textarea className="input" rows={3} value={steps} onChange={(e) => setSteps(e.target.value)} /></label>
        <div className="field">عدد النجوم<div className="stepper"><button onClick={() => setTarget(Math.max(3, target - 1))}>−</button><b>{target}</b><button onClick={() => setTarget(Math.min(30, target + 1))}>+</button></div></div>
        <div className="field">المكافأة<div className="grid c2">{REWARD_IDEAS.map((r) => <button key={r.title} className="tile" aria-pressed={reward.title === r.title} onClick={() => setReward(r)}><span className="ti">{r.icon}</span>{r.title}</button>)}</div></div>
        <button className="btn primary block lg" onClick={save}>نبدأ</button>
      </div>
    </Sheet>
  );
}
