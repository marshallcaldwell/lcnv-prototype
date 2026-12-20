// Tester tracking: who opened the prototype and what they did, sent to PostHog (the analytics tool the plan names).
// Off unless ANALYTICS.key is set AND the page is on one of ANALYTICS.hosts, so local copies never send anything.
// Each tester sees a notice first, can give their name (or arrive with ?t=Name in the link) and can opt out.
// Recorded: screens opened, taps (action names, not typed text), Demo switches, tester tasks finished, and a
// session replay with every text field masked. Nothing typed into the app is sent.
const ANALYTICS = {
  key: '', // PostHog project API key (starts phc_). It's a public client key, safe to keep in this file.
  host: 'https://us.i.posthog.com',
  hosts: ['marshallcaldwell.github.io'],
};
(() => {
  const TKEY = 'lcnv-tester';
  const params = new URLSearchParams(location.search);
  const on = !!ANALYTICS.key && (ANALYTICS.hosts.includes(location.hostname) || params.get('track') === 'test');
  const tester = () => { try { return JSON.parse(localStorage.getItem(TKEY)) || null; } catch (e) { return null; } };
  const saveTester = t => localStorage.setItem(TKEY, JSON.stringify(t));
  window.TRACKED = []; // last events, for checking in the console
  function send(event, props = {}) {
    const t = tester();
    if (!on || !t || t.optOut) return;
    const p = Object.assign({ persona: S.persona, moment: S.when, campus: S.campus, where: S.where, look: S.look, path: currentPath() }, props);
    window.TRACKED.push([event, p]); if (window.TRACKED.length > 100) window.TRACKED.shift();
    if (window.posthog && posthog.capture) posthog.capture(event, p);
  }
  window.track = send;
  if (!on) return;

  function load(t) {
    /* PostHog's standard loader snippet */
    !function(t,e){var o,n,p,r;e.__SV||(window.posthog=e,e._i=[],e.init=function(i,s,a){function g(t,e){var o=e.split(".");2==o.length&&(t=t[o[0]],e=o[1]),t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}}(p=t.createElement("script")).type="text/javascript",p.crossOrigin="anonymous",p.async=!0,p.src=s.api_host.replace(".i.posthog.com","-assets.i.posthog.com")+"/static/array.js",(r=t.getElementsByTagName("script")[0]).parentNode.insertBefore(p,r);var u=e;for(void 0!==a?u=e[a]=[]:a="posthog",u.people=u.people||[],u.toString=function(t){var e="posthog";return"posthog"!==a&&(e+="."+a),t||(e+=" (stub)"),e},u.people.toString=function(){return u.toString(1)+".people (stub)"},o="capture identify alias people.set people.set_once set_config register register_once unregister opt_out_capturing has_opted_out_capturing opt_in_capturing reset isFeatureEnabled onFeatureFlags getFeatureFlag getFeatureFlagPayload reloadFeatureFlags group onSessionId".split(" "),n=0;n<o.length;n++)g(u,o[n]);e._i.push([i,s,a])},e.__SV=1)}(document,window.posthog||[]);
    posthog.init(ANALYTICS.key, {
      api_host: ANALYTICS.host, person_profiles: 'identified_only',
      autocapture: false, capture_pageview: false, capture_pageleave: true,
      session_recording: { maskAllInputs: true, maskTextSelector: '.sheet textarea, .sheet input' },
    });
    posthog.identify(t.id, { name: t.name || 'Anonymous tester', first_seen: t.since });
  }

  // First visit: the notice. A name from the link (?t=Jordan) fills the box.
  function notice() {
    const fromLink = (params.get('t') || '').slice(0, 40);
    const el = document.createElement('div');
    el.className = 'trk';
    el.innerHTML = `<div class="trk-box" role="dialog" aria-modal="true" aria-labelledby="trk-h"><h2 id="trk-h">Thanks for testing</h2>
      <p>This is a prototype with sample data. To see where people get stuck, we record which screens you open and what you tap. We never record what you type.</p>
      <label for="trk-n">Your name <span>(optional)</span></label><input id="trk-n" maxlength="40" autocomplete="name" value="${attr(fromLink)}">
      <button class="btn block" id="trk-go">Start testing</button><button class="trk-no" id="trk-no">Don\u2019t record me</button></div>`;
    document.body.appendChild(el);
    const start = optOut => {
      const t = { id: 't-' + Math.random().toString(36).slice(2, 10), name: optOut ? '' : document.getElementById('trk-n').value.trim(), since: new Date().toISOString(), optOut };
      saveTester(t); el.remove();
      if (!optOut) { load(t); send('tester started', { name: t.name || null, via_link: !!fromLink }); send('screen', { title: document.title }); }
    };
    el.querySelector('#trk-go').onclick = () => start(false);
    el.querySelector('#trk-no').onclick = () => start(true);
  }
  const t = tester();
  if (!t) window.addEventListener('load', () => setTimeout(notice, 700));
  else if (!t.optOut) load(t);

  // Screens: every render of a new path.
  let last = null;
  const _render = render;
  render = function () { const r = _render.apply(this, arguments); const p = currentPath(); if (p !== last) { last = p; send('screen', { title: (document.title || '').replace(/ · .*$/, '') }); } return r; };
  // Tester tasks.
  const _mark = markTask;
  markTask = function (key) { const was = S.tasks && S.tasks[key]; _mark.apply(this, arguments); if (!was) send('task done', { task: key }); };
  // Taps and Demo switches (capture phase, so it sees the tap before the screen changes).
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-act],[data-go],[data-tab],[data-demo]');
    if (!a) return;
    const d = a.dataset;
    if (d.demo) return send('demo switch', { setting: d.demo, value: d.val });
    send('tap', { action: d.act || null, to: d.go || (d.tab ? '/' + d.tab : null), arg: d.act ? String(d.arg || '').slice(0, 40) : null, label: (a.getAttribute('aria-label') || a.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 60) });
  }, true);
})();
