import { useEffect, useState } from 'react';
import { Sheet, toast } from '../../ui/kit';
import { children, type Child } from '../../core/children/children';
import { DAILY_MINUTES, GOALS, GOAL_IDS, INTERESTS, type GoalId } from '../../core/children/goals';

/** One short, skippable screen: up to 3 goals, minutes a day, interests. */
export function ChildSetup({ child, open, onClose }: { child?: Child; open: boolean; onClose: () => void }) {
  const [goals, setGoals] = useState<GoalId[]>([]);
  const [minutes, setMinutes] = useState(15);
  const [interests, setInterests] = useState<string[]>([]);
  useEffect(() => { if (child && open) { setGoals(child.goals ?? []); setMinutes(child.dailyMinutes ?? 15); setInterests(child.interests ?? []); } }, [child, open]);
  if (!child) return null;
  const toggleGoal = (g: GoalId) => setGoals((x) => (x.includes(g) ? x.filter((y) => y !== g) : x.length >= 3 ? (toast('3 أهداف كفاية في البداية'), x) : [...x, g]));
  const save = () => { children.patch(child.id, { goals, dailyMinutes: minutes, interests, setupAt: new Date().toISOString() }); toast('تمام — هنقترح عليكي حاجات على مقاس ' + child.name + ' ✓'); onClose(); };
  return (
    <Sheet open={open} onClose={onClose} title={`عايزة تركزي على إيه مع ${child.name}؟`}>
      <div className="stack">
        <p className="small muted">اختياري — من 1 لـ3 حاجات. تقدري تغيّريها في أي وقت.</p>
        <div className="grid c2" style={{ gap: 8 }}>
          {GOAL_IDS.map((g) => (
            <button key={g} className="tile" aria-pressed={goals.includes(g)} onClick={() => toggleGoal(g)} style={{ textAlign: 'start', justifyItems: 'start' }}>
              <span><span className="ti" style={{ fontSize: 20 }}>{GOALS[g].icon}</span> <b>{GOALS[g].label}</b></span><span className="small muted">{GOALS[g].hint}</span>
            </button>
          ))}
        </div>
        <div className="field">وقتكم سوا في اليوم تقريبًا
          <div className="chips">{DAILY_MINUTES.map((m) => <button key={m} className="chip-btn" aria-pressed={minutes === m} onClick={() => setMinutes(m)}>{m} دقيقة</button>)}</div>
        </div>
        <div className="field">بيحب إيه؟ (اختياري)
          <div className="chips">{INTERESTS.map((i) => <button key={i} className="chip-btn" aria-pressed={interests.includes(i)} onClick={() => setInterests((x) => (x.includes(i) ? x.filter((y) => y !== i) : [...x, i]))}>{i}</button>)}</div>
        </div>
        <button className="btn primary block lg" onClick={save}>حفظ</button>
        <button className="btn ghost block" onClick={onClose}>بعدين</button>
      </div>
    </Sheet>
  );
}
