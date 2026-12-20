// In the car: a mock of the app on a CarPlay / Android Auto screen. The phone shows /car ("connected to your car")
// and the car screen opens over the page. Car apps may only use the system's list and Now Playing templates, so
// that is all this uses: four tabs of lists, and Now Playing. Devotionals and kids' questions are read aloud with
// the browser's speech voice; sermons only simulate playback; songs hand off to the member's music app.
(() => {
  // Fallback only: the car reads today's devotional from DEVOTIONALS (the church's own posts) via devoToday().
  const DEVOS = {
    sunday: { title: 'Good news on the night shift', ref: 'Luke 2:10', text: 'The angels didn\u2019t wait for a palace. They sang to shepherds working the night shift. Whatever shift you\u2019re on today, the news is for you too: a Savior is born. On the drive, name one ordinary place where you need that good news this week.' },
    monday: { title: 'Ordinary people, first', ref: 'Luke 2:8', text: 'God chose ordinary people to hear the first Christmas news. Not the important, not the polished. If you feel ordinary this Monday, you\u2019re in good company. Ask God to meet you in the most ordinary part of your day.' },
    midweek: { title: 'Do not be afraid', ref: 'Luke 2:10', text: 'The first words of the first carol were \u201cDo not be afraid.\u201d Christmas week can be full of pressure and worry. Hand one worry to God before you arrive, and breathe. The good news hasn\u2019t changed since that night.' },
    christmaseve: { title: 'Glory and peace', ref: 'Luke 2:14', text: 'Glory to God in the highest, and on earth peace. Tonight we\u2019ll light candles and sing the same news the angels sang. On the way, pray for one person you\u2019ll see tonight who needs peace this Christmas.' },
    surge: { title: 'God made me and knows me', ref: 'Psalm 139:14', text: 'This week at Surge the kids are learning that God made them and knows them. That\u2019s true for you too. You are fearfully and wonderfully made, and fully known. Thank God for one thing about how he made you.' },
  };
  const S_ = () => S; // state shortcut
  let tab = 'drive', np = null, paused = false, pos = 0, timer = null, speakTimer = null;
  const voice = !!window.speechSynthesis;
  const kidsWereIn = () => persona().kids && (S.when !== 'sunday' || Object.keys(S.checkins || {}).length > 0) && S.when !== 'surge';
  const clock = () => now().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  const devo = () => { const d = window.devoToday ? devoToday() : null; return d ? { title: d.title, ref: d.ref || 'LifeChurch', text: [d.text, d.ask || '', d.pray ? 'Pray: ' + d.pray : ''].filter(Boolean).join(' ') } : DEVOS[S.when] || DEVOS.monday; };

  // What each tab lists. Each item: {id, title, sub, art, kind: 'read'|'audio'|'song'|'live', ...}
  function items(t) {
    const d = devo(), w = window.WORSHIP;
    if (t === 'drive') {
      const out = [{ id: 'devo', kind: 'read', title: `Today\u2019s devotional: ${d.title}`, sub: `${d.ref} · from LifeChurch · about 1 minute`, art: 'media/series.jpg', lines: [d.title + '.', d.ref + '.', d.text] }];
      if (kidsWereIn()) KIDS.forEach(k => {
        const L = KIDS_LESSON[k.group]; if (!L) return;
        out.push({ id: 'q-' + k.id, kind: 'read', kid: k, title: `Questions for ${k.first}`, sub: `${KIDS_LESSON.story} · ${L.questions.length} questions`, art: 'media/kids-video.jpg',
          lines: [`Hi ${k.first}! Here are some questions about Sunday\u2019s story, ${KIDS_LESSON.story}.`, ...L.questions, `Great job! Let\u2019s say the verse together: ${L.verse.replace(/[\u201c\u201d]/g, '')}`] });
      });
      if (kidsWereIn()) out.push({ id: 'pl-kids', kind: 'list', to: 'pl:lckids', title: `Sing along with ${KIDS.map(k => k.first).join(' and ')}`, sub: 'Sunday\u2019s class songs · LCKids', art: 'media/kids-video.jpg' });
      if (window.PLAYLISTS) out.push({ id: 'pl-worship', kind: 'list', to: S.when === 'christmaseve' || S.when === 'midweek' ? 'pl:christmas' : 'pl:sundays', title: 'Worship for the drive', sub: S.when === 'christmaseve' || S.when === 'midweek' ? 'Christmas at LifeChurch' : 'Sundays at LifeChurch', art: 'media/hero-worship.jpg' });
      if (S.when === 'surge' && persona().kids) out.push({ id: 'surge', kind: 'read', title: 'Tonight at Surge', sub: 'Recap and a question for the drive home', art: 'media/surge.jpg', lines: [`Tonight\u2019s story was ${SURGE.days[1].story}.`, SURGE.days[1].bigIdea, SURGE.days[1].question || 'What was your favorite part tonight?'] });
      if (isServiceDay()) out.push({ id: 'live', kind: 'live', title: isChristmasEve() ? 'Christmas Eve service, live audio' : 'Join live (audio)', sub: `${campus().name} · ${isChristmasEve() ? '3:00 and 4:30 PM' : '9:00 and 10:45 AM'}`, art: 'media/series.jpg' });
      if (w) out.push({ id: 'set', kind: 'list', title: isChristmasEve() ? 'Tonight\u2019s carols' : 'This week\u2019s songs', sub: 'Plays in your music app', art: 'media/hero-worship.jpg', to: 'songs' });
      return out;
    }
    if (t === 'messages') {
      const ser = SERIES.parts.filter(p => p.yt).map(p => ({ id: p.yt, kind: 'audio', title: p.title, sub: `${SERIES.name} · ${p.speaker.replace('Pastor ', '')}`, len: p.len, art: yt(p.yt) }));
      return ser.reverse().concat(PAST_MESSAGES.slice(0, 5).map(m => ({ id: m.id, kind: 'audio', title: m.title, sub: `${m.series} · ${m.speaker.replace('Pastor ', '')}`, len: m.len, art: yt(m.id) })));
    }
    if (t === 'songs') {
      const ids = w ? (isChristmasEve() ? w.eveSet() : SET_TODAY.map(x => x.song || x.id)) : [];
      return ids.map(id => w.song(id)).map(s => ({ id: 's-' + s.id, kind: 'song', title: s.title, sub: s.by, art: 'media/hero-worship.jpg' }));
    }
    if (t === 'playlists') {
      const out = [{ id: 'pl-set', kind: 'list', to: 'songs', title: 'This week\u2019s songs', sub: 'Sunday\u2019s set at LifeChurch', art: 'media/hero-worship.jpg' }];
      if (window.WORSHIP && WORSHIP.voteState() !== 'off') out.push({ id: 'pl-eve', kind: 'list', to: 'eve', title: 'Christmas Eve carols', sub: 'Picked by the church', art: 'media/series.jpg' });
      if (window.PLAYLISTS) PLAYLISTS.forMe().forEach(p => out.push({ id: 'pl-' + p.id, kind: 'list', to: 'pl:' + p.id, title: p.name, sub: p.who === 'kids' ? 'LCKids · sing along in the car' : `${PLAYLISTS.songs(p.id).length} songs`, art: p.art }));
      return out;
    }
    if (t === 'eve') return WORSHIP.eveSet().map(id => WORSHIP.song(id)).map(s => ({ id: 's-' + s.id, kind: 'song', title: s.title, sub: s.by, art: 'media/series.jpg' }));
    if (t.startsWith('pl:')) { const p = PLAYLISTS.get(t.slice(3)); return PLAYLISTS.songs(p.id).map((x, i) => ({ id: t + i, kind: 'song', title: x.title, sub: x.by, art: p.art })); }
    if (t === 'kidsongs') return KIDS_LESSON.songs.map((t, i) => ({ id: 'k' + i, kind: 'song', title: t, sub: 'LCKids', art: 'media/kids-video.jpg' }));
    return [];
  }
  const TABS = [['drive', 'For the drive'], ['sunday', 'Sunday'], ['messages', 'Messages'], ['playlists', 'Playlists']];
  let sub = null; // a drilled-in list ('songs', 'eve', 'kidsongs')
  function sundayItems() {
    const cur = SERIES.parts.find(p => p.current);
    const out = [];
    if (isServiceDay()) out.push({ id: 'live', kind: 'live', title: 'Join live (audio)', sub: `${campus().name} · next service`, art: 'media/series.jpg' });
    out.push({ id: 'cur', kind: 'audio', title: `This Sunday: ${cur.title}`, sub: `${SERIES.name} · part ${cur.n}`, len: '41:30', art: 'media/series.jpg' });
    out.push({ id: 'pl-set', kind: 'list', to: 'songs', title: 'This week\u2019s songs', sub: 'Plays in your music app', art: 'media/hero-worship.jpg' });
    out.push({ id: 'plan', kind: 'info', title: `Directions to ${campus().name}`, sub: 'Opens in your maps app', art: 'media/photo-campus-' + S.campus + '.jpg' });
    return out;
  }

  /* ---------- drawing ---------- */
  function draw() {
    const el = document.getElementById('car'); if (!el) return;
    const list = sub ? items(sub) : tab === 'sunday' ? sundayItems() : items(tab);
    const head = sub ? (sub.startsWith('pl:') ? PLAYLISTS.get(sub.slice(3)).name : { songs: 'This week\u2019s songs', eve: 'Christmas Eve carols', kidsongs: 'Kids\u2019 songs' }[sub]) : TABS.find(x => x[0] === tab)[1];
    el.querySelector('.car-main').innerHTML = np ? nowPlaying() : `
      <div class="car-tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" aria-selected="${tab === k && !sub}" class="${tab === k ? 'on' : ''}" data-car="tab" data-v="${k}">${esc(l)}</button>`).join('')}</div>
      <div class="car-lh">${sub ? `<button class="car-back" data-car="back" aria-label="Back">\u2039</button>` : ''}<span>${esc(head)}</span>${tab === 'drive' && !sub ? `<em>Picked for ${esc(persona().first === 'friend' ? 'you' : persona().first)}</em>` : ''}</div>
      <div class="car-list">${list.map(i => `<button class="car-row" data-car="pick" data-v="${attr(i.id)}"><span class="car-art"><img src="${attr(i.art)}" alt="" onerror="this.remove()"></span><span class="car-tx"><b>${esc(i.title)}</b><span>${esc(i.sub)}</span></span>${i.kind === 'list' ? '<span class="car-chev">\u203a</span>' : i.len ? `<span class="car-len">${esc(i.len)}</span>` : ''}</button>`).join('')}</div>`;
    el.querySelector('.car-time').textContent = clock();
    el._list = list;
  }
  function nowPlaying() {
    const i = np, total = i.kind === 'read' ? i.lines.length : 100;
    const step = Math.min(pos, total - 1);
    const lineNote = i.kind === 'read' ? (i.kid ? (step === 0 ? 'Listen' : step === i.lines.length - 1 ? 'Say it together' : `Question ${step} of ${i.lines.length - 2} · answer out loud`) : 'Read aloud') : i.kind === 'song' ? `Playing in ${S.musicApp || 'Apple Music'}` : i.kind === 'live' ? 'Live' : 'LifeChurch Messages';
    const pct = i.kind === 'read' ? Math.round((step + 1) / total * 100) : pos;
    return `<div class="car-np"><span class="car-np-art"><img src="${attr(i.art)}" alt="" onerror="this.remove()"></span>
      <div class="car-np-tx"><div class="car-np-k">${esc(lineNote)}</div><div class="car-np-t">${esc(i.title)}</div><div class="car-np-s">${esc(i.sub)}</div>
      ${i.kind === 'live' ? '<div class="car-live">\u25cf Live</div>' : `<div class="car-bar"><i style="width:${pct}%"></i></div>`}
      <div class="car-ctl">${i.kind === 'read' ? `<button data-car="prev" aria-label="Previous">\u23ee</button>` : `<button data-car="back15" aria-label="Back 15 seconds">\u21ba15</button>`}
        <button class="car-play" data-car="toggle" aria-label="${paused ? 'Play' : 'Pause'}">${paused ? '\u25b6' : '\u275a\u275a'}</button>
        ${i.kind === 'read' ? `<button data-car="next" aria-label="Next">\u23ed</button>` : `<button data-car="fwd30" aria-label="Forward 30 seconds">30\u21bb</button>`}</div>
      ${i.kind === 'song' ? '<div class="car-hand">The church links to the song. Your music app plays it.</div>' : ''}</div>
      <button class="car-npback" data-car="list" aria-label="Back to list">\u2039 ${esc(sub ? 'Songs' : TABS.find(x => x[0] === tab)[1])}</button></div>`;
  }

  /* ---------- playback ---------- */
  function stopAudio() { clearInterval(timer); timer = null; clearTimeout(speakTimer); if (voice) speechSynthesis.cancel(); }
  function speakFrom(n) {
    if (!np || np.kind !== 'read') return;
    pos = n; draw(); if (paused) return;
    if (n >= np.lines.length) { paused = true; pos = np.lines.length - 1; return draw(); }
    const next = () => { if (!np || paused) return; speakTimer = setTimeout(() => speakFrom(n + 1), np.kid && n > 0 && n < np.lines.length - 1 ? 6000 : 600); };
    if (voice) { const u = new SpeechSynthesisUtterance(np.lines[n]); u.rate = np.kid ? .95 : 1; u.onend = next; u.onerror = next; speechSynthesis.cancel(); speechSynthesis.speak(u); }
    else speakTimer = setTimeout(next, 2500);
  }
  function play(i) {
    stopAudio(); np = i; paused = false; pos = 0;
    if (i.kind === 'read') return speakFrom(0);
    draw();
    if (i.kind !== 'live') timer = setInterval(() => { if (!paused) { pos = Math.min(100, pos + (i.kind === 'song' ? 2 : .5)); draw(); } }, 1000);
    if (window.track) track('car play', { item: i.id, kind: i.kind });
  }
  function onCar(e) {
    const b = e.target.closest('[data-car]'); if (!b) return;
    const k = b.dataset.car, v = b.dataset.v;
    if (k === 'tab') { tab = v; sub = null; }
    else if (k === 'back') sub = null;
    else if (k === 'list') { stopAudio(); np = null; }
    else if (k === 'pick') {
      const i = (document.getElementById('car')._list || []).find(x => x.id === v); if (!i) return;
      if (i.kind === 'list') sub = i.to;
      else if (i.kind === 'info') { toast(`Directions to ${campus().name} opened in Maps`); return; }
      else return play(i);
    }
    else if (k === 'toggle') { paused = !paused; if (np.kind === 'read') { if (paused) { clearTimeout(speakTimer); if (voice) speechSynthesis.cancel(); } else speakFrom(pos); return draw(); } }
    else if (k === 'next') { clearTimeout(speakTimer); paused = false; return speakFrom(Math.min(pos + 1, np.lines.length - 1)); }
    else if (k === 'prev') { clearTimeout(speakTimer); paused = false; return speakFrom(Math.max(pos - 1, 0)); }
    else if (k === 'back15') pos = Math.max(0, pos - 2);
    else if (k === 'fwd30') pos = Math.min(100, pos + 4);
    else if (k === 'close') return closeCar();
    draw();
  }

  /* ---------- open / close ---------- */
  function openCar() {
    if (document.getElementById('car')) return draw();
    const el = document.createElement('div');
    el.id = 'car'; el.className = 'car'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Car screen preview');
    el.innerHTML = `<div class="car-dash"><div class="car-label">Car screen preview · CarPlay and Android Auto look alike here</div>
      <div class="car-scr"><aside class="car-side"><span class="car-time"></span><span class="car-app on"><img src="media/icon-192.png" alt="LifeChurch"></span><span class="car-app">${icon('pin')}</span><span class="car-app">${icon('music')}</span><span class="car-sig">5G</span></aside><main class="car-main"></main></div>
      <button class="car-close" data-car="close">Unplug from the car</button></div>`;
    el.addEventListener('click', onCar);
    document.body.appendChild(el);
    tab = 'drive'; sub = null; np = null; draw();
  }
  function closeCar() { stopAudio(); np = null; document.getElementById('car')?.remove(); if (currentPath() === '/car') history.back(); }
  window.openCar = openCar;
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && document.getElementById('car')) closeCar(); });

  // The phone while connected: nothing to do, by design.
  route('/car', () => ({
    title: 'In the car', tab: 'watch',
    after: () => setTimeout(openCar, 50),
    html: `<div class="car-phone"><div class="car-phone-ic">${icon('music')}</div><h1 class="h1">Connected to your car</h1>
      <p class="muted">LifeChurch is on your car screen. On a real phone this screen stays quiet while you drive.</p>
      ${btn('Show the car screen', { act: 'car.open', cls: 'block' })}
      <p class="small muted car-phone-n">For the drive: today\u2019s devotional${persona().kids ? ', questions for the kids about Sunday' : ''}, messages and this week\u2019s songs. Everything plays out loud; nothing needs reading or typing.</p></div>`,
  }));
  act('car.open', openCar);
})();
