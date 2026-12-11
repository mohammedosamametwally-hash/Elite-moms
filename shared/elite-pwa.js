/* Elite Moms — install + offline for each section file and the combined app (see sw.js). Injected by tools/inject_nav.py.
   It never reads or writes any section's data. */
(function () {
  if (window.__elitePwa || !('serviceWorker' in navigator) || !/^https?:$/.test(location.protocol)) return;
  window.__elitePwa = true;
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var SECTION = { 'app.html': 'app', 'home.html': 'home', 'me.html': 'me', 'money.html': 'money', 'relationship.html': 'relationship', 'elite-moms.html': 'world' }[file];
  addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(function () {
      return navigator.serviceWorker.ready;
    }).then(function (reg) {
      if (!SECTION || !reg.active) return;
      var warm = function () { reg.active.postMessage({ type: 'em-warm', section: SECTION }); };
      if ('requestIdleCallback' in window) requestIdleCallback(warm, { timeout: 8000 }); else setTimeout(warm, 4000);
    }).catch(function () {});
  });
})();
