import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import { HeroScreen } from '../../ui/kit';
import { IMG, asset } from '../../ui/assets';
import { useCollection } from '../../core/storage/useCollection';
import { useActiveChild } from '../../core/children/children';
import { ChildSwitcher } from '../../ui/ChildSwitcher';
import { LESSONS, UNITS, islamicDone, lessonsOfUnit } from './data';

export function IslamicHome() {
  const { child } = useActiveChild();
  const done = new Set(useCollection(islamicDone).filter((d) => d.childId === child?.id).map((d) => d.lessonId));
  const pct = Math.round((done.size / LESSONS.length) * 100);
  const next = LESSONS.find((l) => !done.has(l.id));
  return (
    <HeroScreen title="التربية الإسلامية" sub="رحلتي مع ماما عشان اعرف ربي و ديني" image={IMG.islamic} back="/" heroClass="islamic-hero" actions={<ChildSwitcher />}>
      <section className="card" aria-label="التقدم">
        <div className="row"><b className="grow">{child ? `رحلة ${child.name}` : 'الرحلة'}</b><span className="small muted">{done.size} من {LESSONS.length} درس</span></div>
        <div className="progress" style={{ marginTop: 10 }} role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></div>
      </section>
      {next && <Link className="btn primary block lg" to={`/islamic/${next.id}`}>{done.size ? 'كمّلي من آخر درس' : 'ابدئي أول درس'}: {next.title}</Link>}
      {UNITS.map((u) => {
        const ls = lessonsOfUnit(u.n); const d = ls.filter((l) => done.has(l.id)).length;
        return (
          <section key={u.n} className="stack" style={{ gap: 8 }}>
            <div className="row"><h3 className="group-title grow" style={{ margin: 0 }}>{u.n}. {u.title}</h3><span className="small muted">{d}/{ls.length}</span></div>
            <div className="stack" style={{ gap: 8 }}>
              {ls.map((l) => (
                <Link key={l.id} to={`/islamic/${l.id}`} className="card row lesson-row">
                  <img src={asset(l.image)} alt="" width={64} height={44} loading="lazy" decoding="async" style={{ borderRadius: 10, objectFit: 'cover', flex: 'none' }} />
                  <span className="grow"><b>{l.title}</b><div className="small muted">الدرس {l.id}</div></span>
                  {done.has(l.id) && <span className="tag"><Check size={12} /></span>}
                </Link>
              ))}
            </div>
          </section>
        );
      })}
    </HeroScreen>
  );
}
