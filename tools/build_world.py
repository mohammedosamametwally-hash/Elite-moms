"""Build elite-moms.html (the combined app) from Osama's file originals/elite-moms-combined.html.

What changes, and only this:
- the bottom bar has 4 places: التقويم (يوم/أسبوع/شهر/سنة), the + = «مساعدتك الذكية», «عالمي», البروفايل;
- «عالمي» opens the five real section files (app/home/me/money/relationship.html) inside the app;
- the calendar gathers the day from all five sections, reading their saved data read-only (shared/world.js).
Then run tools/externalize_media.py and tools/inject_nav.py as for the sections.
Usage: python3 tools/build_world.py"""
import pathlib
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'originals/elite-moms-combined.html').read_text(encoding='utf-8')
js = (root / 'shared/world.js').read_text(encoding='utf-8')
css = (root / 'shared/world.css').read_text(encoding='utf-8')

def sub(old, new):
    global s
    assert s.count(old) == 1, ('expected once', old[:60], s.count(old))
    s = s.replace(old, new)

sub("""const TABS = [
  ['#/today', ICO.sun, 'يومي', /^#\\/today/],
  ['#/cal', ICO.cal, 'التقويم', /^#\\/cal/],
  ['add', ICO.plus, 'إضافة', null],
  ['#/hub', ICO.grid, 'عالمي', /^#\\/(hub|me|house|kids|love|money|assistant)/],
  ['#/settings', ICO.user, 'حسابي', /^#\\/settings/]
];""", """const TABS = [
  ['#/cal', ICO.cal, 'التقويم', /^#\\/(cal|today)/],
  ['add', ICO.plus, 'مساعدتك', null],
  ['#/hub', ICO.grid, 'عالمي', /^#\\/(hub|world|me|house|kids|love|money)/],
  ['#/settings', ICO.user, 'البروفايل', /^#\\/settings/]
];""")
sub("""EM.nav = h => {
  const nav = $('#nav'); nav.hidden = false;""", """EM.nav = h => {
  const nav = $('#nav');
  if (/^#\\/world\\//.test(h)) { nav.hidden = true; return; }
  WFrame.hide(); nav.hidden = false;""")
sub("""? `<button class="fab" data-a="quickAdd" aria-label="إضافة">${ico}</button>`""",
    """? `<button class="fab${/^#\\/assistant/.test(h) ? ' on' : ''}" data-a="go" data-h="#/assistant" aria-label="مساعدتك الذكية">${ico}<small>مساعدتك الذكية</small></button>`""")
sub("<h1>مساعدتي ✨", "<h1>مساعدتك الذكية ✨")
sub("const h = location.hash || '#/today';", "const h = location.hash || '#/cal';")
# الشكل
i = s.find('</head>')
s = s[:i] + '<style id="world-css">\n' + css + '</style>\n' + s[i:]
# سكريبت عالمي قبل سكريبت التشغيل
boot = s.find('التشغيل + شريط التنقل')
st = s.rfind('<script>', 0, boot)
s = s[:st] + '<script id="world-js">\n' + js + '</script>\n' + s[st:]
(root / 'elite-moms.html').write_text(s, encoding='utf-8')
print('built elite-moms.html', len(s.encode()), 'bytes')
