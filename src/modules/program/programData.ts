/**
 * «سنة مع طفلي» — the year program.
 * Phase 1 (10 weeks): knowing Allah, being Muslim, the Prophet ﷺ, the Quran and the hadith.
 * Week 11: feelings. Phase 2 (39 weeks): one Akhlaq value a week, grouped by place.
 * Every value week pulls from: the island lesson, bedtime stories tagged with the value,
 * a reward agreement and a family talk question — so the child meets ONE value everywhere.
 */
import { AKHLAQ, akhlaqId, placeOfValue } from '../islam/registry';

export interface Week {
  n: number;
  phase: 'foundations' | 'values';
  title: string;
  icon: string;
  place?: string;
  lessonId: string; // mother session (foundations) or island lesson (values)
  extraLessonIds?: string[];
  islandLink?: string;
  agreement?: string;
  familyQuestion: string;
  valueKey?: string; // used to tag stories
}

const F = (n: number, title: string, icon: string, lessonId: string, familyQuestion: string, extra: Partial<Week> = {}): Week => ({ n, phase: 'foundations', title, icon, lessonId, familyQuestion, ...extra });

export const FOUNDATIONS: Week[] = [
  F(1, 'مين ربنا؟', '🌞', 'lesson-blessings', 'كل واحد يقول نعمة من ربنا شافها الأسبوع ده.'),
  F(2, 'ربنا بيحبنا', '💗', 'lesson-rahman', 'إمتى حسّينا برحمة ربنا الأسبوع ده؟'),
  F(3, 'ربنا شايفنا وسامعنا', '👂', 'lesson-allah-sees', 'كل واحد يحكي خير عمله ومحدش شافه غير ربنا.'),
  F(4, 'فين ربنا؟ وصفاته', '☁️', 'lesson-where-allah', 'أنهي اسم من أسماء ربنا حبيناه أكتر؟'),
  F(5, 'ليه بنعبد ربنا؟', '🤲', 'lesson-why-worship', 'إيه العبادات اللي عملناها الأسبوع ده؟'),
  F(6, 'أنا مسلم', '🌙', 'lesson-i-am-muslim', 'إزاي الناس تعرف إننا مسلمين من أخلاقنا؟'),
  F(7, 'أحسن إنسان: سيدنا محمد ﷺ', '🌴', 'lesson-prophet-birth', 'إيه الصفة اللي هنقلّد فيها النبي ﷺ الأسبوع الجاي؟'),
  F(8, 'القرآن كلام ربنا', '📖', 'lesson-quran-word', 'أنهي سورة هنبدأ نحفظها مع بعض؟', { islandLink: '/islands/quran', extraLessonIds: ['lesson-fatiha', 'lesson-ikhlas'] }),
  F(9, 'الأحاديث: كلام الرسول ﷺ', '🌿', 'lesson-hadith', 'إيه حاجة علّمها لنا النبي ﷺ وعملناها؟'),
  F(10, 'أنا مسلم… بعمل إيه؟', '🕋', 'lesson-islam-pillars', 'أنهي ركن بنعمله كل يوم؟', { extraLessonIds: ['lesson-wudu', 'lesson-five-prayers', 'lesson-prayer-intro'], islandLink: '/islands/adhkar' }),
];

export const FEELINGS_WEEK: Week = { n: 11, phase: 'foundations', title: 'أنا بحس', icon: '💗', lessonId: 'lesson-feelings', familyQuestion: 'كل واحد يقول: حسيت بإيه الأسبوع ده؟ وعملت إيه؟' };

/** Value order: one place at a time so values stay close to the child's daily life. */
export const VALUE_ORDER: string[] = [
  // البيت
  'برّ الوالدين', 'الصدق', 'الكلمة الطيبة', 'إفشاء السلام', 'آداب الطعام', 'شكر الوالدين', 'الرفق', 'الحياء',
  'آداب النوم', 'البدء باليمين', 'ترك الإسراف',
  // المسجد
  'آداب المسجد', 'خفض الصوت', 'حفظ اللسان', 'ترك الغضب', 'التفسّح في المجلس', 'ترك الغيبة',
  // المدرسة
  'الأمانة', 'الوجه الطلق', 'الوفاء بالوعد', 'ترك السخرية', 'ترك الحسد', 'لا نتهامس دون صاحبنا',
  // الأقارب والجيران
  'صلة الرحم', 'توقير الكبير', 'الرحمة بالصغار', 'إكرام الضيف', 'إكرام الجار',
  // الناس والسوق
  'الاستئذان', 'إماطة الأذى', 'الصبر', 'حسن الخلق', 'الرحمة بالحيوان',
  // الأصحاب والملعب
  'التعاون', 'مساعدة الآخرين', 'العفو', 'التواضع', 'حبّ الخير للناس', 'الإصلاح بين الأصحاب',
];

export const VALUE_WEEKS: Week[] = VALUE_ORDER.map((title, i) => {
  const s = AKHLAQ[title];
  const place = placeOfValue(title);
  return {
    n: 12 + i, phase: 'values', title, icon: s.icon, place: place?.name, lessonId: akhlaqId(title), islandLink: '/islands/akhlaq',
    agreement: s.commitment.replace('، إن شاء الله.', '').replace(/^سأ/, 'أ'), valueKey: title,
    familyQuestion: `إمتى احتجنا «${title}» الأسبوع ده؟ وكل واحد يحكي موقف.`,
  };
});

export const WEEKS: Week[] = [...FOUNDATIONS, FEELINGS_WEEK, ...VALUE_WEEKS];
export const TOTAL_WEEKS = WEEKS.length; // 50
export const weekByN = (n: number) => WEEKS.find((w) => w.n === n);
