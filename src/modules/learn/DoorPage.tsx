import { useParams } from 'react-router-dom';
import { Empty, Screen } from '../../ui/kit';
import { DOORS, PLANNED, topicsInDoor } from './data';
import { TopicCard } from './LearnHome';

export function DoorPage() {
  const { id = '' } = useParams();
  const d = DOORS.find((x) => x.id === id);
  if (!d) return <Screen title="نتعلم سوا" back="/learn"><Empty icon="📚" text="الباب مش موجود" /></Screen>;
  const list = topicsInDoor(d.id);
  return (
    <Screen title={`${d.icon} ${d.title}`} sub={d.sub} back="/learn">
      {list.length ? <div className="stack">{list.map((t) => <TopicCard key={t.topic_id} t={t} />)}</div> : <Empty icon="🌱" text="لسه بنجهز مواضيع الباب ده" />}
      {(PLANNED[d.id] ?? []).length > 0 && (
        <section>
          <h3 className="group-title">قريبًا</h3>
          <div className="chips">{PLANNED[d.id].map((p) => <span key={p} className="chip-btn" aria-disabled="true" style={{ opacity: .6 }}>{p}</span>)}</div>
          <p className="small muted" style={{ marginTop: 6 }}>المواضيع دي بتتجهز وبتمر بمراجعة قبل ما تظهر.</p>
        </section>
      )}
    </Screen>
  );
}
