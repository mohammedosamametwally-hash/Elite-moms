/* ══════════════════════════════════════════════════════
   Elite Moms — النسخة المجمّعة
   • «عالمي» بيفتح الأقسام الخمسة الحقيقية (نفس ملفات الأقسام اللي بتتباع لوحدها).
   • التقويم بيجمّع يوم كل الأقسام: بيقرا بيانات كل قسم من الجهاز قراءة بس، ومبيكتبش فيها أبداً.
   • التقويم: يوم / أسبوع / شهر / سنة + إحصائيات بسيطة.
   بيتحط في elite-moms.html قبل سكريبت التشغيل (tools/build_world.py).
   ══════════════════════════════════════════════════════ */
'use strict';

const WORLD = [
  { k: 'kid',   f: 'app.html',          t: 'أنا وطفلي',  i: '🧸', c: '#5B8DB8', d: 'برنامج طفلك، القصص، المواعيد' },
  { k: 'home',  f: 'home.html',         t: 'بيتي',       i: '🏠', c: '#5F9E8F', d: 'الأكل، المشتريات، التنظيف، الصيانة' },
  { k: 'me',    f: 'me.html',           t: 'أنا',        i: '🌸', c: '#C77D94', d: 'عبادتي، أهدافي، عاداتي' },
  { k: 'rel',   f: 'relationship.html', t: 'علاقتي',     i: '💗', c: '#B76E6B', d: 'وقتنا، مناسباتنا، لفتات' },
  { k: 'money', f: 'money.html',        t: 'فلوس بيتنا', i: '💰', c: '#C9A227', d: 'الميزانية والمصروفات' }
];
const WSEC = Object.fromEntries(WORLD.map(w => [w.k, w]));
WORLD.forEach(w => { DOM['s_' + w.k] = { t: w.t, i: w.i, c: w.c }; });

/* الأقسام اللي معاها: لحد ما يتربط نظام التفعيل بتاع عمر، النسخة المجمّعة بتفتح الخمسة */
const owned = k => true;

/* ---------- قراءة أقسامك (قراءة بس) ---------- */
const Feed = (() => {
  const J = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
  const keysWith = p => { const o = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k && k.startsWith(p)) o.push(k); } return o; };
  const dow = ds => parse(ds).getDay();
  const between = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
  let snap = null, at = 0;

  function load() {
    if (snap && Date.now() - at < 2000) return snap;
    const money = [J('elite-moms.money.v1'), ...keysWith('elite-moms.money.user.').map(J)].filter(Boolean);
    const home = keysWith('emh:v1:').filter(k => !k.includes(':queue:')).map(J).filter(Boolean);
    const rel = J('elite-moms.relationship.v1');
    snap = {
      me: J('elitemoms.me.v1'),
      kidEvents: (J('em:calendar_events') || []).filter(e => e && !e.deleted),
      kidSched: (J('em:child_schedules') || []).filter(e => e && !e.deleted),
      rel,
      money, home
    };
    at = Date.now();
    return snap;
  }

  /* أنا — نفس قواعد تكرار المواعيد اللي في ملف «أنا» */
  const SLOT = { morning: '09:00', afternoon: '14:00', evening: '20:00', any: '' };
  function meOccurs(e, ds) {
    if (!e || e.deleted) return false;
    if (e.mode === 'once' || (!e.mode && e.date)) return e.date === ds;
    if (ds < (e.startDate || '0000')) return false;
    if (e.mode === 'daily') return true;
    if (e.mode === 'interval') return e.interval > 0 && between(e.startDate, ds) % e.interval === 0;
    if (e.mode === 'monthly') {
      const d = parse(ds), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      const md = e.mdays && e.mdays.length ? e.mdays : [parse(e.startDate).getDate()];
      return md.some(m => Math.min(m, last) === d.getDate());
    }
    return (e.days || []).indexOf(dow(ds)) >= 0;
  }
  function meScheduled(a, ds) {
    if (a.archived) return false;
    const s = a.schedule || { type: 'daily' };
    if (s.type === 'none') return false;
    if (s.type === 'daily') return true;
    if (s.type === 'days') return (s.days || []).indexOf(dow(ds)) >= 0;
    if (s.type === 'monthly') { const d = parse(ds), last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); return Math.min((s.days || [1])[0] || 1, last) === d.getDate(); }
    return false;
  }
  function me(ds, st) {
    const s = st.me; if (!s) return [];
    const out = [], ev = s.events || {}, dn = s.eventDone || {};
    for (const id in ev) {
      const e = ev[id]; if (!meOccurs(e, ds)) continue;
      const r = dn[id + '|' + ds];
      if (r && ((r.movedTo && r.movedTo !== ds) || r.skipped)) continue;
      out.push({ time: e.time || SLOT[e.slot] || '', t: e.title || 'موعد', done: !!(r && r.done) });
    }
    for (const k in dn) {
      const r = dn[k]; if (!r || r.movedTo !== ds) continue;
      const p = k.lastIndexOf('|'), e = ev[k.slice(0, p)], orig = k.slice(p + 1);
      if (!e || e.deleted || orig === ds || !meOccurs(e, orig)) continue;
      out.push({ time: (r.movedSlot && SLOT[r.movedSlot]) || e.time || '', t: e.title || 'موعد', done: !!r.done, note: 'اتنقل لليوم ده' });
    }
    const acts = (s.activities || []).filter(a => meScheduled(a, ds));
    if (acts.length) {
      const done = acts.filter(a => { const c = (s.completions || {})[a.id + '|' + ds]; return c && c.done; }).length;
      out.push({ time: '', t: 'عاداتي وأنشطتي', note: `${AR(done)} من ${AR(acts.length)}`, done: done === acts.length, sum: true });
    }
    return out;
  }

  /* أنا وطفلي — تقويم القسم + مواعيد الأطفال */
  function kid(ds, st) {
    const out = st.kidEvents.filter(e => e.date === ds && e.status !== 'skipped')
      .map(e => ({ time: e.time || '', t: e.title, note: e.groupTitle || '', done: e.status === 'done' }));
    st.kidSched.forEach(it => {
      const on = it.repeat === 'once' ? it.date === ds
        : (it.days || []).includes(dow(ds)) && (!it.from || ds >= it.from) && (!it.until || ds <= it.until);
      if (on) out.push({ time: it.time || '', t: it.title, note: it.location || '' });
    });
    return out;
  }

  /* علاقتي — الخطط المتأكدة والمناسبات (السنوية بتتكرر كل سنة) */
  function rel(ds, st) {
    const r = st.rel; if (!r) return [];
    const out = [];
    (r.plans || []).forEach(p => {
      if (p && p.status === 'confirmed' && p.confirmedStart) {
        const d = new Date(p.confirmedStart);
        if (iso(d) === ds) out.push({ time: String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'), t: p.title });
      }
    });
    (r.specialDates || []).forEach(x => {
      const od = x && (x.originalDate || x.date); if (!od) return;
      if (od === ds || (x.annual && od.slice(5) === ds.slice(5) && od <= ds)) out.push({ time: '', t: '🎉 ' + x.title });
    });
    (r.savedIdeas || []).forEach(x => { if (x && x.scheduledFor && String(x.scheduledFor).slice(0, 10) === ds) out.push({ time: '', t: 'مفاجأة متخططة' }); });
    return out;
  }

  /* فلوس بيتنا — مصروفات اليوم في سطر واحد */
  function money(ds, st) {
    let n = 0, sum = 0;
    st.money.forEach(m => Object.values(m.expenses || {}).forEach(e => { if (e && !e.deleted_at && e.expense_date === ds) { n++; sum += +e.amount || 0; } }));
    return n ? [{ time: '', t: `صرفتي ${AR(Math.round(sum))} ج.م`, note: `${AR(n)} مصروف`, done: true, sum: true }] : [];
  }

  /* بيتي — الصيانة اللي ميعادها النهارده (خطة الأكل والتنظيف بتبان لما «بيتي» ينشر يومه — شوفي DESIGN.md) */
  function home(ds, st) {
    const out = [];
    st.home.forEach(h => Object.values(h.maintenance_records || {}).forEach(m => {
      if (m && m.status === 'planned' && m.dueDate === ds) out.push({ time: '', t: '🔧 ' + (m.title || 'صيانة'), note: m.asset || '' });
    }));
    return out;
  }

  const ADAPT = { kid, home, me, rel, money };
  function day(ds) {
    const st = load(), res = [];
    WORLD.forEach(w => {
      if (!owned(w.k)) return;
      let items = [];
      try { items = ADAPT[w.k](ds, st); } catch (e) { items = []; }
      items.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
      if (items.length) res.push({ sec: w, items });
    });
    return res;
  }
  const marks = ds => day(ds).filter(g => g.items.some(i => !i.sum)).map(g => 's_' + g.sec.k);
  return { day, marks, refresh: () => { snap = null; } };
})();

/* ---------- في النسخة المجمّعة: اليوم = مواعيدك ومناسباتك + أيام الأقسام الحقيقية ---------- */
(() => {
  const ownDay = Plan.day.bind(Plan);
  Plan.day = ds => ownDay(ds).filter(i => /^(ev|oc):/.test(i.key));
  Plan.marks = ds => {
    const set = new Set();
    S.events.forEach(ev => { if (eventOn(ev, ds)) set.add(ev.dom || 'event'); });
    occasions().forEach(o => { if (daysTo(o, ds) === 0) set.add(o.dom || 'event'); });
    Feed.marks(ds).forEach(k => set.add(k));
    return [...set];
  };
})();

const arTime = t => String(t).slice(0, 5).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);
function feedHTML(ds) {
  const g = Feed.day(ds);
  if (!g.length) return '';
  return g.map(({ sec, items }) => `<div class="card wsec" style="--sc:${sec.c}">
    <button class="wsec-h" data-a="go" data-h="#/world/${sec.k}"><span class="wsec-i">${sec.i}</span><b>${esc(sec.t)}</b><span class="wsec-go">افتحي ‹</span></button>
    ${items.map(i => `<div class="wrow ${i.done ? 'done' : ''}"><span class="wt">${i.time ? esc(arTime(i.time)) : ''}</span><span class="wb"><b>${esc(i.t)}</b>${i.note ? `<small>${esc(i.note)}</small>` : ''}</span>${i.done ? '<span class="wok">✓</span>' : ''}</div>`).join('')}
  </div>`).join('');
}

/* إحصائيات فترة: لكل قسم كام حاجة اتعملت من كام */
function periodStats(from, to) {
  const acc = {}; let own = { d: 0, t: 0 };
  for (let ds = from; ds <= to; ds = addD(ds, 1)) {
    const p = Plan.progress(ds); own.d += p.done; own.t += p.total;
    Feed.day(ds).forEach(({ sec, items }) => {
      const a = acc[sec.k] || (acc[sec.k] = { d: 0, t: 0 });
      items.forEach(i => { if (i.sum) return; a.t++; if (i.done) a.d++; });
    });
  }
  const chips = [];
  if (own.t) chips.push(['📌', 'مواعيدي', own]);
  WORLD.forEach(w => { if (acc[w.k] && acc[w.k].t) chips.push([w.i, w.t, acc[w.k]]); });
  if (!chips.length) return '';
  return `<div class="wstats">${chips.map(([i, t, v]) => `<div class="wst"><span>${i}</span><b>${AR(v.d)}<small>/${AR(v.t)}</small></b><em>${esc(t)}</em></div>`).join('')}</div>`;
}

function yearGrid(y) {
  const td = today();
  let h = '';
  for (let m = 0; m < 12; m++) {
    const first = iso(new Date(y, m, 1)), days = new Date(y, m + 1, 0).getDate();
    let busy = 0;
    for (let i = 1; i <= days; i++) if (Plan.marks(iso(new Date(y, m, i))).length) busy++;
    h += `<button class="ymo ${td.slice(0, 7) === first.slice(0, 7) ? 'now' : ''}" data-a="calYearMonth" data-d="${first}"><b>${MN[m]}</b><small>${busy ? AR(busy) + ' يوم فيه حاجات' : '—'}</small><i style="width:${Math.round(busy / days * 100)}%"></i></button>`;
  }
  return `<div class="ygrid">${h}</div>`;
}

/* التقويم المجمّع: يوم / أسبوع / شهر / سنة */
function worldCal() {
  const td = today();
  Cal.sel = Cal.sel || td; Cal.month = Cal.month || Cal.sel.slice(0, 8) + '01';
  if (!['day', 'week', 'month', 'year'].includes(Cal.view)) Cal.view = 'day';
  Feed.refresh();
  const v = Cal.view, md = parse(Cal.month), ws = weekStart(Cal.sel), items = Plan.day(Cal.sel), p = Plan.progress(Cal.sel, items);
  const sd = parse(Cal.sel);
  const title = v === 'year' ? AR(md.getFullYear()).replace(/٬/g, '')
    : v === 'month' ? `${MN[md.getMonth()]} ${AR(md.getFullYear()).replace(/٬/g, '')}`
    : v === 'week' ? `${AR(parse(ws).getDate())} – ${AR(parse(addD(ws, 6)).getDate())} ${MN[parse(addD(ws, 6)).getMonth()]}`
    : longDate(Cal.sel);
  const stats = v === 'week' ? periodStats(ws, addD(ws, 6))
    : v === 'month' ? periodStats(Cal.month, iso(new Date(md.getFullYear(), md.getMonth() + 1, 0))) : '';
  const tab = (k, t) => `<button class="${v === k ? 'on' : ''}" data-a="calView" data-v="${k}">${t}</button>`;
  const dayBlock = `
    <div class="sec-t"><span>${esc(relDay(Cal.sel))}${Cal.sel === td ? ' · ' + esc(longDate(td)) : ''}</span>${p.total ? `<span>${AR(p.done)}/${AR(p.total)}</span>` : ''}</div>
    ${items.length ? dayListHTML(Cal.sel, items) : ''}
    ${feedHTML(Cal.sel) || (items.length ? '' : `<div class="card soft wempty">مفيش حاجة متسجلة ${Cal.sel === td ? 'النهارده' : 'اليوم ده'} في أقسامك. افتحي أي قسم من «عالمي» وابدئي.</div>`)}
    <button class="btn ghost" data-a="addEvent" data-d="${Cal.sel}" style="margin-top:14px">${ICO.plus} ضيفي موعد يوم ${esc(relDay(Cal.sel))}</button>`;
  return `<div class="screen fade">
    <div class="hello"><div><div class="eyebrow">يوم كل أقسامك في مكان واحد</div><h1 class="big">التقويم</h1></div>
      <button class="nav-btn fill" data-a="addEvent" data-d="${Cal.sel}" aria-label="إضافة موعد">${ICO.plus}</button></div>
    <div class="tabs">${tab('day', 'يوم')}${tab('week', 'أسبوع')}${tab('month', 'شهر')}${tab('year', 'سنة')}</div>
    <div class="datebar"><button class="nav-btn" data-a="calNav" data-n="-1" aria-label="السابق">${ICO.back}</button>
      <button class="cal-title" data-a="calToday">${esc(title)}</button>
      <button class="nav-btn" data-a="calNav" data-n="1" aria-label="التالي">${ICO.fwd}</button></div>
    ${v === 'month' ? monthGrid(Cal.month) : v === 'week' ? weekStrip(ws) : v === 'year' ? yearGrid(md.getFullYear()) : ''}
    ${v === 'month' || v === 'week' ? `<div class="legend">${['event'].concat(WORLD.map(w => 's_' + w.k)).map(k => `<span><u style="background:${DOM[k].c}"></u>${DOM[k].t}</span>`).join('')}</div>` : ''}
    ${stats ? `<div class="sec-t"><span>${v === 'week' ? 'إحصائيات الأسبوع' : 'إحصائيات الشهر'}</span></div>${stats}` : ''}
    ${v === 'year' ? '' : dayBlock}
  </div>`;
}

/* «عالمي»: الأقسام الخمسة الحقيقية */
function worldHub() {
  const ds = today(), g = Object.fromEntries(Feed.day(ds).map(x => [x.sec.k, x.items]));
  return `<div class="screen fade">
    <div class="hello"><div><div class="eyebrow">كل أقسامك في مكان واحد</div><h1 class="big">عالمي</h1></div></div>
    ${WORLD.map(w => {
      const it = g[w.k] || [], real = it.filter(i => !i.sum), dn = real.filter(i => i.done).length;
      const line = real.length ? `${AR(dn)} من ${AR(real.length)} النهارده` : it.length ? it[0].t : 'افتحي القسم';
      return `<button class="card whub" style="--sc:${w.c}" data-a="go" data-h="#/world/${w.k}">
        <span class="whub-i">${w.i}</span><span class="whub-b"><b>${esc(w.t)}</b><small>${esc(w.d)}</small><em>${esc(line)}</em></span><span class="whub-go">‹</span></button>`;
    }).join('')}
  </div>`;
}

/* القسم نفسه جوه النسخة المجمّعة: بيفتح الرئيسية بتاعته، وبيفضل فاكر مكانك لما ترجعي */
const WFrame = (() => {
  let box = null; const frames = {};
  function ensure() {
    if (box) return box;
    box = document.createElement('div'); box.id = 'wf'; box.hidden = true;
    box.innerHTML = '<div class="wf-bar"><button class="wf-back" data-a="go" data-h="#/hub">‹ عالمي</button><b class="wf-t"></b><button class="wf-cal" data-a="go" data-h="#/cal" aria-label="التقويم المجمّع">' + ICO.cal + '</button></div><div class="wf-body"></div>';
    document.body.appendChild(box);
    return box;
  }
  function show(k) {
    const w = WSEC[k]; if (!w) return go('#/hub');
    ensure(); box.hidden = false; document.documentElement.classList.add('in-world');
    box.querySelector('.wf-t').textContent = w.i + ' ' + w.t;
    box.style.setProperty('--sc', w.c);
    Object.values(frames).forEach(f => { f.hidden = true; });
    if (!frames[k]) {
      const f = document.createElement('iframe');
      f.src = w.f; f.title = w.t; f.setAttribute('allow', 'microphone; clipboard-write');
      box.querySelector('.wf-body').appendChild(f); frames[k] = f;
    }
    frames[k].hidden = false;
  }
  function hide() { if (box) box.hidden = true; document.documentElement.classList.remove('in-world'); Feed.refresh(); }
  return { show, hide };
})();

/* المسارات: نحطها في الأول عشان تسبق مسارات الملف القديمة */
Routes.unshift(
  [/^#\/world\/(\w+)$/, k => { WFrame.show(k); return ''; }],
  [/^#\/today$/, () => { Cal.view = 'day'; Cal.sel = today(); Cal.month = Cal.sel.slice(0, 8) + '01'; return worldCal(); }],
  [/^#\/cal$/, worldCal],
  [/^#\/hub$/, worldHub]
);
A.calYearMonth = d => { Cal.view = 'month'; Cal.month = d.d; Cal.sel = d.d.slice(0, 7) === today().slice(0, 7) ? today() : d.d; render(); };
A.calNav = d => {
  const n = +d.n;
  if (Cal.view === 'year') { const m = parse(Cal.month); m.setFullYear(m.getFullYear() + n); Cal.month = iso(m); }
  else if (Cal.view === 'month') { const m = parse(Cal.month); m.setMonth(m.getMonth() + n); Cal.month = iso(m); Cal.sel = Cal.month.slice(0, 7) === today().slice(0, 7) ? today() : Cal.month; }
  else { Cal.sel = addD(Cal.sel, (Cal.view === 'week' ? 7 : 1) * n); Cal.month = Cal.sel.slice(0, 8) + '01'; }
  render();
};
A.calToday = () => { Cal.sel = today(); Cal.month = Cal.sel.slice(0, 8) + '01'; render(); };
/* لما ترجعي من قسم: حدّثي التقويم بآخر اللي اتعمل جواه */
window.addEventListener('focus', () => { Feed.refresh(); if (/^#\/(cal|today|hub)/.test(location.hash || '#/today')) render(); });
