import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, ChevronLeft, Settings2, Sparkles } from 'lucide-react';
import { HelpButton, HeroScreen, HowItWorks, Purpose, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild, useChildren } from '../../core/children/children';
import { DAY_NAMES, localDate } from '../../core/ids';
import { FOUNDATIONS, FEELINGS_WEEK, VALUE_WEEKS, TOTAL_WEEKS, type Week } from './programData';
import { DEFAULT_ENROLLMENT, enroll, enrollment, nextDay, stopProgram, weekNumberOn, weekProgress } from './programStore';

const HOW = [
  'مرة واحدة: اختاري يوم الجلسة وليالي القصة — السنة كلها تنزل في التقويم أسبوع بأسبوع.',
  'أول 10 أسابيع: طفلك يعرف ربنا، ويعرف إنه مسلم، ويعرف الرسول ﷺ والقرآن والأحاديث.',
  'بعدها كل أسبوع قيمة واحدة: جلسة + قصص + فيديو الجزيرة + اتفاق مكافأة + قعدة العيلة.',
];

export function ProgramHome() {
  const [help, setHelp] = useState(false);
  const [setup, setSetup] = useState(false);
  const e = useCollection(enrollment).find((x) => x.id === 'program' && x.active);
  const done = new Set(useCollection(weekProgress).filter((w) => w.done).map((w) => w.n));
  const current = e ? Math.max(1, weekNumberOn(e)) : 0;
  const groups: { title: string; weeks: Week[] }[] = [
    { title: 'المرحلة الأولى: أعرف ربي وديني', weeks: [...FOUNDATIONS, FEELINGS_WEEK] },
    ...['البيت', 'المسجد', 'المدرسة', 'الأقارب والجيران', 'السوق', 'الملعب'].map((p) => ({ title: `المرحلة التانية: أخلاقي في ${p === 'السوق' ? 'السوق ومع الناس' : p === 'الملعب' ? 'الملعب ومع أصحابي' : p}`, weeks: VALUE_WEEKS.filter((w) => w.place === p) })),
  ];

  return (
    <HeroScreen title="سنة مع طفلي" sub="كتاب تربية في شكل رحلة… أسبوع بأسبوع" image={IMG.islamic} actions={<>{e && <button className="glass-btn" aria-label="إعدادات البرنامج" onClick={() => setSetup(true)}><Settings2 size={20} /></button>}<HelpButton glass onClick={() => setHelp(true)} /></>}>
      <HowItWorks id="program" title="إزاي البرنامج بيشتغل؟" steps={HOW} open={help} onClose={() => setHelp(false)} />
      {!e ? (
        <>
          <Purpose title="رحلة سنة… قيمة واحدة كل أسبوع" points={['ربنا والإسلام أولًا', 'الرسول ﷺ والقرآن', 'قيمة كل أسبوع', 'مدعومة بقرآن وحديث', 'قصة + فيديو + مكافأة']} />
          <button className="btn primary block lg" onClick={() => setSetup(true)}><Sparkles size={20} /> ابدئي البرنامج</button>
        </>
      ) : (
        <Link to={`/program/week/${current}`} className="program-card">
          <span className="small" style={{ opacity: .9 }}>الأسبوع {current} من {TOTAL_WEEKS}</span>
          <span className="big">{[...FOUNDATIONS, FEELINGS_WEEK, ...VALUE_WEEKS].find((w) => w.n === current)?.title}</span>
          <div className="progress"><i style={{ width: `${(done.size / TOTAL_WEEKS) * 100}%` }} /></div>
          <span className="small">خلّصتوا {done.size} أسبوع • افتحي الأسبوع <ChevronLeft size={14} style={{ verticalAlign: 'middle' }} /></span>
        </Link>
      )}

      {groups.map((g) => (
        <section key={g.title}>
          <div className="section-head"><h3>{g.title}</h3><span className="small muted">{g.weeks.filter((w) => done.has(w.n)).length}/{g.weeks.length}</span></div>
          <div className="stack" style={{ gap: 8 }}>
            {g.weeks.map((w) => (
              <Link key={w.n} to={`/program/week/${w.n}`} className={`step-item ${done.has(w.n) ? 'done' : ''} ${w.n === current ? 'current' : ''}`}>
                <span className="num">{done.has(w.n) ? <Check size={16} /> : w.n}</span>
                <span className="grow"><b>{w.icon} {w.title}</b>{w.n === current && <div className="small" style={{ color: 'var(--primary)' }}>الأسبوع الحالي</div>}</span>
                <ChevronLeft size={18} className="chev" />
              </Link>
            ))}
          </div>
        </section>
      ))}
      <ProgramSetup open={setup} onClose={() => setSetup(false)} />
    </HeroScreen>
  );
}

function ProgramSetup({ open, onClose }: { open: boolean; onClose: () => void }) {
  const kids = useChildren();
  const { child } = useActiveChild();
  const cur = useCollection(enrollment).find((x) => x.id === 'program' && x.active);
  const [s, setS] = useState(() => cur ?? { ...DEFAULT_ENROLLMENT, childIds: child ? [child.id] : [], startDate: nextDay(localDate(), DEFAULT_ENROLLMENT.sessionDay) });
  const total = useMemo(() => 1 + s.storyDays.length + 1 + 2, [s.storyDays.length]);
  const toggle = (k: 'storyDays' | 'islandDays', d: number) => setS({ ...s, [k]: s[k].includes(d) ? s[k].filter((x) => x !== d) : [...s[k], d].sort() });
  const save = () => {
    if (!s.childIds.length) return toast('اختاري طفل واحد على الأقل');
    enroll({ ...s, active: true });
    toast('البرنامج نزل في التقويم ✓ — يلا نبدأ الأسبوع الأول');
    onClose();
  };
  const Days = ({ k }: { k: 'storyDays' | 'islandDays' }) => <div className="chips">{DAY_NAMES.map((n, i) => <button key={n} className="chip-btn" aria-pressed={s[k].includes(i)} onClick={() => toggle(k, i)}>{n}</button>)}</div>;
  return (
    <Sheet open={open} onClose={onClose} title={cur ? 'إعدادات البرنامج' : 'ابدئي «سنة مع طفلي»'}>
      <div className="stack">
        {kids.length > 1 && <div className="field">لمين؟<div className="chips">{kids.map((k) => <button key={k.id} className="chip-btn" aria-pressed={s.childIds.includes(k.id)} onClick={() => setS({ ...s, childIds: s.childIds.includes(k.id) ? s.childIds.filter((x) => x !== k.id) : [...s.childIds, k.id] })}>{k.avatar} {k.name}</button>)}</div></div>}
        <div className="grid c2">
          <label className="field">يوم الجلسة<select className="input" value={s.sessionDay} onChange={(e) => setS({ ...s, sessionDay: Number(e.target.value), startDate: nextDay(localDate(), Number(e.target.value)) })}>{DAY_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
          <label className="field">الساعة<input className="input" type="time" value={s.sessionTime} onChange={(e) => setS({ ...s, sessionTime: e.target.value })} /></label>
        </div>
        <label className="field">نبدأ من<input className="input" type="date" value={s.startDate} min={localDate()} onChange={(e) => setS({ ...s, startDate: e.target.value })} /></label>
        <div className="field">ليالي القصة <span className="hint">الساعة {s.storyTime}</span><Days k="storyDays" /></div>
        <label className="field">ميعاد القصة<input className="input" type="time" value={s.storyTime} onChange={(e) => setS({ ...s, storyTime: e.target.value })} /></label>
        <div className="field">أيام فيديو الجزيرة<Days k="islandDays" /></div>
        <div className="grid c2">
          <label className="field">قعدة العيلة<select className="input" value={s.familyDay} onChange={(e) => setS({ ...s, familyDay: Number(e.target.value) })}>{DAY_NAMES.map((n, i) => <option key={n} value={i}>{n}</option>)}</select></label>
          <label className="field">الساعة<input className="input" type="time" value={s.familyTime} onChange={(e) => setS({ ...s, familyTime: e.target.value })} /></label>
        </div>
        <div className="notice info">كل أسبوع هينزل في التقويم كمجموعة واحدة فيها حوالي {total} مهام صغيرة بعلامة ✓. ولو فاتك يوم: «فوّتي» من غير أي إحساس بالذنب.</div>
        <button className="btn primary block lg" onClick={save}>{cur ? 'حفظ التعديلات' : `ابدئي (${TOTAL_WEEKS} أسبوع)`}</button>
        {cur && <button className="btn danger block" onClick={() => { stopProgram(); toast('تم إيقاف البرنامج'); onClose(); }}>إيقاف البرنامج</button>}
      </div>
    </Sheet>
  );
}
