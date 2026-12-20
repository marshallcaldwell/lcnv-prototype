// Prototype shell: state, simulated clock, router, actions, shared UI helpers, demo panel.
// Screen files register routes with route() and actions with act(). Nothing here talks to a server.

/* ---------- State ---------- */
const STORE_KEY = 'lcnv-proto-v2';
const DEFAULT_STATE = {
  persona: 'parent', when: 'sunday', campus: 'reno', look: 'christmas', large: false, simple: false,
  where: 'campus',          // Sunday or Christmas Eve: 'campus' or 'home'
  tasks: {},                // test-task progress: live, notes, highlight, checkin, recap, wbs, give, impact, approve, tick, featureOff
  checkins: {},             // kidId -> { service, room, code, campus }
  blanks: {},               // pointId -> text typed
  notes: {},                // pointId -> my notes text
  highlights: [],           // { block, start, end, color }
  joinedGroups: [], followed: [], rsvps: [],
  gifts: [], recurring: null,
  saidIt: {},               // `${kidId}:${dayIndex}` -> true
  praying: [],
  prayerRequests: [],       // { id, text, share: true (prayer wall) | false (care team only), name, time }
  staffDone: {},            // taskId -> true / false (overrides default)
  notesApproved: false,
  features: {},             // `${id}` or `${id}:${campus}` -> false when switched off
  streak: 3, streakBumped: false,
  inboxRead: false,
  kidsAttended: {},         // kidId -> room, kept after checkout for the recap
  clockOffset: 0,           // ms added to the simulated clock (e.g. "skip to live")
};
let S = load();
const bootTime = Date.now();

function load() {
  try { return Object.assign(structuredClone(DEFAULT_STATE), JSON.parse(localStorage.getItem(STORE_KEY) || '{}')); }
  catch { return structuredClone(DEFAULT_STATE); }
}
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch {} }
// Change state, save and re-render the current screen.
function set(patch, opts = {}) { Object.assign(S, patch); save(); if (!opts.quiet) render(); renderDemo(); }
function resetDemo() { S = structuredClone(DEFAULT_STATE); save(); location.hash = '#/home'; render(); renderDemo(); toast('Demo reset'); }

/* ---------- Context helpers ---------- */
const campus = () => CAMPUSES[S.campus];
const otherCampus = () => CAMPUSES[S.campus === 'reno' ? 'sparks' : 'reno'];
const persona = () => {
  const p = Object.assign({}, PERSONAS[S.persona]);
  if (S.persona === 'staff') p.desc = `${campus().name} campus staff: kids and content`;
  return p;
};
const isStaff = () => S.persona === 'staff';
const isSunday = () => S.when === 'sunday';
const isChristmasEve = () => S.when === 'christmaseve';
// Moments with a service to join live: Sunday morning and Christmas Eve.
const isServiceDay = () => isSunday() || isChristmasEve();
const onCampus = () => isServiceDay() && S.where === 'campus';
const hasKids = () => S.persona === 'parent';
// Is a feature switched on for the current campus? Church-wide off always wins (kill switch).
function feature(id, campusId = S.campus) {
  if (S.features[id] === false) return false;
  if (S.features[`${id}:${campusId}`] === false) return false;
  return true;
}
// Simulated "now" for the chosen moment of the demo week. Surge night 2 differs by campus.
function now() {
  let d = WHEN[S.when].date.slice();
  if (S.when === 'surge' && S.campus === 'sparks') d = [2027, 6, 13, 20, 35, 0];
  return new Date(new Date(...d).getTime() + (Date.now() - bootTime) + S.clockOffset);
}
// Service start times (Dates) for the current demo moment: Sunday 9:00 and 10:45; Christmas Eve 3:00 and 4:30 PM
// (the live stream). Other moments have none.
function serviceTimes() {
  const times = isSunday() ? [[9, 0], [10, 45]] : isChristmasEve() ? [[15, 0], [16, 30]] : [];
  const base = new Date(...WHEN[S.when].date.slice(0, 3));
  return times.map(([h, m]) => new Date(base.getFullYear(), base.getMonth(), base.getDate(), h, m));
}
function liveState() {
  if (!isServiceDay()) return { status: 'replay' };
  const t = now();
  for (const s of serviceTimes()) {
    const end = new Date(s.getTime() + 65 * 60000);
    if (t < s) return { status: 'soon', start: s, ms: s - t };
    if (t < end) return { status: 'live', start: s };
  }
  return { status: 'replay' };
}
function fmtCountdown(ms) {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60;
  return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
}
function fmtTime(d) { return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }); }
function fmtMoney(n) { return '$' + Number(n).toLocaleString('en-US', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }); }

// Record progress on the five test tasks (and staff tasks); shows in the demo panel.
function markTask(key) { if (!S.tasks[key]) { S.tasks[key] = true; save(); renderDemo(); } }

/* ---------- Escaping and small UI helpers ---------- */
function esc(s) { return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
const attr = esc;

const ICONS = {
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  play: '<circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l6-3.5z" fill="currentColor"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-3.5 3.2-5.5 6.5-5.5s6 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.8.2 4.9 2 5.5 5"/>',
  give: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  staff: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V4h6v3M3 12h18"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/>',
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="1"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  pin: '<path d="M12 21s-6.5-6.2-6.5-11.2a6.5 6.5 0 0 1 13 0C18.5 14.8 12 21 12 21z"/><circle cx="12" cy="9.8" r="2.3"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  share: '<path d="M12 3v12M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5"/>',
  pray: '<path d="M12 3c-1 3-4 6-4 10v4l-3 3M12 3c1 3 4 6 4 10v4l3 3M12 3v15"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.8l-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z"/>',
  flame: '<path d="M12 21c-4 0-6.5-2.7-6.5-6.3 0-4.2 3.6-6 4.4-10.2 2.6 1.6 4.4 4 4.6 6.6.9-.7 1.5-1.9 1.6-3.2 1.7 1.7 2.4 4 2.4 6.3C18.5 18 16 21 12 21z"/>',
  kids: '<circle cx="12" cy="6" r="2.5"/><path d="M12 9.5v6M8 12l4-2 4 2M9.5 21l2.5-5.5 2.5 5.5"/>',
  music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  note: '<path d="M5 4h10l4 4v12H5z"/><path d="M14 4v5h5M8.5 13h7M8.5 16.5h5"/>',
  megaphone: '<path d="M3 10v4h3l8 4V6L6 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.5v.5"/>',
  sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10V4a1.5 1.5 0 0 1 3 0v6M14 10V5.5a1.5 1.5 0 0 1 3 0V14c0 4-2.5 7-6 7-2.5 0-4-1.2-5.5-3.5L3.8 14a1.5 1.5 0 0 1 2.5-1.6L8 14.5"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  upload: '<path d="M12 16V4M7.5 8.5L12 4l4.5 4.5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
  alert: '<path d="M12 3.5L2.5 20h19z"/><path d="M12 10v4.5M12 17v.5"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5c-2.5-2.5-3.5-5.5-3.5-8.5s1-6 3.5-8.5z"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="1"/><path d="M8 21h8M12 17v4"/>',
};
function icon(name, cls = '') { return `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`; }

// Main green button. opts: go, act, arg, cls, label for aria
function btn(label, opts = {}) {
  const a = [`class="btn ${opts.cls || ''}"`];
  if (opts.go) a.push(`data-go="${attr(opts.go)}"`);
  if (opts.act) a.push(`data-act="${attr(opts.act)}"`);
  if (opts.arg != null) a.push(`data-arg="${attr(opts.arg)}"`);
  if (opts.disabled) a.push('disabled');
  return `<button ${a.join(' ')}>${opts.icon ? icon(opts.icon) : ''}<span>${esc(label)}</span></button>`;
}
// Green uppercase "LEARN MORE →" link pattern from the website.
function more(label, opts = {}) {
  const a = opts.go ? `data-go="${attr(opts.go)}"` : opts.act ? `data-act="${attr(opts.act)}" data-arg="${attr(opts.arg ?? '')}"` : '';
  return `<button class="more" ${a}>${esc(label)} <span aria-hidden="true">→</span></button>`;
}
// Full-bleed photo card with dark gradient and white text.
function photoCard({ img, art, kicker, title, body, go, act, arg, tall, badge }) {
  const a = go ? `data-go="${attr(go)}"` : act ? `data-act="${attr(act)}" data-arg="${attr(arg ?? '')}"` : '';
  const bg = img ? `<img src="${attr(img)}" alt="" loading="lazy" onerror="this.remove()">` : `<div class="art art-${attr(art || 'default')}"></div>`;
  return `<button class="photo ${tall ? 'tall' : ''}" ${a}>${bg}<div class="ov">${badge || ''}${kicker ? `<div class="kicker">${esc(kicker)}</div>` : ''}<div class="ptitle">${esc(title)}</div>${body ? `<div class="pbody">${esc(body)}</div>` : ''}</div></button>`;
}
// Tappable list row.
function row({ icon: ic, img, title, sub, go, act, arg, right, cls }) {
  const a = go ? `data-go="${attr(go)}"` : act ? `data-act="${attr(act)}" data-arg="${attr(arg ?? '')}"` : '';
  return `<button class="li ${cls || ''}" ${a}>${img ? `<span class="li-ph"><img src="${attr(img)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>` : ic ? `<span class="li-ic">${icon(ic)}</span>` : ''}<span class="li-tx"><span class="li-t">${esc(title)}</span>${sub ? `<span class="li-s">${esc(sub)}</span>` : ''}</span>${right != null ? `<span class="li-r">${right}</span>` : icon('chev', 'li-chev')}</button>`;
}
function section(title, inner, opts = {}) {
  return `<section class="sec">${title ? `<div class="sec-h"><h2 class="h2">${esc(title)}</h2>${opts.right || ''}</div>` : ''}${inner}</section>`;
}
function campusTag(id) { if (!id) return '<span class="tag">Both campuses</span>'; if (id === 'online') return '<span class="tag">Online</span>'; return `<span class="tag ${id === S.campus ? 'tag-on' : ''}">${esc(CAMPUSES[id].name)}</span>`; }
function toggle(on, act, arg, label) { return `<button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}" aria-label="${attr(label || '')}" data-act="${attr(act)}" data-arg="${attr(arg ?? '')}"><span></span></button>`; }
// Placeholder QR-like pattern (not scannable), seeded by text.
function fakeQR(seed, size = 150) {
  let h = 0; for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const n = 21, cell = size / n; let r = '';
  const rnd = () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return (h >>> 0) / 4294967296; };
  const finder = (x, y) => `<rect x="${x * cell}" y="${y * cell}" width="${7 * cell}" height="${7 * cell}" fill="#000"/><rect x="${(x + 1) * cell}" y="${(y + 1) * cell}" width="${5 * cell}" height="${5 * cell}" fill="#fff"/><rect x="${(x + 2) * cell}" y="${(y + 2) * cell}" width="${3 * cell}" height="${3 * cell}" fill="#000"/>`;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const inF = (x < 8 && y < 8) || (x > 12 && y < 8) || (x < 8 && y > 12);
    if (!inF && rnd() > 0.52) r += `<rect x="${x * cell}" y="${y * cell}" width="${cell}" height="${cell}" fill="#000"/>`;
  }
  return `<svg class="qr" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="img" aria-label="Sample check-in code"><rect width="${size}" height="${size}" fill="#fff"/>${r}${finder(0, 0)}${finder(14, 0)}${finder(0, 14)}</svg>`;
}

/* ---------- Toast and bottom sheet ---------- */
let toastTimer;
function toast(msg) { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600); }
function sheet(html) {
  const s = document.getElementById('sheet'), bg = document.getElementById('sheetBg');
  s.innerHTML = `<div class="sheet-grab"></div><button class="sheet-x" data-act="closeSheet" aria-label="Close">${icon('x')}</button>${html}`;
  s.classList.add('open'); bg.classList.add('open');
}
function closeSheet() { document.getElementById('sheet').classList.remove('open'); document.getElementById('sheetBg').classList.remove('open'); }

/* ---------- Router ---------- */
const ROUTES = [];
// route('/connect/group/:id', params => ({ title, html, tab, back, after, chrome, url }))
//   title: shown in the sub-screen bar (omit on tab roots); tab: which tab is active;
//   back: true for screens below a tab (default true unless path is a tab root);
//   chrome: 'web' renders a mobile-browser frame with no tabs (guest web pages), url: its address;
//   after(el): run after render (attach listeners, start tickers).
function route(pattern, fn) {
  const keys = []; const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => { keys.push(k); return '([^/]+)'; }) + '/?$');
  ROUTES.push({ pattern, re, keys, fn });
}
const TAB_ROOTS = ['/home', '/watch', '/connect', '/give', '/more', '/staff'];
function currentPath() { return decodeURIComponent(location.hash.replace(/^#/, '')) || '/home'; }
let navDepth = 0;
function go(path) { if (path === currentPath()) { render(); return; } navDepth++; location.hash = '#' + path; }
function back() { if (navDepth > 0) { navDepth--; history.back(); } else { location.hash = '#/' + (currentPath().split('/')[1] || 'home'); } }
function goTab(t) { navDepth = 0; location.hash = '#/' + t; }

let tickers = [];
// Register a function run every second while this screen is shown (e.g. countdowns).
function onTick(fn) { tickers.push(fn); }
// When a service starts or ends, re-render so the Watch tab and shortcut switch to and from "Live".
let lastLive = null;
setInterval(() => {
  tickers.forEach(f => { try { f(); } catch (e) { console.error(e); } }); updateClock();
  const live = liveState().status === 'live';
  if (lastLive !== null && live !== lastLive && !document.querySelector('.sheet-bg')) render();
  lastLive = live;
}, 1000);
function updateClock() { const c = document.getElementById('clock'); if (c) c.textContent = fmtTime(now()).replace(/ [AP]M/, ''); }

let lastRenderedPath = null;
function render() {
  const path = currentPath();
  let match, params = {};
  for (const r of ROUTES) { const m = path.match(r.re); if (m) { match = r; r.keys.forEach((k, i) => params[k] = decodeURIComponent(m[i + 1])); break; } }
  tickers = [];
  const oldScr = document.getElementById('scr');
  const keepY = oldScr && lastRenderedPath === path ? oldScr.scrollTop : 0;
  lastRenderedPath = path;
  const app = document.getElementById('app');
  const phone = document.getElementById('phone');
  phone.dataset.look = S.look; phone.classList.toggle('large', S.large); phone.classList.toggle('simple', S.simple);
  let view;
  try { view = match ? match.fn(params) : { title: 'Not built yet', html: `<div class="scr pad"><p class="muted">“${esc(path)}” isn’t in the prototype yet.</p>${btn('Go home', { go: '/home' })}</div>` }; }
  catch (e) { console.error(e); view = { title: 'Error', html: `<div class="scr pad"><p>Something broke on this screen.</p><pre class="small">${esc(e.stack || e)}</pre></div>` }; }
  if (view.redirect) { location.replace('#' + view.redirect); return; }
  const isRoot = TAB_ROOTS.includes(path);
  const tab = view.tab || path.split('/')[1] || 'home';
  const showBack = view.back ?? !isRoot;
  if (view.chrome === 'web') {
    app.innerHTML = `<div class="web"><div class="web-bar">${navDepth > 0 ? `<button class="web-back" data-act="back" aria-label="Back">${icon('back')}</button>` : ''}<div class="web-url">${icon('globe')}<span>${esc(view.url || 'lifechurchnv.com')}</span></div></div><div class="scr web-body" id="scr">${view.html}</div></div>`;
  } else {
    app.innerHTML = `
      <header class="top">
        ${showBack ? `<button class="top-back" data-act="back" aria-label="Back">${icon('back')}</button>` : `<img class="logo" src="${LOGO}" alt="LifeChurch" onerror="this.outerHTML='<span class=&quot;logo-tx&quot;>LIFECHURCH</span>'">`}
        ${showBack ? `<div class="top-title">${esc(view.title || '')}</div>` : '<div class="top-sp"></div>'}
        <button class="campus-chip" data-act="pickCampus" aria-label="Campus: ${attr(campus().name)}. Change campus">${icon('pin')}<span>${esc(campus().name)}</span></button>
        <button class="top-bell" data-go="/inbox" aria-label="Notifications">${icon('bell')}${S.inboxRead ? '' : '<i class="dot"></i>'}</button>
      </header>
      <main class="scr" id="scr">${view.html}</main>
      ${tabBar(tab)}`;
  }
  const scr = document.getElementById('scr');
  if (view.after) { try { view.after(scr); } catch (e) { console.error(e); } }
  // Re-rendering the same screen (after set()) keeps the scroll position; a new screen starts at the top.
  scr.scrollTop = keepY;
  updateClock();
}
function tabBar(active) {
  const tabs = [['home', 'Home', 'home'], ['watch', 'Watch', 'play'], ['connect', 'Connect', 'users']];
  if (feature('giving')) tabs.push(['give', 'Give', 'give']);
  tabs.push(['more', 'More', 'more']);
  if (isStaff()) tabs.push(['staff', 'Staff', 'staff']);
  const live = liveState().status === 'live';
  return `<nav class="tabs" aria-label="Main">${tabs.map(([id, label, ic]) => {
    const isLive = live && id === 'watch';
    return `<button class="tab ${active === id ? 'on' : ''} ${isLive ? 'tab-live' : ''}" ${isLive ? 'data-go="/live"' : `data-tab="${id}"`} aria-current="${active === id ? 'page' : 'false'}"${isLive ? ' aria-label="Watch: service is live now"' : ''}>${isLive ? '<span class="tab-live-pill">' + icon(ic) + '</span>' : icon(ic)}<span>${isLive ? 'Live' : label}</span></button>`;
  }).join('')}</nav>`;
}

/* ---------- Actions (event delegation) ---------- */
const ACTIONS = {};
// act('name', (arg, el, event) => {...}) handles clicks on data-act="name" data-arg="..."
function act(name, fn) { ACTIONS[name] = fn; }
const INPUTS = {};
// onInput('name', (el, event) => {...}) handles input/change on data-input="name"
function onInput(name, fn) { INPUTS[name] = fn; }

act('back', () => back());
act('closeSheet', () => closeSheet());
act('pickCampus', () => sheet(`<h3 class="h3">Your campus</h3><p class="muted small">Sets service times, kids check-in, groups and events.</p>
  ${Object.values(CAMPUSES).map(c => `<button class="li ${c.id === S.campus ? 'li-on' : ''}" data-act="setCampus" data-arg="${c.id}"><span class="li-ic">${icon('pin')}</span><span class="li-tx"><span class="li-t">${esc(c.full)}</span><span class="li-s">${esc(c.address)}</span></span>${c.id === S.campus ? icon('check', 'li-chev') : ''}</button>`).join('')}`));
act('setCampus', id => { closeSheet(); set({ campus: id }); toast(`Campus set to ${CAMPUSES[id].name}`); });
act('setLook', v => set({ look: v }));
act('toggleLarge', () => set({ large: !S.large }));
act('toggleSimple', () => set({ simple: !S.simple }));
act('setWhere', v => set({ where: v }));
act('ext', (label) => toast(`Opening ${label}\u2026`));

function bindEvents() {
  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-tab]');
    if (tab) { goTab(tab.dataset.tab); return; }
    const a = e.target.closest('[data-act]');
    if (a && ACTIONS[a.dataset.act]) { e.preventDefault(); ACTIONS[a.dataset.act](a.dataset.arg, a, e); return; }
    const g = e.target.closest('[data-go]');
    if (g) { e.preventDefault(); closeSheet(); go(g.dataset.go); return; }
    const d = e.target.closest('[data-demo]');
    if (d) { demoAction(d.dataset.demo, d.dataset.val); }
  });
  const inp = e => { const el = e.target.closest('[data-input]'); if (el && INPUTS[el.dataset.input]) INPUTS[el.dataset.input](el, e); };
  document.addEventListener('input', inp);
  document.addEventListener('change', e => { if (e.target.matches('select,[type=checkbox],[type=radio]')) inp(e); });
  document.getElementById('sheetBg').addEventListener('click', closeSheet);
  document.getElementById('demoFab').addEventListener('click', () => document.getElementById('demo').classList.toggle('open'));
  window.addEventListener('hashchange', render);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
}

/* ---------- Demo panel (who / when / campus / look + test tasks) ---------- */
const TEST_TASKS = [
  { n: 1, label: 'Join this Sunday\u2019s (or Christmas Eve\u2019s) service online', parts: [['live', 'Joined live']] },
  { n: 2, label: 'Take notes and highlight a verse', parts: [['notes', 'Took notes'], ['highlight', 'Highlighted']] },
  { n: 3, label: 'Check in two kids, see what they learned', parts: [['checkin', 'Two kids in'], ['recap', 'Opened recap']] },
  { n: 4, label: 'Find Women\u2019s Bible Study and its first week\u2019s reading', parts: [['wbs', 'Found week 1']] },
  { n: 5, label: 'Give, then see where the money goes', parts: [['give', 'Gave'], ['impact', 'Saw impact']] },
];
const STAFF_TEST = [['approve', 'Approve an AI-drafted notes page'], ['tick', 'Tick off a checklist task'], ['featureOff', 'Switch a feature off']];

function seg(key, options, cur) {
  return `<div class="dseg" role="group" aria-label="${attr(key)}">${options.map(([v, l]) => `<button data-demo="${key}" data-val="${v}" class="${cur === v ? 'on' : ''}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>`;
}
function renderDemo() {
  const d = document.getElementById('demo'); if (!d) return;
  const done = k => S.tasks[k];
  d.innerHTML = `
    <div class="demo-head"><div class="demo-brand">LIFECHURCH <b>APP</b></div><div class="demo-sub">Clickable prototype · sample data only</div></div>
    <div class="demo-grp"><div class="demo-l">Who</div>${seg('persona', Object.entries(PERSONAS).map(([k, p]) => [k, p.label]), S.persona)}<div class="demo-note">${esc(persona().name)} · ${esc(persona().desc)}</div></div>
    <div class="demo-grp"><div class="demo-l">When</div>${seg('when', Object.entries(WHEN).map(([k, w]) => [k, w.label]), S.when)}<div class="demo-note">${esc(now().toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }))}${S.when === 'surge' ? ` · ${esc(campus().name)} Surge is ${esc(campus().surge.dates)}` : ''}</div></div>
    <div class="demo-grp"><div class="demo-l">Campus</div>${seg('campus', Object.values(CAMPUSES).map(c => [c.id, c.name]), S.campus)}</div>
    ${isServiceDay() ? `<div class="demo-grp"><div class="demo-l">${isSunday() ? 'Sunday' : 'Christmas Eve'}</div>${seg('where', [['campus', 'On campus'], ['home', 'At home']], S.where)}</div>` : ''}
    <div class="demo-grp"><div class="demo-l">Look</div>${seg('look', [['light', 'Light'], ['dark', 'Dark'], ['christmas', 'Christmas'], ['advent', 'Advent']], S.look)}
      <div class="dseg dseg-tg"><button data-demo="large" class="${S.large ? 'on' : ''}" aria-pressed="${S.large}">Large text</button><button data-demo="simple" class="${S.simple ? 'on' : ''}" aria-pressed="${S.simple}">Simple mode</button></div></div>
    <div class="demo-grp"><div class="demo-l">Test tasks</div>
      <ol class="demo-tasks">${TEST_TASKS.map(t => { const all = t.parts.every(([k]) => done(k)); return `<li class="${all ? 'ok' : ''}"><span class="dt-n">${all ? '✓' : t.n}</span><span><span class="dt-l">${esc(t.label)}</span><span class="dt-p">${t.parts.map(([k, l]) => `<i class="${done(k) ? 'ok' : ''}">${esc(l)}</i>`).join('')}</span></span></li>`; }).join('')}</ol>
      <div class="demo-l demo-l2">Staff testers</div>
      <ol class="demo-tasks">${STAFF_TEST.map(([k, l], i) => `<li class="${done(k) ? 'ok' : ''}"><span class="dt-n">${done(k) ? '✓' : String.fromCharCode(97 + i)}</span><span class="dt-l">${esc(l)}</span></li>`).join('')}</ol>
    </div>
    <div class="demo-foot"><button data-go="/car" class="demo-reset">Plug into a car</button><button data-demo="reset" class="demo-reset">Reset demo</button><span class="demo-note">Christmas week 2026. Every person, number and sermon note is invented, and so are Christmas Eve times. Campus details, events, the Christmas series and past messages come from lifechurchnv.com and YouTube.</span></div>`;
}
function demoAction(key, val) {
  if (key === 'reset') return resetDemo();
  if (key === 'large' || key === 'simple') return set({ [key]: !S[key] });
  const patch = { [key]: val };
  if (key === 'when') patch.clockOffset = 0;
  if (key === 'persona' && val !== 'staff' && currentPath().startsWith('/staff')) { set(patch, { quiet: true }); goTab('home'); return; }
  set(patch);
}

/* ---------- Boot ---------- */
function boot() {
  bindEvents();
  if (!location.hash) location.replace('#/home');
  render(); renderDemo();
}
