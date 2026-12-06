import { Collection, type Entity } from '../../core/storage/collection';
import { uid } from '../../core/ids';
/** A reward agreement between the mother and a child: steps → stars → reward. */
export interface Agreement extends Entity {
  childId: string; title: string; steps: string[]; reward: string; rewardIcon: string; target: number;
  period: 'weekly' | 'monthly' | 'open'; stars: { at: string }[]; status: 'active' | 'won' | 'redeemed'; startedAt: string;
}
export const agreements = new Collection<Agreement>('reward_agreements', 'reward_agreements');
export function createAgreement(a: Pick<Agreement, 'childId' | 'title' | 'steps' | 'reward' | 'rewardIcon' | 'target' | 'period'>) {
  return agreements.upsert({ ...a, id: uid('agr'), stars: [], status: 'active', startedAt: new Date().toISOString() });
}
export const AGREEMENT_IDEAS: { title: string; steps: string[] }[] = [
  { title: 'نرتب ألعابنا', steps: ['أرجّع كل لعبة مكانها بعد اللعب'] }, { title: 'نوم في الميعاد', steps: ['أغسل سناني', 'أكون في السرير قبل 8:30'] },
  { title: 'كلام بهدوء', steps: ['أتكلم من غير صراخ', 'أقول من فضلك وشكرًا'] }, { title: 'صلاتي في وقتها', steps: ['أتوضأ لما أسمع الأذان', 'أصلي مع ماما أو بابا'] },
  { title: 'مساعد ماما', steps: ['أساعد في ترتيب السفرة'] }, { title: 'الشاشة في وقتها', steps: ['أقفل الشاشة لما الوقت يخلص من غير زعل'] },
  { title: 'واجباتي أولًا', steps: ['أخلّص الواجب قبل اللعب'] }, { title: 'أكل صحي', steps: ['آكل خضار مع الغدا'] },
];
/** Rewards with value and a memory — experiences over things. */
export const REWARD_IDEAS: { title: string; icon: string }[] = [
  { title: 'نشاط مع ماما', icon: '🎨' }, { title: 'خروجة مع بابا', icon: '🚲' }, { title: 'يختار قصة الليلة', icon: '📖' }, { title: 'سهرة فيلم عائلي', icon: '🎬' },
  { title: 'يختار أكلة العشا', icon: '🍕' }, { title: 'نزهة في الحديقة', icon: '🌳' }, { title: 'نطبخ حاجة سوا', icon: '🧁' }, { title: 'زيارة الجدة', icon: '👵' },
];
