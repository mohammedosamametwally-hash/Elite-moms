/** What the mother wants to work on with each child — drives suggestions and search ranking. */
export type GoalId = 'language' | 'motor' | 'thinking' | 'independence' | 'emotions' | 'social' | 'values' | 'faith' | 'creativity';
export const GOALS: Record<GoalId, { label: string; icon: string; hint: string }> = {
  language: { label: 'اللغة والكلام', icon: '🗣️', hint: 'كلمات أكتر وتعبير أوضح' },
  motor: { label: 'الحركة', icon: '🤸', hint: 'جسمه وإيده' },
  thinking: { label: 'التفكير', icon: '🧩', hint: 'ملاحظة وحل مشكلات' },
  independence: { label: 'الاعتماد على نفسه', icon: '🎒', hint: 'يلبس ويرتب ويساعد' },
  emotions: { label: 'المشاعر', icon: '💗', hint: 'يفهم مشاعره ويهدى' },
  social: { label: 'التعامل مع الناس', icon: '🤝', hint: 'مشاركة وصحاب وإخوات' },
  values: { label: 'القيم والأخلاق', icon: '🌟', hint: 'صدق وأمانة ورحمة' },
  faith: { label: 'القرآن والدين', icon: '🕌', hint: 'يحب ربنا ويعرف دينه' },
  creativity: { label: 'الإبداع والخيال', icon: '🎨', hint: 'رسم وحكي وتمثيل' },
};
export const GOAL_IDS = Object.keys(GOALS) as GoalId[];
export const DAILY_MINUTES = [10, 15, 30, 45] as const;
export const INTERESTS = ['رسم وتلوين', 'عربيات', 'عرايس', 'حيوانات', 'كورة', 'مكعبات وتركيب', 'حكايات', 'طبخ', 'تجارب', 'موسيقى', 'طبيعة', 'ألغاز'];
