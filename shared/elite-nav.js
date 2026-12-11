/* Elite Moms — one bottom bar that links the five sections (see DESIGN.md).
   Injected into every section file by tools/inject_nav.py. It only adds UI:
   it never reads or writes any section's data. */
(function () {
  if (window.__eliteNav) return; window.__eliteNav = true;
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var CFG = {
    'app.html':          { key: 'kid',   nav: '.tabbar' },
    'money.html':        { key: 'money', nav: null, pad: true, hideIf: '.action-bar, [role="dialog"], .sheet-bg, .modal' },
    'relationship.html': { key: 'rel',   nav: '.bottom-nav' },
    'home.html':         { key: 'home',  nav: '.dock', cal: '#/calendar', anchor: 'a[href="#/settings"]' },
    'me.html':           { key: 'me',    nav: 'nav.nav', cal: '#/me/calendar', anchor: 'button[aria-label="الإعدادات"]' }
  };
  var cfg = CFG[file]; if (!cfg) return;
  var I = {
    kid: '<path d="M9 12h.01"/><path d="M15 12h.01"/><path d="M10 16c.5.3 1.2.5 2 .5s1.5-.2 2-.5"/><path d="M19 6.3a9 9 0 0 1 1.8 3.9 2 2 0 0 1 0 3.6 9 9 0 0 1-17.6 0 2 2 0 0 1 0-3.6A9 9 0 0 1 12 3c2 0 3.5 1.1 3.5 2.5s-.9 2.5-2 2.5c-.8 0-1.5-.4-1.5-1"/>',
    money: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    rel: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
    home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    me: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>',
    cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'
  };
  var TABS = [
    ['kid', 'طفلي', 'app.html'], ['money', 'فلوسي', 'money.html'], ['rel', 'علاقتي', 'relationship.html'],
    ['home', 'بيتي', 'home.html'], ['me', 'أنا', 'me.html']
  ];
  function svg(k, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[k] + '</svg>'; }

  document.documentElement.classList.add('em-shared-nav');
  if (cfg.pad) document.documentElement.classList.add('em-pad');
  var bar = document.createElement('nav');
  bar.className = 'em-bar'; bar.setAttribute('aria-label', 'أقسام Elite Moms');
  bar.innerHTML = '<div class="em-bar-in">' + TABS.map(function (t) {
    var on = t[0] === cfg.key;
    return '<a href="' + (on ? '#/' : t[2]) + '" class="em-tab' + (on ? ' on' : '') + '"' + (on ? ' aria-current="page"' : '') + '><span class="em-ic">' + svg(t[0], 21) + '</span><span class="em-lb">' + t[1] + '</span></a>';
  }).join('') + '</div>';
  var cal = null;
  if (cfg.cal) {
    cal = document.createElement('a');
    cal.className = 'em-cal'; cal.href = cfg.cal; cal.setAttribute('aria-label', 'التقويم');
    cal.innerHTML = svg('cal', 21);
  }
  function visible(el) { if (!el) return false; var cs = getComputedStyle(el); return cs.display !== 'none' && el.getClientRects().length > 0; }
  var queued = false;
  function sync() {
    queued = false;
    if (!bar.isConnected) document.body.appendChild(bar);
    var show;
    if (cfg.nav) show = visible(document.querySelector(cfg.nav));
    else show = !document.querySelector(cfg.hideIf);
    bar.classList.toggle('hide', !show);
    if (cal) {
      if (!cal.isConnected) document.body.appendChild(cal);
      var a = document.querySelector(cfg.anchor);
      if (show && a && visible(a)) {
        var r = a.getBoundingClientRect();
        cal.style.top = (r.top + window.scrollY) + 'px';
        cal.style.width = cal.style.height = r.height + 'px';
        cal.style.left = (r.right + window.scrollX + 10) + 'px';
        cal.classList.remove('hide');
      } else cal.classList.add('hide');
    }
  }
  function q() { if (!queued) { queued = true; requestAnimationFrame(sync); } }
  function start() {
    sync();
    new MutationObserver(q).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style'] });
    addEventListener('hashchange', q); addEventListener('resize', q);
  }
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);
})();
