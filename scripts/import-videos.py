"""Videos Excel → src/content/videos.json. Usage: python3 -I scripts/import-videos.py <file.xlsx>
One sheet per category; columns: المرحلة العمرية | القناة | الترتيب | عنوان الفيديو | المهارة / الوصف | رابط الفيديو"""
import json, re, sys
import openpyxl
ICONS = {'اللغة العربية': 'أ', 'اللغة الإنجليزية': 'A', 'الرياضيات والماث': '🔢', 'الكرتون الإسلامي': '🌙', 'قصص الأنبياء': '📜',
         'السيرة النبوية': '🌴', 'الكرتون المصري': '📺', 'فيديوهات رياضية (Immersive)': '🤸', 'قصص الحيوان في القرآن': '🐘'}
SLUG = {'اللغة العربية': 'arabic', 'اللغة الإنجليزية': 'english', 'الرياضيات والماث': 'math', 'الكرتون الإسلامي': 'islamic-cartoon', 'قصص الأنبياء': 'prophets',
        'السيرة النبوية': 'seerah', 'الكرتون المصري': 'egyptian-cartoon', 'فيديوهات رياضية (Immersive)': 'movement', 'قصص الحيوان في القرآن': 'quran-animals'}
NAME = {'الرياضيات والماث': 'الرياضيات', 'فيديوهات رياضية (Immersive)': 'رياضة وحركة'}
wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
cats, videos = [], []
for ws in wb.worksheets:
    cid = SLUG.get(ws.title, re.sub(r'\W+', '-', ws.title))
    cats.append({'id': cid, 'name': NAME.get(ws.title, ws.title), 'icon': ICONS.get(ws.title, '🎬')})
    for r in ws.iter_rows(min_row=2, values_only=True):
        age, channel, order, title, skill, url = (list(r) + [None] * 6)[:6]
        m = re.search(r'(?:v=|youtu\.be/|shorts/|embed/)([\w-]{11})', str(url or ''))
        if not m or not title: continue  # skips the «إجمالي الفيديوهات» row
        nums = [int(x) for x in re.findall(r'\d+', str(age or ''))]
        tag = 'بنات' if 'بنات' in str(age) else 'ولاد' if 'ولاد' in str(age) else None
        videos.append({'id': m.group(1), 'category': cid, 'channel': str(channel or '').strip(), 'order': int(order or 0), 'title': str(title).strip(),
                       'lesson': str(skill or '').strip(), 'ageText': str(age).split(' - ')[0].strip(), 'ageMin': nums[0] if len(nums) >= 2 else None,
                       'ageMax': nums[1] if len(nums) >= 2 else None, **({'tag': tag} if tag else {}), 'vertical': '/shorts/' in str(url)})
json.dump({'categories': cats, 'videos': videos}, open('src/content/videos.json', 'w'), ensure_ascii=False, indent=0)
print(len(cats), 'categories,', len(videos), 'videos')
