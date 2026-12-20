// Devotionals: today's devotional (/devotional), past ones (/devotionals, /devotional/:id) and the Thanksgiving 18
// staff videos. Content is the church's own Instagram posts (DEVOTIONALS, THANKSGIVING18 in data.js).
(() => {
  const BG = ['media/ann-women.jpg', 'media/hero-worship.jpg', 'media/story-serve.jpg', 'media/photo-campus-reno.jpg', 'media/photo-campus-sparks.jpg'];
  const bg = d => BG[DEVOTIONALS.indexOf(d) % BG.length];
  const today = () => DEVOTIONALS.find(d => d.id === DEVO_TODAY[S.when]) || DEVOTIONALS[0];
  window.devoToday = today;
  const igLink = (id, label) => `<a class="more" href="${attr(IG(id))}" target="_blank" rel="noopener">${esc(label)} <span aria-hidden="true">\u2197</span></a>`;
  const card = d => `<div class="dv-card"><img src="${attr(bg(d))}" alt="" onerror="this.remove()"><div class="dv-ov"><div class="dv-k">${d.series ? esc(d.series) + ' · ' : ''}LifeChurch</div><p class="dv-q">${esc(d.text)}</p>${d.ref ? `<div class="dv-ref">${esc(d.ref)}</div>` : ''}</div></div>`;
  let speaking = false;
  act('devo.read', id => {
    const d = DEVOTIONALS.find(x => x.id === id); if (!d) return;
    if (!window.speechSynthesis) return toast('Read aloud isn\u2019t available in this browser');
    speechSynthesis.cancel();
    if (speaking) { speaking = false; return render(); }
    const u = new SpeechSynthesisUtterance([d.title + '.', d.text, d.ref ? `Read ${d.ref}.` : '', d.ask || '', d.pray ? `Pray: ${d.pray}` : ''].filter(Boolean).join(' '));
    u.onend = () => { speaking = false; render(); };
    speaking = true; speechSynthesis.speak(u); render();
  });
  function page(d, isToday) {
    const done = (S.devosRead || []).includes(d.id);
    return {
      title: isToday ? 'Today\u2019s devotional' : d.title, tab: 'watch',
      html: `<div class="sec"><div class="kicker">${isToday ? 'Today\u2019s devotional' : 'Devotional'} · about 1 minute</div><h1 class="h1">${esc(d.title)}</h1></div>
        <div class="px">${card(d)}</div>
        <div class="sec dv-body">
          ${d.ref ? `<button class="dv-read" data-act="ext" data-arg="${attr(d.ref + ' in the Bible')}">${icon('book')} Read ${esc(d.ref)}</button>` : ''}
          ${d.ask ? `<div class="dv-ask"><div class="kicker">Think about it</div><p>${esc(d.ask)}</p></div>` : ''}
          ${d.pray ? `<div class="dv-ask"><div class="kicker">Pray</div><p>\u201c${esc(d.pray)}\u201d</p></div>` : ''}
          <div class="dv-acts">${btn(speaking ? 'Stop' : 'Read it to me', { act: 'devo.read', arg: d.id, icon: 'play' })}${btn(done ? 'Done today' : 'Mark as read', { act: 'devo.done', arg: d.id, cls: done ? 'ghost' : 'ghost', icon: done ? 'check' : null })}</div>
          <p class="small muted">From LifeChurch on Instagram, ${esc(d.date)}${d.clip ? ', with a clip from the sermon' : ''}. ${igLink(d.id, d.clip ? 'Watch the clip' : 'See the post')}</p>
        </div>
        <div class="sec">${more('All devotionals', { go: '/devotionals' })} ${more('Play it in the car', { go: '/car' })}</div>`,
    };
  }
  act('devo.done', id => { const r = S.devosRead || []; if (!r.includes(id)) { set({ devosRead: r.concat(id) }); toast('Nice. See you tomorrow.'); } });
  route('/devotional', () => page(today(), true));
  route('/devotional/:id', ({ id }) => { const d = DEVOTIONALS.find(x => x.id === id); return d ? page(d, d === today()) : { title: 'Devotional', html: '<div class="empty">Devotional not found.</div>' }; });

  route('/devotionals', () => {
    const t = today();
    const forParents = DEVOTIONALS.filter(d => d.parents);
    const rest = DEVOTIONALS.filter(d => d !== t && !d.parents);
    const r = d => row({ icon: 'book', title: d.title, sub: `${d.ref ? d.ref + ' · ' : ''}${d.date}`, go: `/devotional/${d.id}`, right: (S.devosRead || []).includes(d.id) ? icon('check', 'li-chev') : undefined });
    const staff = THANKSGIVING18.map(v => {
      const p = staffByName(v.name);
      return `<a class="dv-t18" href="${attr(IG(v.ig))}" target="_blank" rel="noopener"><span class="dv-t18-ph">${p ? `<img src="media/staff-${p.id}.jpg" alt="" loading="lazy" onerror="this.remove()">` : `<span class="dv-t18-in">${esc(v.name.split(' ').map(w => w[0]).join(''))}</span>`}<span class="dv-t18-d">Day ${v.day}</span></span><b>${esc(v.name)}</b><span>${p ? esc(p.title) : 'LifeChurch'}</span></a>`;
    }).join('');
    return {
      title: 'Devotionals', tab: 'watch',
      html: `<div class="sec"><div class="kicker">A minute with God</div><h1 class="h1">Devotionals</h1><p class="small muted">Short reflections from LifeChurch, one a day. Read them, or have them read to you on the drive.</p></div>
        <div class="px"><button class="dv-today" data-go="/devotional">${card(t)}<span class="dv-today-k">Today \u203a</span></button></div>
        ${persona().kids ? section('For parents', `<div class="list">${forParents.map(r).join('')}</div>`) : ''}
        ${section('Earlier this year', `<div class="list">${rest.map(r).join('')}</div>`)}
        ${section('Thanksgiving 18', `<p class="small muted">Last November our staff shared 18 days of gratitude on video, each ending with \u201cWhat are you lifting up in prayer today?\u201d Videos open on Instagram.</p><div class="hscroll dv-t18s">${staff}</div>`)}`,
    };
  });
})();
