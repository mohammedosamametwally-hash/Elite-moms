"""Insert the shared pieces into the five section files. Idempotent: replaces earlier injected blocks.
- In <head>: the section's own manifest (install name and icon) and the iPhone install tags.
- Before </body>: the shared section bar (shared/elite-nav.css + .js) and install/offline (shared/elite-pwa.js).
Run after every rebuild of a section file, after tools/externalize_media.py.
Usage: python3 tools/inject_nav.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
css = (root / 'shared/elite-nav.css').read_text()
js = (root / 'shared/elite-nav.js').read_text()
pwa = (root / 'shared/elite-pwa.js').read_text()
body_block = (f'<!--elite-nav-->\n<style id="elite-nav-css">\n{css}</style>\n<script id="elite-nav-js">\n{js}</script>\n'
              f'<script id="elite-pwa-js">\n{pwa}</script>\n<!--/elite-nav-->')
SECTIONS = {  # file: (manifest key, title on the iPhone home screen)
    'app.html': ('kid', 'أنا وطفلي'), 'money.html': ('money', 'فلوسي'), 'relationship.html': ('rel', 'علاقتي'),
    'home.html': ('home', 'بيتي'), 'me.html': ('me', 'أنا'),
}
for name, (key, title) in SECTIONS.items():
    p = root / name
    s = p.read_text(encoding='utf-8')
    s = re.sub(r'<!--elite-nav-->.*?<!--/elite-nav-->\n?', '', s, flags=re.S)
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
