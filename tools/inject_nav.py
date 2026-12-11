"""Insert the shared section bar (shared/elite-nav.css + .js) into the five section files.
Idempotent: replaces an earlier injected block. Run after every rebuild of app.html.
Usage: python3 tools/inject_nav.py"""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
css = (root / 'shared/elite-nav.css').read_text()
js = (root / 'shared/elite-nav.js').read_text()
block = f'<!--elite-nav-->\n<style id="elite-nav-css">\n{css}</style>\n<script id="elite-nav-js">\n{js}</script>\n<!--/elite-nav-->'
for name in ['app.html', 'money.html', 'relationship.html', 'home.html', 'me.html']:
    p = root / name
    s = p.read_text(encoding='utf-8')
    s = re.sub(r'<!--elite-nav-->.*?<!--/elite-nav-->\n?', '', s, flags=re.S)
    i = s.rfind('</body>')
    s = (s[:i] + block + '\n' + s[i:]) if i != -1 else (s + '\n' + block + '\n')
    p.write_text(s, encoding='utf-8')
    print('injected', name)
