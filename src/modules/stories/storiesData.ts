/**
 * Bedtime stories: «كل حكاية قيمة… وكل قيمة حكاية».
 * Each story is tagged with program values (Akhlaq titles) so the program can
 * schedule the right story in the right week. The owner's 60 stories replace
 * the clearly-labelled mock ones via content/imported/stories.json.
 */
import type { DataOrigin, Media } from '../../content/types';
import imported from '../../content/imported/stories.json';

export interface StoryPage { pageNumber: number; text?: string; image: Media }
export interface Story {
  id: string; title: string; summary: string; valueKeys: string[]; ageMin?: number; ageMax?: number; minutes?: number;
  cover: Media; totalPages: number; pages: StoryPage[]; lesson?: string; evidence?: string;
  questions: { what?: string; feel?: string; you?: string }; motherLink?: string; audioPath?: string; origin: DataOrigin;
}

const g = (a: string, b: string) => `linear-gradient(135deg, ${a}, ${b})`;
function mock(id: string, title: string, valueKeys: string[], emoji: string, bg: string, ageMin: number, ageMax: number, minutes: number, texts: string[], lesson: string, q: Story['questions']): Story {
  return { id, title, valueKeys, ageMin, ageMax, minutes, lesson, questions: q, summary: texts[0], cover: { art: { emoji, bg } }, totalPages: texts.length, pages: texts.map((text, i) => ({ pageNumber: i + 1, text, image: { art: { emoji, bg } } })), origin: 'mock' };
}

const SEED: Story[] = [
  {
    id: 'story-hoor-joud', title: 'حور وجود والاستعفاف', valueKeys: ['الحياء'], origin: 'sample',
    summary: 'حور وجود في الطريق إلى المدرسة، وكيف نختار ما يرضي الله ولا نطمع فيما عند الآخرين.',
    cover: { art: { emoji: '👭', bg: g('#ffd6e8', '#e3d4ff') } }, totalPages: 10,
    pages: Array.from({ length: 10 }, (_, i) => ({ pageNumber: i + 1, image: { art: { emoji: i === 2 ? '👗' : '🌸', bg: g('#fde2ef', '#efe5ff') } },
      text: i === 2 ? 'في أحد الأيام، كانت حور وجود في طريقهما إلى المدرسة، فمَرّتا بجانب محلّ ملابس جميل. توقفت وجود بإعجاب وقالت: «ما أجملَ هذا الفستان! أريد فستانًا مثله».\n\nابتسمت حور وقالت: «إنه جميل فعلاً، لكن دعينا نفكّر: هل هو محتشم ومناسب لنا؟ فأنا أحب أن أختار ملابسي بما يرضي الله، ويجعلني مريحة وواثقة في نفسي».' : undefined })),
    lesson: 'أختار ملابسي بما يرضي الله، وأحافظ على حيائي دائمًا.', questions: {},
  },
  mock('mock-honesty', 'شجاعة الصدق', ['الصدق'], '🧒', g('#cfe8ff', '#fff1c9'), 4, 7, 6, ['كسر سامي كوب ماما المفضل وهو يلعب بالكرة داخل البيت.', 'خاف سامي كثيرًا، وفكّر أن يقول إن القطة هي التي كسرته.', 'لكنه ذهب إلى ماما وقال الحقيقة، فاحتضنته وقالت: «أنا فخورة بصدقك».'], 'الصدق يحتاج شجاعة، والناس يحبون الصادق ويثقون به.', { what: 'إيه اللي اتكسر؟', feel: 'سامي كان حاسس بإيه قبل ما يقول الحقيقة؟', you: 'لو كنت مكانه هتعمل إيه؟' }),
  mock('mock-trust', 'القطعة الضائعة', ['الأمانة'], '👛', g('#d8f3e6', '#fff0c2'), 3, 6, 5, ['وجدت ليلى محفظة صغيرة على مقعد الحديقة.', 'سألت ماما: «لمين دي؟» فدوّرا على صاحبها.', 'فرحت الجارة جدًا لما رجّعت لها ليلى محفظتها.'], 'نرجّع الحاجات لأصحابها لأنها أمانة.', { what: 'ليلى لقت إيه؟', feel: 'الجارة حسّت بإيه؟', you: 'لو لقيت حاجة مش بتاعتك هتعمل إيه؟' }),
  mock('mock-cat', 'القطة الجائعة', ['الرحمة بالحيوان'], '🐱', g('#ffe3d6', '#f1e4ff'), 3, 7, 5, ['سمع يوسف صوت مواء ضعيف قدام البيت.', 'كانت قطة صغيرة جعانة، فجاب لها مية وأكل مع بابا.', 'بقت القطة تستناه كل يوم وهي مبسوطة.'], 'الرحمة بالحيوان من الأخلاق الجميلة.', { what: 'يوسف ساعد القطة إزاي؟', feel: 'القطة كانت حاسة بإيه؟', you: 'إزاي نرحم الحيوانات حوالينا؟' }),
  mock('mock-umbrella', 'مساعدة صديق', ['مساعدة الآخرين', 'التعاون'], '☂️', g('#d6e9ff', '#e6dcff'), 4, 8, 5, ['المطر نزل فجأة بعد المدرسة.', 'صاحب عمر ما كانش معاه شمسية، فقرّب منه عمر وشاركه شمسيته.', 'وصلوا البيت وهما بيضحكوا.'], 'المساعدة بتفرّح اللي بيساعد واللي بيتساعد.', { what: 'عمر عمل إيه؟', feel: 'صاحبه حس بإيه؟', you: 'مين ممكن تساعده بكرة؟' }),
  mock('mock-seed', 'البذرة الصغيرة', ['الصبر'], '🌱', g('#dcf5dc', '#fff4cc'), 3, 6, 5, ['زرعت سلمى بذرة في أصيص صغير.', 'كانت بتسقيها كل يوم وما بتشوفش حاجة!', 'وبعد أيام طلعت ورقة خضرا صغيرة، فنطّت سلمى من الفرحة.'], 'الصبر بيوصّلنا للي بنحبه.', { what: 'سلمى زرعت إيه؟', feel: 'كانت حاسة بإيه وهي مستنية؟', you: 'إمتى إنت صبرت على حاجة؟' }),
  mock('mock-word', 'كلمة لطيفة', ['الكلمة الطيبة', 'الاستئذان'], '💬', g('#e3ecff', '#ffe4f0'), 3, 7, 4, ['آدم كان عايز ياخد لعبة أخته بسرعة.', 'افتكر يستأذن، فقال: «من فضلك، ممكن ألعب بيها؟»', 'ابتسمت أخته وادّته اللعبة ولعبوا مع بعض.'], 'الكلمة الحلوة بتفتح القلوب.', { what: 'آدم قال إيه؟', feel: 'أخته حسّت بإيه؟', you: 'إيه الكلمات الحلوة اللي بتقولها؟' }),
  mock('mock-gift', 'هدية المفاجأة', ['حبّ الخير للناس', 'صلة الرحم'], '🎁', g('#ffe0f0', '#fff2cc'), 4, 8, 6, ['جمعت مريم مصروفها أيام كتير.', 'اشترت هدية صغيرة لجدتها العيانة.', 'قالت الجدة: «أحلى هدية عشان من قلبك».'], 'العطاء بيفرّح اللي بيدّي واللي بياخد.', { what: 'مريم اشترت إيه؟', feel: 'الجدة حسّت بإيه؟', you: 'لمين تحب تدّي هدية؟' }),
];

const importedStories = (imported as unknown as { stories?: Story[] }).stories ?? [];
export const STORIES: Story[] = importedStories.length ? [...importedStories, ...SEED.filter((s) => s.origin === 'sample' && !importedStories.some((i) => i.id === s.id))] : SEED;
export const storyById = (id: string) => STORIES.find((s) => s.id === id);
export const storiesForValue = (v: string) => STORIES.filter((s) => s.valueKeys.includes(v) && s.pages.some((p) => p.text));
