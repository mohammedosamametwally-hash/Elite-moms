"""Insert the shared pieces into the five section files and the combined app. Idempotent: replaces earlier injected blocks.
- In <head>: the file's own manifest (install name and icon) and the iPhone install tags.
- Before </body>: install/offline (shared/elite-pwa.js).
Each section keeps its own bottom bar: a section sold alone is its own app. The five sections meet only
inside the combined app (elite-moms.html, «عالمي»), never on one shared bar.
Run after every rebuild of a section file (or tools/build_world.py), after tools/externalize_media.py.
Usage: python3 tools/inject_nav.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
pwa = (root / 'shared/elite-pwa.js').read_text()
body_block = f'<!--elite-pwa-->\n<script id="elite-pwa-js">\n{pwa}</script>\n<!--/elite-pwa-->'
SECTIONS = {  # file: (manifest key, title on the iPhone home screen)
    'app.html': ('kid', 'أنا وطفلي'), 'money.html': ('money', 'فلوسي'), 'relationship.html': ('rel', 'علاقتي'),
    'home.html': ('home', 'بيتي'), 'me.html': ('me', 'أنا'), 'elite-moms.html': ('world', 'Elite Moms'),
}
for name, (key, title) in SECTIONS.items():
    p = root / name
    s = p.read_text(encoding='utf-8')
    s = re.sub(r'<!--elite-nav-->.*?<!--/elite-nav-->\n?', '', s, flags=re.S)  # the old shared bar, removed
    s = re.sub(r'<!--elite-pwa-->.*?<!--/elite-pwa-->\n?', '', s, flags=re.S)
    s = re.sub(r'<!--elite-head-->.*?<!--/elite-head-->\n?', '', s, flags=re.S)
    # one manifest per section: drop the section's own manifest link (several sections pointed at one shared file)
    s = re.sub(r'<link rel="manifest"[^>]*>\n?', '', s, count=1)
    head_block = (f'<!--elite-head-->\n<link rel="manifest" href="./manifest-{key}.webmanifest" />\n'
                  f'<link rel="apple-touch-icon" href="./icons/apple-touch-icon.png" />\n'
                  f'<meta name="apple-mobile-web-app-capable" content="yes" />\n'
                  f'<meta name="mobile-web-app-capable" content="yes" />\n'
                  f'<meta name="apple-mobile-web-app-title" content="{title}" />\n<!--/elite-head-->\n')
    h = s.find('</head>')
    s = s[:h] + head_block + s[h:]
    i = s.rfind('</body>')
    s = (s[:i] + body_block + '\n' + s[i:]) if i != -1 else (s + '\n' + body_block + '\n')
    p.write_text(s, encoding='utf-8')
    print('injected', name)
