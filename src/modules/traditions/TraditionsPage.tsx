import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { HelpButton, HeroScreen, HowItWorks, Purpose, Sheet, toast } from '../../ui/kit';
import { IMG } from '../../ui/assets';
import { AddPhotoButton, PhotoThumb } from '../../ui/photos';
import { useCollection } from '../../core/storage/useCollection';
import { useChildren } from '../../core/children/children';
import { album } from '../../core/media/album';
import { DAY_NAMES, localDate } from '../../core/ids';
import { RHYTHM_LABEL, TRADITION_IDEAS, fridayTopic, saveTradition, stopTradition, traditions, type Rhythm, type TraditionIdea } from './traditionsData';

export function TraditionsPage() {
  const list = useCollection(traditions);
  const photos = useCollection(album).filter((p) => p.kind === 'tradition');
  const kids = useChildren();
  const [help, setHelp] = useState(false);
  const [draft, setDraft] = useState<(TraditionIdea & { date: string; time: string }) | null>(null);
  const open = (i: TraditionIdea) => setDraft({ ...i, date: localDate(), time: '' });
  const save = () => {
    if (!draft) return;
    saveTradition({ icon: draft.icon, title: draft.title.trim() || 'عادة جديدة', rhythm: draft.rhythm, how: draft.how, day: draft.day, date: draft.date, time: draft.time || undefined, childIds: kids.map((k) => k.id) });
    toast('اتضافت للتقويم ✓'); setDraft(null);
  };
  const ideas = TRADITION_IDEAS.filter((i) => !list.some((t) => t.title === i.title));
  return (
    <HeroScreen title="عادات عيلتنا" sub="حاجات صغيرة بتتكرر… وبتفضل في ذاكرته العمر كله" image={IMG.outings} actions={<HelpButton glass onClick={() => setHelp(true)} />}>
      <HowItWorks id="traditions" title="إزاي؟" open={help} onClose={() => setHelp(false)} steps={['اختاري عادة أو اكتبي عادتكم.', 'حددي اليوم — تتكرر لوحدها في التقويم.', 'صوّري كل مرة — هتتجمع الصور سنة ورا سنة.']} />
      <Purpose title="ليه عادات؟" points={['أمان وانتماء', 'ذكريات', 'هوية العيلة', 'وقت من غير شاشات']} />
      <section className="card tint"><div className="card-title">🗣️ سؤال قعدة الجمعة</div><p style={{ marginTop: 6, fontWeight: 700 }}>{fridayTopic()}</p></section>
      {list.length > 0 && (
        <section className="stack">
          <h3 className="group-title">عاداتنا</h3>
          {list.map((t) => {
            const ph = photos.filter((p) => p.refId === t.id).sort((a, b) => b.date.localeCompare(a.date));
            return (
              <div key={t.id} className="card stack">
                <div className="row"><span className="tile-icon">{t.icon}</span><span className="grow"><b>{t.title}</b><div className="small muted">{RHYTHM_LABEL[t.rhythm]}{t.rhythm === 'weekly' && t.day !== undefined ? ` • يوم ${DAY_NAMES[t.day]}` : ''}</div></span>
                  <button className="icon-btn sm" aria-label="إيقاف" onClick={() => { if (confirm('نوقف العادة دي ونشيلها من التقويم؟')) stopTradition(t.id); }}><Trash2 size={16} /></button></div>
                <div className="small">{t.how}</div>
                {ph.length > 0 && <div className="photo-grid">{ph.slice(0, 6).map((p) => <div key={p.id}><PhotoThumb photoId={p.photoId} /><div className="small muted center">{p.date.slice(0, 4)}</div></div>)}</div>}
                {kids.length > 0 && <AddPhotoButton className="btn soft" childIds={t.childIds.length ? t.childIds : kids.map((k) => k.id)} kind="tradition" refId={t.id} title={t.title} label="صورة المرة دي" />}
              </div>
            );
          })}
        </section>
      )}
      <section className="stack">
        <h3 className="group-title">أفكار</h3>
        {(['weekly', 'monthly', 'yearly'] as Rhythm[]).map((r) => (
          <div key={r} className="card flat list">
            <div className="small muted" style={{ padding: '8px 4px 0', fontWeight: 800 }}>{RHYTHM_LABEL[r]}</div>
            {ideas.filter((i) => i.rhythm === r).map((i) => (
              <button key={i.title} className="list-row" onClick={() => open(i)}><span className="tile-icon">{i.icon}</span><span className="grow"><div className="t">{i.title}</div><div className="d">{i.how}</div></span><Plus size={18} /></button>
            ))}
          </div>
        ))}
        <button className="btn secondary block" onClick={() => open({ icon: '🏡', title: '', rhythm: 'weekly', how: '', day: 5 })}><Plus size={18} /> عادة من عندنا</button>
      </section>
      <Sheet open={!!draft} onClose={() => setDraft(null)} title={draft?.title || 'عادة جديدة'}>
        {draft && (
          <div className="stack">
            <label className="field">الاسم<input className="input" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></label>
            <label className="field">بنعملها إزاي؟<textarea className="input" rows={2} value={draft.how} onChange={(e) => setDraft({ ...draft, how: e.target.value })} /></label>
            <Seg3 value={draft.rhythm} onChange={(rhythm) => setDraft({ ...draft, rhythm })} />
            {draft.rhythm === 'weekly'
              ? <div className="chips">{DAY_NAMES.map((d, i) => <button key={d} className="chip-btn" aria-pressed={draft.day === i} onClick={() => setDraft({ ...draft, day: i })}>{d}</button>)}</div>
              : <label className="field">{draft.rhythm === 'monthly' ? 'أول مرة' : 'التاريخ'}<input className="input" type="date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></label>}
            <label className="field">الوقت (اختياري)<input className="input" type="time" value={draft.time} onChange={(e) => setDraft({ ...draft, time: e.target.value })} /></label>
            <button className="btn primary block lg" onClick={save}>حفظ وإضافة للتقويم</button>
          </div>
        )}
      </Sheet>
    </HeroScreen>
  );
}
function Seg3({ value, onChange }: { value: Rhythm; onChange: (r: Rhythm) => void }) {
  return <div className="seg" role="tablist">{(['weekly', 'monthly', 'yearly'] as Rhythm[]).map((r) => <button key={r} role="tab" aria-selected={value === r} onClick={() => onChange(r)}>{RHYTHM_LABEL[r]}</button>)}</div>;
}
