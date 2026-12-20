// Home and Sundays: Home by persona and moment, inbox, Watch, join live, sermon notes,
// announcements, At the Hub, Sunday prayer and sermon clip sharing.
(() => {
  /* ---------- Local sample data (invented) ---------- */
  // Christmas Eve message: part 4 of "A Classic Christmas" (notes invented).
  const EVE = {
    series: SERIES.name, part: 'Part 4 of 4', title: SERIES.parts[3].title,
    date: 'Christmas Eve, Dec 24, 2026', main: 'Isaiah 9:6',
    bigIdea: 'The best gift of Christmas isn\u2019t under the tree. It\u2019s a person: God with us.',
    points: [
      { id: 'cg1', lead: 'Christmas is God\u2019s gift to', blank: 'the world', tail: ', not a reward for the good.',
        body: 'God didn\u2019t wait for us to get it together. He so loved the world that he gave. That includes everyone at your table tonight.', ref: 'John 3:16' },
      { id: 'cg2', lead: 'A child is born, but a Son is', blank: 'given', tail: '.',
        body: 'Isaiah saw it 700 years early. Jesus didn\u2019t just arrive; he was sent, on purpose, for you.', ref: 'Isaiah 9:6' },
      { id: 'cg3', lead: 'The gift has a name:', blank: 'Immanuel', tail: ', God with us.',
        body: 'Whatever this Christmas holds, a full house or an empty chair, God is not distant from it. He came close.', ref: 'Matthew 1:23' },
      { id: 'cg4', lead: 'A gift only helps you when you', blank: 'receive', tail: ' it.',
        body: 'You can admire a gift, or open it. Tonight, you can say yes to Jesus. Tell us, and we\u2019ll help you take your next step.', ref: 'Luke 2:11' },
    ],
    nextSteps: ['Read Luke 2 together before bed', `Come back ${CHRISTMAS.nextSunday} at 9:00 or 10:45`, 'I said yes to Jesus tonight'],
  };
  // The notes shown now: Christmas Eve on Christmas Eve, otherwise Sunday's.
  const talk = () => isChristmasEve() ? EVE : SERMON;
  // The LifeGroup each persona belongs to, by campus (ids from GROUPS).
  const MY_GROUP = {
    parent: { reno: 'g1', sparks: 'g5' }, youngadult: { reno: 'g2', sparks: 'g8' },
    older: { reno: 'g4', sparks: 'g9' }, staff: { reno: 'g1', sparks: 'g6' },
  };
  // Christmas Eve volunteer needs (invented).
  const SERVE_NEEDS = {
    reno: [
      { role: 'Christmas Eve parking team', when: 'Thu, Dec 24 · 2:15 PM', urgent: true },
      { role: 'Greeters for Christmas at LifeChurch', when: 'Wed, Dec 23 · 6:00 PM' },
      { role: 'Candlelight team', when: 'Thu, Dec 24 · 4:30 PM' },
    ],
    sparks: [
      { role: 'Preschool room helper, Christmas Eve', when: 'Thu, Dec 24 · 2:45 PM', urgent: true },
      { role: 'Greeter at the front doors', when: 'Thu, Dec 24 · 3:00 PM' },
      { role: 'Candlelight team', when: 'Thu, Dec 24 · 4:30 PM' },
    ],
  };
  const PRAY_AFTER = {
    reno: 'Front left of the auditorium, by the prayer team sign, after every service',
    sparks: 'Right side of the stage steps, after every service',
  };
  // Monday-and-later transcript of "The Carol" (invented).
  const TRANSCRIPT = [
    { t: '1:48', text: 'Merry Christmas, church. This is the fourth Sunday of Advent and part three of A Classic Christmas, and today we\u2019re looking at the very first Christmas carol.' },
    { t: '7:12', text: 'Picture the shepherds. Night shift, cold field, smelling like sheep. Nobody\u2019s guest list. And that\u2019s exactly who God sends the angels to first.' },
    { t: '15:30', text: 'Notice the angel says \u201cdon\u2019t be afraid\u201d before anything about their situation changes. Joy isn\u2019t the absence of fear. It\u2019s the presence of a Savior.' },
    { t: '24:05', text: 'Peace on earth sounds like a greeting card. But the carol is specific: peace comes because God made a way for us to have peace with him.' },
    { t: '33:40', text: 'And then the shepherds go and tell everyone. Good news is meant to be shared. Who is one person you could bring to Christmas at LifeChurch this week?' },
  ];
  const CLIPS = [
    { q: 'Joy isn\u2019t the absence of fear. It\u2019s the presence of a Savior.', ref: 'Luke 2:10–11' },
    { q: 'If it was good news for shepherds on the night shift, it\u2019s good news for you.', ref: 'Luke 2:8–14' },
    { q: 'Peace on earth starts with peace with God.', ref: 'Romans 5:1' },
  ];
  const ev = id => EVENTS.find(e => e.id === id);
  // Hub items for this moment: Sunday-afternoon items (Cocoa, Cookies, and Christmas Lights) only on Sunday.
  const hubToday = () => campus().hub.today.filter(t => isSunday() || !/after the 10:45/i.test(t));
  // This campus's Christmas at LifeChurch times, grouped by day: [{ day, times: [..], when }]
  function xmasDays(c = campus()) {
    const out = [];
    c.christmas.forEach(x => { const d = out.find(o => o.day === x.day); if (d) d.times.push(x.time); else out.push({ day: x.day, when: x.when, times: [x.time] }); });
    return out;
  }
  const timesTx = t => t.length > 1 ? `${t.slice(0, -1).map(x => x.replace(/ [AP]M$/, '')).join(', ')} & ${t[t.length - 1]}` : t[0];
  const HL_COLORS = [['yellow', 'Yellow'], ['green', 'Green'], ['blue', 'Blue'], ['pink', 'Pink']];

  /* ---------- Helpers ---------- */
  let primaryUsed = false;
  // The first call per screen is the green button; later calls are ghost buttons.
  function cta(label, opts = {}) {
    if (!primaryUsed) { primaryUsed = true; return btn(label, opts); }
    return btn(label, Object.assign({}, opts, { cls: `${opts.cls || ''} ghost` }));
  }
  const screen = fn => params => { primaryUsed = false; return fn(params); };
  const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim();
  const blankOk = p => norm(S.blanks[p.id]) === norm(p.blank);
  const blanksFilled = (t = talk()) => t.points.filter(blankOk).length;
  const pastor = () => `Pastor ${campus().pastor}`;
  const kidNames = () => KIDS.map(k => k.first).join(' and ');
  const myGroup = () => { const m = MY_GROUP[S.persona]; return m ? GROUPS.find(g => g.id === m[S.campus]) : null; };
  const wbsWeek = () => WBS.weekly[campus().wbs.week];
  const dayIdx = () => Math.min(4, Math.max(0, now().getDay() - 1));

  function card({ kicker, ic, title, body, inner = '', cls = '' }) {
    return `<article class="card h-card ${cls}">${kicker ? `<div class="h-ck">${ic ? icon(ic) : ''}<span>${esc(kicker)}</span></div>` : ''}${title ? `<h3 class="h3">${esc(title)}</h3>` : ''}${body ? `<p class="small muted h-body">${body}</p>` : ''}${inner}</article>`;
  }
  const actions = (...a) => `<div class="h-acts">${a.filter(Boolean).join('')}</div>`;

  function notesActivity() {
    markTask('notes');
    if (isServiceDay() && !S.streakBumped && feature('streaks')) {
      S.streak++; S.streakBumped = true; save(); renderDemo();
      toast(`Notes streak: ${S.streak} weeks`);
    }
  }

  /* ---------- Live state on cards ---------- */
  function liveLabel(ls) {
    if (ls.status === 'live') return '<span class="badge live">Live</span>';
    if (ls.status === 'soon') return `<span class="badge h-soon">Starts in <b data-h-count>${fmtCountdown(ls.ms)}</b></span>`;
    return '<span class="badge">Replay</span>';
  }
  // Keep countdowns ticking; re-render when the status flips (soon -> live -> replay).
  function liveTicker() {
    let last = liveState().status;
    onTick(() => {
      const ls = liveState();
      if (ls.status !== last) { last = ls.status; render(); return; }
      if (ls.status === 'soon') document.querySelectorAll('[data-h-count]').forEach(e => { e.textContent = fmtCountdown(ls.ms); });
    });
  }

  /* ---------- Home header ---------- */
  let animPlayed = false;
  function greeting() {
    if (isChristmasEve()) return S.persona === 'guest' ? 'Merry Christmas, welcome' : `Merry Christmas, ${persona().first}`;
    const h = now().getHours();
    const part = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
    return S.persona === 'guest' ? `${part}, welcome` : `${part}, ${persona().first}`;
  }
  function heroSub() {
    const c = campus();
    if (S.when === 'sunday') return onCampus() ? `Welcome to ${c.full}` : `Join us online at ${c.services.join(' or ')}`;
    if (S.when === 'christmaseve') return onCampus() ? `Welcome to Christmas at LifeChurch ${c.name}` : `Christmas Eve live at ${timesTx(serviceTimes().map(fmtTime))}`;
    if (S.when === 'monday') return 'Christmas week: carry Sunday into it';
    if (S.when === 'midweek') {
      const tonight = c.christmas.find(x => x.when === 'midweek');
      return tonight ? `Christmas at LifeChurch is tonight at ${tonight.time}` : 'Christmas Eve is tomorrow';
    }
    return `Surge week at ${c.name}`;
  }
  function seasonLabel() {
    return { sunday: '4th Sunday of Advent', monday: 'Christmas week', midweek: 'Christmas week', christmaseve: 'Christmas Eve' }[S.when] || '';
  }
  /* Header video: short clips cut from the church's own website header film (lifechurchnv.com, 57 s, 1080p),
     in prototype/media at 854x480, no audio, about 1 MB each, each with a still frame.
     Home loops the one that fits the moment and the person: service days → worship; guests → arriving on campus;
     parents → LCKids and KidsLife; everyone else → greeters, hugs and people. Reduced motion or Save-Data shows the still. */
  function heroClip() {
    if (isServiceDay()) return 'worship';
    if (S.persona === 'guest') return 'arrive';
    if (S.persona === 'parent') return 'kids';
    return 'people';
  }
  const stillOnly = () => matchMedia('(prefers-reduced-motion: reduce)').matches || !!(navigator.connection && navigator.connection.saveData);
  // A slot the video is placed into after render, so re-rendering Home doesn't restart the loop.
  function heroVideo(tint) {
    return `<div class="h-vidslot" data-clip="${heroClip()}" aria-hidden="true"></div>${tint ? `<div class="h-tint h-tint-${tint}"></div>` : ''}`;
  }
  let heroVid = null;
  function startHeroVideo(scr) {
    const slot = scr.querySelector('.h-vidslot'); if (!slot) return;
    const clip = slot.dataset.clip;
    if (!heroVid || heroVid.dataset.clip !== clip) {
      heroVid = document.createElement('video');
      Object.assign(heroVid, { muted: true, defaultMuted: true, playsInline: true, loop: true, preload: 'auto' });
      heroVid.setAttribute('muted', ''); heroVid.setAttribute('playsinline', ''); heroVid.setAttribute('loop', '');
      heroVid.className = 'h-vid on'; heroVid.dataset.clip = clip;
      heroVid.poster = `media/hero-${clip}.jpg`;
      heroVid.src = `media/hero-${clip}.mp4`;
      heroVid.addEventListener('error', () => heroVid.removeAttribute('src'));
    }
    slot.replaceWith(heroVid);
    if (stillOnly()) heroVid.pause(); else heroVid.play().catch(() => {});
  }

  function hero() {
    const date = now().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
    const text = `<div class="h-hero-tx"><div class="kicker">${esc(date)}</div><h1 class="h1">${esc(greeting())}</h1><div class="h-hero-sub">${esc(heroSub())}</div></div>`;
    const anim = animPlayed ? '' : 'h-anim';
    if (S.look === 'advent') {
      animPlayed = true;
      // Christmas week falls in the 4th week of Advent (Love), so all four candles are lit.
      const lit = 4;
      const names = ['Hope', 'Peace', 'Joy', 'Love'];
      const candles = names.map((n, i) => `<div class="h-candle ${i === 2 ? 'h-rose' : ''} ${i < lit ? 'lit' : ''}" title="${n}"><i class="h-flame"></i><b></b></div>`).join('');
      return `<div class="h-hero h-advent h-hasvid ${anim}">${heroVideo('advent')}<div class="h-candles" role="img" aria-label="${lit} of 4 Advent candles lit">${candles}</div><div class="h-season">Advent · ${names[lit - 1]}</div>${text}</div>`;
    }
    if (S.look === 'christmas') {
      animPlayed = true;
      const stars = [[12, 18], [28, 40], [46, 12], [60, 30], [86, 16], [92, 44], [20, 58], [70, 52]];
      const label = seasonLabel();
      return `<div class="h-hero h-xmas h-hasvid ${anim}">${heroVideo('xmas')}<div class="h-star" aria-hidden="true"></div>${stars.map(([x, y], i) => `<i class="h-tw" style="left:${x}%;top:${y}%;animation-delay:${(i * 0.18).toFixed(2)}s" aria-hidden="true"></i>`).join('')}${label ? `<div class="h-season h-season-x">${esc(label)}</div>` : ''}<div class="h-hero-ov h-xmas-ov">${text}</div></div>`;
    }
    return `<div class="h-hero h-hasvid">${heroVideo('')}<div class="h-hero-ov">${text}</div></div>`;
  }

  /* ---------- Shortcuts ---------- */
  const SHORTCUTS = {
    parent: [['Check-in', 'qr', '/kids/checkin', 'checkin'], ['Kids events', 'kids', '/connect/events'], ['Give', 'give', '/give', 'giving'], ['Watch', 'play', '/watch']],
    youngadult: [['Groups', 'users', '/connect/groups'], ['Events', 'cal', '/connect/events'], ['Serve', 'hand', '/connect/serve'], ['Bible', 'book', null]],
    older: [['Watch', 'play', '/watch'], ['Prayer', 'pray', '/prayer'], ['Events', 'cal', '/connect/events'], ['Give', 'give', '/give', 'giving']],
    guest: [['Plan a visit', 'pin', '/plan-visit'], ['Watch', 'play', '/watch'], ['Prayer', 'pray', '/prayer'], ['Give', 'give', '/give', 'giving']],
    staff: [['Checklist', 'check', '/staff'], ['Prayer queue', 'pray', '/staff/prayer'], ['Import', 'upload', '/staff/import'], ['Features', 'settings', '/staff/features']],
  };
  function shortcuts() {
    const list = SHORTCUTS[S.persona].filter(s => !s[3] || feature(s[3]));
    const live = liveState().status === 'live';
    return `<nav class="shortcuts" aria-label="Shortcuts">${list.map(([l, ic, go]) => {
      const isLive = live && go === '/watch';
      return `<button class="shortcut ${isLive ? 'shortcut-live' : ''}" ${go ? `data-go="${isLive ? '/live' : go}"` : 'data-act="ext" data-arg="the Bible App"'}${isLive ? ' aria-label="Watch live now"' : ''}>${icon(ic)}<span>${isLive ? '<i class="live-dot"></i>Live' : esc(l)}</span></button>`;
    }).join('')}</nav>`;
  }

  /* ---------- Home cards ---------- */
  const CARDS = {
    staff() {
      const tasks = STAFF_TASKS.filter(t => t.day !== 'wbs' || feature('wbs'));
      const done = tasks.filter(t => S.staffDone[t.id] ?? t.doneBy.includes(S.when)).length;
      const queue = PRAYER_QUEUE.filter(q => q.campus === S.campus).length + S.prayerRequests.filter(r => r.campus === S.campus && !r.share).length;
      const urgent = PRAYER_QUEUE.filter(q => q.campus === S.campus && q.urgent).length;
      const approvals = S.notesApproved ? 0 : 1;
      return card({ kicker: `Christmas week · ${campus().name}`, ic: 'staff', title: `${done} of ${tasks.length} tasks done`, cls: 'accent',
        inner: `<div class="bar h-bar"><i style="width:${Math.round(done / tasks.length * 100)}%"></i></div>
          <div class="list h-list">${row({ icon: 'pray', title: `${queue} prayer requests waiting`, sub: urgent ? `${urgent} wants a call back today` : 'Care team queue', go: '/staff/prayer' })}
          ${row({ icon: 'check', title: approvals ? '1 approval waiting' : 'No approvals waiting', sub: approvals ? 'AI-drafted Christmas Eve notes' : 'Christmas Eve notes approved', go: '/staff/import' })}</div>
          ${actions(cta('Open This week', { go: '/staff' }))}` });
    },
    checkin() {
      if (!hasKids() || !feature('checkin')) return '';
      const c = campus(); const ins = KIDS.filter(k => S.checkins[k.id]);
      if (!ins.length) {
        return card({ kicker: 'Kids check-in · LCKids', ic: 'kids', title: `Check in ${kidNames()}`, cls: 'accent',
          body: `Pre-check-in is open for the ${c.services[0]} service. Then show your code at the ${esc(c.checkinDesk.toLowerCase())}.`,
          inner: `<div class="h-kids">${KIDS.map(k => `<div><b>${esc(k.first)}</b><span>${esc(c.rooms[k.group])}</span></div>`).join('')}</div>${actions(cta(`Check in ${kidNames()}`, { go: '/kids/checkin', icon: 'qr' }))}` });
      }
      return pickupCard(ins);
    },
    // Christmas Eve: only nursery and preschool check in; older kids worship with the family.
    eveKids() {
      if (!hasKids() || !feature('checkin')) return '';
      const c = campus();
      const little = KIDS.filter(k => k.group !== 'elementary'), big = KIDS.filter(k => k.group === 'elementary');
      const withYou = big.length ? `<p class="small h-verse">${icon('users')} ${esc(big.map(k => k.first).join(' and '))} (${esc(big.map(k => k.age).join(', '))}) ${big.length > 1 ? 'sit' : 'sits'} with you tonight and ${big.length > 1 ? 'get' : 'gets'} a family activity pack at the door.</p>` : '';
      const ins = little.filter(k => S.checkins[k.id]);
      if (ins.length) return pickupCard(ins, withYou);
      return card({ kicker: 'Christmas Eve · LCKids', ic: 'kids', title: `Check in ${little.map(k => k.first).join(' and ')}`, cls: 'accent',
        body: esc(CHRISTMAS.kids),
        inner: `<div class="h-kids">${little.map(k => `<div><b>${esc(k.first)} · ${esc(k.age)}</b><span>${esc(c.rooms[k.group])}</span></div>`).join('')}</div>${withYou}
          ${actions(cta(`Check in ${little.map(k => k.first).join(' and ')}`, { go: '/kids/checkin', icon: 'qr' }))}` });
    },
    live() {
      const ls = liveState(), t = talk();
      const title = ls.status === 'replay' ? 'Watch the replay' : ls.status === 'live' ? 'We\u2019re live' : `${isChristmasEve() ? 'Christmas Eve service' : 'Next service'} ${fmtTime(ls.start)}`;
      return `<article class="h-live">
        <button class="photo h-live-ph" data-go="/live"><div class="art art-christmas"></div><div class="ov">${liveLabel(ls)}<div class="kicker">${esc(isChristmasEve() ? 'Christmas Eve' : t.series)} · ${esc(t.part)}</div><div class="ptitle">${esc(t.title)}</div><div class="pbody">${esc(title)}${S.campus !== 'reno' ? ' · streaming from Reno' : ''}</div></div></button>
        ${actions(cta(ls.status === 'replay' ? 'Watch the replay' : 'Join live', { go: '/live', icon: 'play' }), ls.status === 'soon' ? more('Remind me', { act: 'home.remind' }) : '')}
      </article>`;
    },
    replay() {
      if (S.when === 'surge') {
        const m = PAST_MESSAGES[0];
        return `<button class="photo" data-go="/watch/message/${m.id}"><img src="${attr(yt(m.id))}" alt="" loading="lazy" onerror="this.remove()"><div class="ov"><span class="badge">Replay</span><div class="kicker">Latest message · ${esc(m.series)}</div><div class="ptitle">${esc(m.title)}</div><div class="pbody">${esc(m.speaker)} · ${esc(m.len)}</div></div></button>`;
      }
      const prev = SERIES.parts.filter(p => p.yt).slice(-1)[0];
      return `<button class="photo" data-go="/live"><div class="art art-christmas"></div><div class="ov"><span class="badge">Replay</span><div class="kicker">Sunday\u2019s message · ${esc(SERMON.series)}</div><div class="ptitle">${esc(SERMON.title)}</div><div class="pbody">${esc(SERMON.part)} · ${esc(pastor())}${prev ? ` · Missed part ${prev.n}? It\u2019s on Watch` : ''}</div></div></button>`;
    },
    notes() {
      const t = talk(), n = blanksFilled(t);
      return card({ kicker: isChristmasEve() ? 'Christmas Eve notes' : 'Sermon notes', ic: 'note', title: t.title, body: `${esc(t.series)} · ${esc(t.part)} · ${esc(pastor())}`,
        inner: `<p class="h-quote">${esc(t.bigIdea)}</p>${actions(cta('Open notes', { go: '/notes', icon: 'note' }), n ? `<span class="small muted">${n} of ${t.points.length} blanks filled</span>` : '')}` });
    },
    notesRecap() {
      const n = blanksFilled(SERMON), notes = SERMON.points.filter(p => (S.notes[p.id] || '').trim()).length, hl = S.highlights.filter(h => !h.block.startsWith('cg')).length;
      const summary = n || notes || hl ? `${n} of ${SERMON.points.length} blanks filled · ${notes} notes · ${hl} highlights` : 'Fill in the blanks you missed and read the transcript.';
      return card({ kicker: 'Your notes from Sunday', ic: 'note', title: SERMON.title, body: esc(summary),
        inner: `<div class="h-pill">${icon('check')} Transcript posted</div>${actions(cta('Open my notes', { go: '/notes' }), more('Share a clip', { go: '/clip' }))}` });
    },
    // Christmas at LifeChurch: every moment before Christmas Eve.
    christmas() {
      const c = campus(), days = xmasDays(c);
      const tonight = S.when === 'midweek' ? days.find(d => d.when === 'midweek') : null;
      const eve = days.find(d => d.when === 'christmaseve');
      const title = tonight ? `Christmas at LifeChurch tonight ${tonight.times[0]}` : S.when === 'midweek' && eve ? `Christmas at LifeChurch Thursday ${timesTx(eve.times)}` : CHRISTMAS.name;
      return `<article class="card h-card h-xcard"><div class="h-xart art-christmas"><div class="kicker">${esc(c.full)}</div><div class="ptitle">${esc(title)}</div></div>
        <div class="h-xbody"><div class="list h-list">${days.map(d => row({ icon: 'cal', title: d.day, sub: timesTx(d.times), right: d === tonight ? '<span class="tag tag-on">Tonight</span>' : '' , act: 'home.seat' })).join('')}</div>
        <p class="small muted h-body">${esc(CHRISTMAS.blurb)}</p>${hasKids() ? `<p class="tiny muted">${icon('kids', 'h-inl')} ${esc(CHRISTMAS.kids)}</p>` : ''}
        ${actions(cta('Invite a friend', { go: '/invite', icon: 'share' }), more('Save my seat', { act: 'home.seat' }))}</div></article>`;
    },
    cocoa() {
      const e = ev('x3'); if (!e) return '';
      const going = (S.rsvps || []).includes(e.id);
      return `<article class="card h-card h-xcard"><div class="h-xart art-lights"><div class="kicker">Today · both campuses</div><div class="ptitle">${esc(e.name)}</div></div>
        <div class="h-xbody"><p class="small muted h-body">${esc(e.when.replace(/^Sun, Dec 20 · /, 'Right '))}. Cocoa, cookies and a lights walk for the whole family. Bring a friend.</p>
        ${actions(going ? `<span class="h-pill">${icon('check')} You\u2019re in</span>` : more(e.action, { act: 'home.rsvp', arg: e.id }), more('Details', { go: `/connect/event/${e.id}` }))}</div></article>`;
    },
    announcements() {
      const list = annList();
      return `<section class="h-block"><div class="sec-h"><h2 class="h2">Announcements</h2>${more('All', { go: '/announcements' })}</div>
        <div class="hscroll">${list.map(a => `<button class="h-mini" data-go="/announcements"><div class="art art-${a.art}"></div>${annImg(a)}<span>${esc(a.title)}</span></button>`).join('')}</div></section>`;
    },
    connect() {
      // Personalized: the first two steps this person hasn't taken (connect.js decides which apply).
      const steps = (window.NEXT_STEPS ? NEXT_STEPS() : []).filter(x => !x.optional).slice(0, 2);
      if (!steps.length) return '';
      const ic = { sp: 'star', baptism: 'sparkle', wbs: 'book', moms: 'users', group: 'users', rooted: 'book', serve: 'hand' };
      return card({ kicker: 'Your next steps', ic: 'sparkle', title: 'Picked for you',
        body: steps[0].why,
        inner: `<div class="list h-list">${steps.map(x => row({ icon: ic[x.id] || 'star', title: x.title, sub: x.signed ? 'You\u2019re signed up' : x.care && NEXT_ME().kids ? careLine(x.care) : (x.when || x.why), go: '/connect/nextsteps' })).join('')}</div>${more('See all your next steps', { go: '/connect/nextsteps' })}` });
    },
    devo() {
      if (!window.devoToday) return '';
      const d = devoToday(), done = (S.devosRead || []).includes(d.id);
      return card({ kicker: 'Today\u2019s devotional', ic: 'book', title: d.title,
        inner: `<button class="h-devo" data-go="/devotional"><div class="dv-card"><img src="media/hero-worship.jpg" alt="" onerror="this.remove()"><div class="dv-ov"><div class="dv-k">LifeChurch</div><p class="dv-q">${esc(d.text.length > 140 ? d.text.slice(0, 137).replace(/\s\S*$/, '') + '\u2026' : d.text)}</p>${d.ref ? `<div class="dv-ref">${esc(d.ref)}</div>` : ''}</div></div></button>
          ${actions(done ? `<span class="h-pill">${icon('check')} Read today</span>` : more('Read it', { go: '/devotional' }), more('Listen in the car', { go: '/car' }))}` });
    },
    drive() {
      if (!persona().kids) return '';
      return card({ kicker: 'For the drive', ic: 'music', title: 'Questions for the car', body: `${esc(KIDS.map(k => k.first).join(" and "))}\u2019s questions about \u201c${esc(KIDS_LESSON.story)}\u201d, read aloud with time to answer. Plays on CarPlay or Android Auto.`,
        inner: more('Try it in the car', { go: '/car' }) });
    },
    prayer() {
      return card({ kicker: 'Prayer', ic: 'pray', title: 'How can we pray for you?',
        inner: `<div class="list h-list">${row({ icon: 'pray', title: 'Request prayer', sub: 'Private to the care team, or share on the wall', go: '/prayer' })}
          ${row({ icon: 'hand', title: 'Pray with someone after the service', sub: onCampus() ? PRAY_AFTER[S.campus] : 'Our prayer team is there after every service', go: '/prayer' })}
          ${feature('prayerwall') ? row({ icon: 'heart', title: 'Prayer wall', sub: 'Pray for others this Christmas', go: '/connect/prayerwall' }) : ''}</div>` });
    },
    events() {
      const tags = { parent: ['family'], youngadult: ['youngadult', 'adult'], older: ['senior', 'adult'], guest: ['guest', 'adult'], staff: ['adult', 'family'] }[S.persona];
      // Christmas services have their own card; drop events that are already over at this moment.
      const past = { x3: ['monday', 'midweek', 'christmaseve'], x4: ['christmaseve'] };
      const list = EVENTS.filter(e => !e.christmas && !(past[e.id] || []).includes(S.when) && (!e.campus || e.campus === S.campus) && e.tags.some(t => tags.includes(t)) && (!e.go || !e.go.includes('womens') || feature('wbs'))).slice(0, 3);
      return card({ kicker: 'Coming up for you', ic: 'cal', title: S.persona === 'parent' ? 'For your family' : 'Picked for you',
        inner: `<div class="list h-list">${list.map(e => row({ icon: 'cal', img: e.img, title: e.name, sub: e.when, go: e.go || `/connect/event/${e.id}`, right: e.campus ? campusTag(e.campus) : '' })).join('')}</div>${more('See all events', { go: '/connect/events' })}` });
    },
    hub() {
      if (!feature('hub') || !onCampus()) return '';
      const h = campus().hub;
      return card({ kicker: 'At the Hub', ic: 'info', title: h.where, body: esc(h.staffed),
        inner: `<ul class="h-ul">${hubToday().slice(0, 2).map(t => `<li>${esc(t)}</li>`).join('')}</ul>${more('What\u2019s at the Hub', { go: '/hub' })}` });
    },
    serve() {
      return card({ kicker: 'Serve on Christmas Eve', ic: 'hand', title: 'Help us welcome guests', inner: `<div class="list h-list">${SERVE_NEEDS[S.campus].map(n => row({ icon: 'hand', title: n.role, sub: n.when, go: '/connect/serve', right: n.urgent ? '<span class="tag tag-on">Urgent</span>' : '' })).join('')}</div>${more('All serving needs', { go: '/connect/serve' })}` });
    },
    imnew() {
      if (S.persona !== 'guest') return '';
      if (S.hImNew) return card({ kicker: 'Welcome', ic: 'check', title: 'Thanks for telling us you\u2019re here', body: `Your free gift is waiting at the Hub: ${esc(campus().hub.where.toLowerCase())}.`, inner: more('Find the Hub', { go: '/hub' }) });
      return card({ kicker: 'New here?', ic: 'sparkle', title: 'We\u2019re glad you\u2019re here', cls: 'accent',
        body: 'Tell us a little about you and pick up a free gift at the Hub. Someone from our welcome team will follow up.',
        inner: actions(cta('I\u2019m new', { act: 'home.imNew' })) });
    },
    times() {
      const c = campus();
      return card({ kicker: 'Service times', ic: 'clock', title: `Sundays ${c.services.join(' & ')}`, body: `${esc(c.full)}<br>${esc(c.address)}`,
        inner: actions(more('Get directions', { act: 'ext', arg: 'Maps directions' }), more(`${otherCampus().name} campus`, { go: '/more/campuses' })) });
    },
    firststeps() {
      const sp = ev('e8');
      return card({ kicker: 'Your first visit', ic: 'star', title: 'Make your first visit easy',
        inner: `<div class="list h-list">${row({ icon: 'pin', title: 'Plan your visit', sub: 'Where to park, what to expect', go: '/plan-visit' })}
          ${row({ icon: 'kids', title: 'Pre-register your kids', sub: 'Skip the welcome desk line', go: '/kids/preregister' })}
          ${row({ icon: 'star', title: sp.name, sub: `${sp.when} · lunch with our pastors`, go: '/connect/event/e8' })}</div>` });
    },
    kidsq() {
      if (!hasKids()) return '';
      const qi = S.when === 'monday' ? 0 : 2;
      const day = now().toLocaleDateString('en-US', { weekday: 'long' });
      return card({ kicker: `${day} question · ${KIDS_LESSON.story}`, ic: 'kids', title: now().getHours() < 12 ? 'Ask at breakfast' : 'Ask at dinner', cls: 'accent',
        inner: `<div class="h-qs">${KIDS.map(k => { const l = KIDS_LESSON[k.group]; return `<div class="h-q"><span class="tag">${esc(k.first)} · ${esc(k.grade)}</span><p>${esc(l.questions[qi])}</p></div>`; }).join('')}</div>
          <p class="small h-verse">${icon('book')} ${esc(KIDS_LESSON.elementary.verse)}</p>
          ${actions(cta('Open Sunday\u2019s recap', { go: '/kids/recap' }), more('Verse challenge', { go: '/kids/challenge' }))}` });
    },
    guide() {
      return card({ kicker: 'LifeGroup guide', ic: 'book', title: GROUP_GUIDE.title, body: esc(GROUP_GUIDE.note),
        inner: `<p class="small">Icebreaker: ${esc(GROUP_GUIDE.icebreaker)}</p>${more('Open the Christmas week guide', { go: '/connect/guide' })}` });
    },
    mygroup() {
      const g = myGroup(); if (!g) return '';
      return card({ kicker: 'Your LifeGroup', ic: 'users', title: g.name, body: `Usually ${esc(g.day)} · ${esc(g.time)} · ${esc(g.where)}`,
        inner: `<p class="small">${esc(GROUP_GUIDE.note)}</p>${actions(cta('Open the guide', { go: '/connect/guide' }), more('My group', { go: `/connect/group/${g.id}` }))}` });
    },
    wbs() {
      if (!feature('wbs') || S.persona === 'youngadult' || S.persona === 'guest') return '';
      const c = campus();
      return card({ kicker: `Women\u2019s Bible Study · ${c.wbs.day}s`, ic: 'book', title: `Starts ${c.wbs.starts} · sign up`,
        body: `${esc(WBS.study)} · ${esc(c.wbs.times)} · ${esc(c.wbs.room)}`,
        inner: `<p class="small h-verse">${icon('book')} Week 1: ${esc(wbsWeek().passage)}. Books at the Hub.</p>${more('Sign up', { go: '/connect/womens' })}` });
    },
    // Christmas Eve cards
    merry() {
      return card({ kicker: `From ${pastor()}`, ic: 'star', title: 'Merry Christmas', cls: 'h-merry',
        body: `However you\u2019re celebrating tonight, in the room at ${esc(campus().name)} or around your living room, we\u2019re so glad you\u2019re with us. Jesus came for you.` });
    },
    candle() {
      const here = onCampus();
      return card({ kicker: 'Candlelight', ic: 'flame', title: here ? 'We\u2019ll light candles together' : 'Light a candle at home',
        body: here ? 'Ushers hand out candles as you come in. We light them during \u201cSilent Night\u201d at the end of the service. Kids hold a battery candle.' : 'Grab a candle (or a phone flashlight). We\u2019ll light them together during \u201cSilent Night\u201d at the end of the stream.' });
    },
    offering() {
      if (!feature('giving')) return '';
      return card({ kicker: 'Christmas Offering', ic: 'give', title: 'Give a gift that stays local', body: esc(CHRISTMAS.offering),
        inner: actions(more('Give to the Christmas Offering', { go: '/give' }), more('Where it goes', { go: '/give/impact' })) });
    },
    nextSunday() {
      const c = campus();
      return card({ kicker: 'Next Sunday', ic: 'cal', title: `${CHRISTMAS.nextSunday} · ${c.services.join(' & ')}`,
        body: `${esc(c.full)}. ${esc(CHRISTMAS.closed)}`,
        inner: more('Plan your visit', { go: '/plan-visit' }) });
    },
    streak() {
      if (!feature('streaks')) return '';
      const n = S.streak;
      return card({ kicker: 'Notes streak', ic: 'flame', title: `${n} weeks in a row`,
        inner: `<div class="h-dots">${Array.from({ length: 6 }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div><p class="small muted">${n >= 4 ? 'You earned the 4-week badge.' : `${4 - n} more ${4 - n === 1 ? 'week' : 'weeks'} to your 4-week badge.`}</p>${more('Streaks and badges', { go: '/more/streaks' })}` });
    },
    surge() {
      if (!feature('surge')) return '';
      const c = campus(), d = SURGE.days[c.surge.demoDay - 1];
      return `<article class="h-live"><button class="photo tall h-surge" data-go="/surge"><div class="art art-surge"></div><div class="ov"><div class="kicker">${esc(SURGE.theme)}</div><div class="ptitle">Night ${d.day} recap is ready</div><div class="pbody">${esc(d.story)}: ${esc(d.bigIdea)}<br>${esc(c.name)} · ${esc(c.surge.dates)}</div></div></button>
        <div class="h-q"><span class="tag">Ride home question</span><p>${esc(d.question)}</p></div>
        ${actions(cta(`Open night ${d.day}`, { go: `/surge/day/${d.day}` }), more('Surge hub', { go: '/surge' }))}</article>`;
    },
    // Song requests and the Christmas Eve carol vote (worship.js). Vote card: Sunday and Monday, while voting is open.
    songVote() {
      if (!feature('songs') || !window.WORSHIP || WORSHIP.voteState() !== 'open') return '';
      const W = WORSHIP, v = W.myVotes(), t = W.tally().slice(0, 3), max = t[0].n;
      const top = `<div class="w-hc-top">${t.map(x => `<div><i style="width:${Math.round(x.n / max * 38)}%"></i><span>${esc(W.song(x.id).title)}</span></div>`).join('')}</div>`;
      return card({ kicker: 'Christmas Eve carols', ic: 'music', title: v.length ? `You picked ${v.length} of 3` : 'Pick the carols for Christmas Eve',
        body: v.length ? `Here\u2019s the top three so far. Voting closes ${esc(SONG_VOTE.closes)}.` : `${W.voters().toLocaleString('en-US')} people have voted. The top three are sung at every Christmas Eve service. Closes ${esc(SONG_VOTE.closes)}.`,
        inner: (v.length ? top : '') + actions(cta(v.length ? 'See the results' : 'Vote now', { go: '/worship', icon: 'music' }), more('Request a song', { go: '/worship' })) });
    },
    // Today's songs on Sunday, with a way to request one.
    songSet() {
      if (!feature('songs')) return '';
      return card({ kicker: 'Today\u2019s songs', ic: 'music', title: SONGS.find(x => x.id === SET_TODAY[0].song).title + ' and 4 more',
        inner: `<ol class="w-hc-set">${SET_TODAY.map(x => `<li>${esc(SONGS.find(s => s.id === x.song).title)}${x.requests ? `<b>${x.requests} requests</b>` : ''}</li>`).join('')}</ol>${actions(more('Request a song', { go: '/worship' }))}` });
    },
    // After voting closes: the result, and whether this person's picks made it.
    songResult() {
      if (!feature('songs') || !window.WORSHIP || WORSHIP.voteState() !== 'closed') return '';
      const W = WORSHIP, top = W.topPicks(), mine = W.myVotes().filter(id => top.includes(id));
      return card({ kicker: 'Christmas Eve carols', ic: 'music', title: 'The carols are in',
        body: `${mine.length ? `${mine.length === 1 ? 'Your pick made it' : `${mine.length} of your picks made it`}. ` : ''}${W.voters().toLocaleString('en-US')} people voted. On Christmas Eve we\u2019ll sing ${top.map(id => esc(W.song(id).title)).join(', ')}.`,
        inner: actions(more('See the results', { go: '/worship' })) });
    },
    songEve() {
      if (!feature('songs') || !window.WORSHIP) return '';
      const W = WORSHIP, set = W.eveSet(), v = W.myVotes();
      return card({ kicker: 'Tonight\u2019s carols', ic: 'music', title: 'Picked by the church',
        inner: `<ol class="w-hc-set">${set.map(id => `<li>${esc(W.song(id).title)}${v.includes(id) ? '<b>Your pick</b>' : id === 'silent' ? '<b>Candlelight</b>' : ''}</li>`).join('')}</ol>${actions(more('All songs and requests', { go: '/worship' }))}` });
    },
    surgeServe() {
      if (!feature('surge')) return '';
      return card({ kicker: `Surge · ${campus().name}`, ic: 'hand', title: 'Surge needs crew for tomorrow night', body: `${esc(campus().surge.nights)}. Snack team and crew leaders still needed. Background check required.`, inner: more('I can help', { go: '/connect/serve' }) });
    },
  };
  function pickupCard(ins, extra = '') {
    const ci = S.checkins[ins[0].id]; const missing = KIDS.filter(k => !S.checkins[k.id] && (!isChristmasEve() || k.group !== 'elementary'));
    const other = ci.campus && ci.campus !== S.campus ? ` at ${CAMPUSES[ci.campus].name}` : '';
    return card({ kicker: `Checked in${other}${ci.service ? ` · ${ci.service}` : ''}`, ic: 'check', title: 'Pickup code', cls: 'accent',
      inner: `<div class="h-code" aria-label="Pickup code ${attr(ci.code)}">${esc(ci.code)}</div>
        <div class="h-kids">${ins.map(k => `<div><b>${esc(k.first)}</b><span>${esc(S.checkins[k.id].room)}</span></div>`).join('')}</div>${extra}
        ${actions(cta('Show pickup pass', { go: '/kids/pass', icon: 'qr' }), missing.length ? more(`Check in ${missing.map(k => k.first).join(' and ')} too`, { go: '/kids/checkin' }) : '')}` });
  }

  function homePlan() {
    const p = S.persona, w = S.when, out = [];
    const add = (...k) => k.forEach(x => { if (!out.includes(x)) out.push(x); });
    if (p === 'staff') add('staff');
    if (w === 'sunday') {
      if (onCampus()) {
        if (p === 'parent') add('checkin');
        if (p === 'guest') add('imnew');
        if (p === 'older') add('notes', 'prayer');
        add('notes', 'songSet', 'christmas', 'songVote', 'cocoa', 'announcements', 'hub', 'prayer', 'events', 'connect', 'serve');
      } else {
        add('live');
        if (p === 'guest') add('imnew');
        if (p === 'older') add('notes', 'prayer');
        add('notes', 'christmas', 'songVote', 'cocoa', 'announcements', 'prayer', 'events', 'connect', 'serve');
      }
      return out;
    }
    if (w === 'christmaseve') {
      if (onCampus()) {
        if (p === 'parent') add('eveKids');
        if (p === 'guest') add('imnew');
        add('merry', 'notes', 'candle', 'songEve', 'offering', 'hub', 'prayer', 'nextSunday');
      } else {
        add('live', 'merry', 'notes', 'candle', 'songEve', 'offering', 'prayer', 'nextSunday');
      }
      return out;
    }
    if (p === 'guest') add('imnew', w === 'surge' ? 'times' : 'christmas', 'times', 'firststeps');
    if (w === 'surge' && p !== 'guest') add(p === 'parent' && feature('surge') ? 'surge' : 'surgeServe');
    if (w === 'monday' || w === 'midweek') add('christmas', w === 'monday' ? 'songVote' : 'songResult');
    if (p === 'older') add('replay', 'notesRecap', 'prayer', 'events');
    if (p === 'youngadult') add('mygroup', 'events', 'serve');
    if (w === 'monday' || w === 'midweek' || w === 'surge') add('devo');
    if ((w === 'monday' || w === 'midweek') && p === 'parent') add('drive');
    if (w === 'monday') add('kidsq', 'christmas', 'notesRecap', 'guide', 'streak', 'replay');
    if (w === 'midweek') add('kidsq', 'serve', 'mygroup', 'wbs', 'notesRecap');
    if (w === 'surge') add('notesRecap', 'events', 'replay');
    add('events', 'connect');
    return out;
  }

  route('/home', screen(() => {
    let cards = homePlan().map(k => CARDS[k]()).filter(Boolean);
    if (S.simple) cards = cards.slice(0, 3);
    const where = isServiceDay() ? `<div class="h-where"><div class="seg" role="group" aria-label="Where are you ${isSunday() ? 'this Sunday' : 'on Christmas Eve'}?"><button class="${S.where === 'campus' ? 'on' : ''}" aria-pressed="${S.where === 'campus'}" data-act="setWhere" data-arg="campus">${icon('pin')} Here</button><button class="${S.where === 'home' ? 'on' : ''}" aria-pressed="${S.where === 'home'}" data-act="setWhere" data-arg="home">${icon('home')} At home</button></div></div>` : '';
    return {
      html: `${hero()}${where}${shortcuts()}<div class="h-feed">${cards.join('')}</div>${S.simple ? `<p class="tiny muted center h-simple">Simple mode shows the top 3 cards. Turn it off in Settings.</p>` : ''}`,
      after: scr => { startHeroVideo(scr); liveTicker(); },
    };
  }));

  act('home.remind', () => { const t = liveState().start || serviceTimes()[0]; toast(t ? `We\u2019ll remind you 10 minutes before ${fmtTime(t)}` : 'We\u2019ll remind you before the next service'); });
  // Save my seat for Christmas at LifeChurch (RSVP to the matching event).
  act('home.seat', () => sheet(`<h3 class="h3">Save my seat</h3><p class="small muted">${esc(CHRISTMAS.name)} at ${esc(campus().name)}. We\u2019ll send a reminder and save you a spot.</p>
    <div class="list">${campus().christmas.filter(x => !(isChristmasEve() && x.when === 'midweek')).map((x, i) => row({ icon: 'cal', title: `${x.day} · ${x.time}`, sub: x.when === 'midweek' ? 'Wednesday night service' : 'Christmas Eve', act: 'home.seatPick', arg: `${x.when === 'midweek' ? 'x1' : 'x2'}|${x.day} · ${x.time}` })).join('')}</div>`));
  act('home.seatPick', arg => {
    const [id, label] = arg.split('|'); closeSheet();
    const r = S.rsvps || []; if (!r.includes(id)) S.rsvps = r.concat(id);
    save(); toast(`Seat saved: ${label}. Invite someone to sit with you!`);
  });
  act('home.rsvp', id => { const r = S.rsvps || []; if (!r.includes(id)) set({ rsvps: r.concat(id) }); toast(`You\u2019re in: ${ev(id)?.name || 'event'}`); });
  act('home.imNew', () => sheet(`<h3 class="h3">I\u2019m new</h3><p class="small muted">Takes 20 seconds. We\u2019ll have a free gift for you at the Hub.</p>
    <label class="field"><span>Name</span><input class="input" autocomplete="name" placeholder="First and last name"></label>
    <label class="field"><span>Email or phone</span><input class="input" placeholder="So our welcome team can say hi"></label>
    <label class="field"><span>How did you hear about us?</span><select class="select"><option>A friend invited me</option><option>Instagram or Facebook</option><option>Drove by</option><option>Google</option><option>Other</option></select></label>
    <label class="h-check"><input type="checkbox"> I have kids (we\u2019ll help you pre-register)</label>
    ${btn('Send', { act: 'home.imNewSend', cls: 'block' })}`));
  act('home.imNewSend', () => { closeSheet(); set({ hImNew: true }); toast('Thanks! Your free gift is waiting at the Hub'); });

  /* ---------- Inbox ---------- */
  function inboxItems() {
    const p = S.persona, c = campus(), items = [];
    const push = (ic, title, body, time, go, extra = {}) => items.push(Object.assign({ ic, title, body, time, go }, extra));
    // Song requests: a request the worship team planned, and the carol results after voting closes.
    if (feature('songs') && window.WORSHIP) {
      const pl = WORSHIP.planned(), mineP = WORSHIP.myRequests().filter(r => pl[r.id]);
      mineP.forEach(r => push('music', 'Your song request made the set', `${WORSHIP.song(r.song).title} is planned for ${pl[r.id]} at ${c.name}. Thanks for asking.`, 'Just now', '/worship'));
      if (WORSHIP.voteState() === 'closed' && S.when === 'midweek') push('music', 'The Christmas Eve carols are in', `${WORSHIP.topPicks().map(id => WORSHIP.song(id).title).join(', ')}. See how the vote went.`, 'Tue 12:05 PM', '/worship');
    }
    const days = xmasDays(c), xmasTx = days.map(d => `${d.day.replace(/^\w+, /, '')} ${timesTx(d.times)}`).join(' · ');
    const reminder = (time) => push('star', `${CHRISTMAS.name} at ${c.name}`, `${xmasTx}. Invite someone to sit with you.`, time, '/invite');
    if (S.when === 'sunday' || S.when === 'christmaseve') {
      const eve = isChristmasEve();
      const remindAt = new Date(serviceTimes()[0].getTime() - 10 * 60000);
      const due = now() >= remindAt;
      push('play', eve ? 'Christmas Eve stream starts in 10 minutes' : 'We\u2019re live in 10 minutes', eve ? `${talk().title}, part 4 of ${SERIES.name}. Grab a candle and tap to join.` : `${SERMON.series}: ${SERMON.title}. Tap to join the stream.`, due ? fmtTime(remindAt) : `Scheduled ${fmtTime(remindAt)}`, '/live', { sched: !due });
      if (p === 'parent' && feature('checkin')) {
        if (eve) push('qr', 'Nursery and preschool check-in is open', `Check in ${KIDS.filter(k => k.group !== 'elementary').map(k => k.first).join(' and ')} from home. Kids 5 and up sit with you tonight.`, '12:00 PM', '/kids/checkin');
        else push('qr', 'Pre-check-in is open for tomorrow', `Check in ${kidNames()} from home and skip the line.`, 'Sat 6:00 PM', '/kids/checkin');
      }
      if (p === 'guest') push('pin', eve ? 'See you tonight?' : 'See you Sunday?', `Here\u2019s where to park and what to expect at ${c.name}.`, eve ? '10:00 AM' : 'Sat 10:00 AM', '/plan-visit');
      if (eve) {
        if (feature('giving')) push('give', 'Christmas Offering', CHRISTMAS.offering, '9:00 AM', '/give');
        push('info', 'Church offices are closed', CHRISTMAS.closed, '8:00 AM', '/home');
      } else {
        const e = ev('x3');
        push('cal', 'This Sunday at LifeChurch', `${SERMON.series} part 3, then ${e.name} after the 10:45.`, 'Fri 4:00 PM', '/home');
        reminder('Fri 9:00 AM');
      }
    }
    if (S.when === 'monday') {
      if (feature('songs') && !(S.songVotes || []).length) push('music', 'Pick the carols for Christmas Eve', `Voting closes ${SONG_VOTE.closes}. ${SONG_VOTE.voters.toLocaleString('en-US')} people have voted so far.`, '8:00 AM', '/worship');
      if (p === 'parent') push('kids', 'Question of the day', `${KIDS_LESSON.preschool.questions[0]} Plus Mia and Eli\u2019s memory verse.`, '7:15 AM', '/kids/recap');
      push('note', 'Your notes and highlights from Sunday', `${SERMON.title}. The transcript is posted too.`, '7:00 AM', '/notes');
      reminder('7:00 AM');
      if (p === 'parent') push('kids', `Here\u2019s what ${kidNames()} learned yesterday`, `${KIDS_LESSON.story}: ${KIDS_LESSON.preschool.bigIdea}`, 'Sun 12:20 PM', '/kids/recap');
      if (p === 'older') push('play', 'Missed Sunday? Watch the replay', SERMON.title, 'Sun 2:00 PM', '/watch');
    }
    if (S.when === 'midweek') {
      const tonight = days.find(d => d.when === 'midweek'), eve = days.find(d => d.when === 'christmaseve');
      if (tonight) push('star', `${CHRISTMAS.name} is tonight`, `${c.name} at ${tonight.times[0]}. Christmas Eve is tomorrow at ${timesTx(eve.times)}.`, '12:00 PM', '/home');
      else push('star', `See you Thursday at ${c.name}`, `${CHRISTMAS.name}, Christmas Eve at ${timesTx(eve.times)}. Invite someone to sit with you.`, '12:00 PM', '/invite');
      if (p === 'parent') push('kids', 'Question of the day', KIDS_LESSON.elementary.questions[2], '7:15 AM', '/kids/recap');
      push('hand', `Christmas Eve volunteers needed at ${c.name}`, SERVE_NEEDS[c.id].slice(0, 2).map(n => n.role).join(', ') + '.', '10:00 AM', '/connect/serve');
      push('info', 'Church offices close tomorrow', CHRISTMAS.closed, '9:00 AM', '/home');
      if (feature('wbs') && p !== 'youngadult') push('book', 'Women\u2019s Bible Study sign-up is open', `${WBS.study} starts ${c.wbs.starts} at ${c.name}: ${c.wbs.times}.`, 'Tue 9:00 AM', '/connect/womens');
      push('users', 'Christmas week guide is ready', GROUP_GUIDE.note, 'Mon 9:00 AM', '/connect/guide');
    }
    if (S.when === 'surge') {
      const d = SURGE.days[c.surge.demoDay - 1];
      if (p === 'parent' && feature('surge')) {
        push('sparkle', `Night ${d.day} recap is ready`, `${d.story}: ${d.bigIdea}`, '8:30 PM', `/surge/day/${d.day}`);
        push('sparkle', 'Tonight at Surge', `${d.story}. Doors open at 5:45 PM.`, '7:15 AM', '/surge');
        push('sparkle', 'Night 1 recap is ready', `${SURGE.days[0].story}: ${SURGE.days[0].bigIdea}`, 'Mon 8:30 PM', '/surge/day/1');
      } else if (feature('surge')) push('hand', 'Surge needs crew for tomorrow night', 'Snack team and crew leaders.', '12:00 PM', '/connect/serve');
      push('note', 'Your notes from Sunday', 'Revisit one highlight this week.', 'Mon 7:00 AM', '/notes');
    }
    if (isStaff()) {
      const q = PRAYER_QUEUE.filter(x => x.campus === S.campus).length;
      items.unshift({ ic: 'pray', title: `${q} prayer requests waiting`, body: `${c.name} care team queue`, time: 'Now', go: '/staff/prayer' });
      if (!S.notesApproved) items.splice(1, 0, { ic: 'check', title: 'Approve AI-drafted Christmas Eve notes', body: 'Drafted from the message slides. Review before Wednesday night.', time: 'Today', go: '/staff/import' });
    }
    return items;
  }
  route('/inbox', screen(() => {
    const unread = !S.inboxRead;
    S.inboxRead = true; save();
    const items = inboxItems();
    return {
      title: 'Notifications', tab: 'home',
      html: `<div class="sec"><p class="small muted">Every notification is kept here, so nothing is lost if you swipe it away.</p>
        <div class="list">${items.map((n, i) => `<button class="li h-note ${unread && i < 2 && !n.sched ? 'h-unread' : ''} ${n.sched ? 'h-sched' : ''}" data-go="${attr(n.go)}"><span class="li-ic">${icon(n.ic)}</span><span class="li-tx"><span class="li-t">${esc(n.title)}</span><span class="li-s">${esc(n.body)}</span><span class="tiny muted">${esc(n.time)}</span></span>${icon('chev', 'li-chev')}</button>`).join('')}</div>
        <div class="h-acts">${more('Notification settings', { go: '/more/settings' })}</div></div>`,
    };
  }));

  /* ---------- Watch ---------- */
  let watchQuery = '';
  const msgRow = (m, sub) => `<button class="h-msg" data-go="/watch/message/${attr(m.id)}"><span class="h-thumb"><img src="${attr(yt(m.id))}" alt="" loading="lazy" onerror="this.remove()"><i>${esc(m.len)}</i></span><span class="h-msg-tx"><span class="h-msg-t">${esc(m.title)}</span><span class="tiny muted">${esc(sub)}</span></span></button>`;
  // Series parts with a YouTube video, shaped like PAST_MESSAGES entries.
  const seriesMsgs = () => SERIES.parts.filter(p => p.yt).map(p => ({ id: p.yt, series: SERIES.name, title: p.title, speaker: p.speaker, len: p.len, n: p.n, date: p.date }));
  function msgsHtml() {
    const q = watchQuery.trim().toLowerCase();
    const list = PAST_MESSAGES.filter(m => !q || `${m.title} ${m.series} ${m.speaker}`.toLowerCase().includes(q));
    if (!list.length) return `<div class="empty">No messages match “${esc(watchQuery)}”.</div>`;
    return list.map(m => msgRow(m, `${m.series} · ${m.speaker}`)).join('');
  }
  function seriesHtml() {
    const eve = isChristmasEve();
    return SERIES.parts.map(p => {
      if (p.yt) return msgRow({ id: p.yt, title: `Part ${p.n}: ${p.title}`, len: p.len }, `${p.date} · ${p.speaker}`);
      const now3 = p.current && !eve, now4 = p.n === 4 && eve;
      const sub = p.current ? (isSunday() ? 'Today · notes ready' : `${p.date} · replay and notes`)
        : p.n === 4 ? (eve ? `Tonight · live at ${timesTx(serviceTimes().map(fmtTime))}` : `${p.date} · ${timesTx(xmasDays().find(d => d.when === 'christmaseve').times)}`) : p.date;
      const target = p.current ? (isSunday() ? 'data-go="/live"' : eve ? 'data-act="home.yt3"' : 'data-go="/live"') : eve ? 'data-go="/live"' : 'data-act="home.part"';
      return `<button class="h-msg ${now3 || now4 ? 'h-msg-on' : ''}" ${target} data-arg="${p.n}"><span class="h-thumb"><span class="art art-christmas h-xsky"></span><span class="h-thumb-n">${p.n}</span>${now3 || now4 ? `<i>${liveState().status === 'live' ? 'Live' : isChristmasEve() ? 'Tonight' : isSunday() ? 'Today' : 'New'}</i>` : ''}</span><span class="h-msg-tx"><span class="h-msg-t">Part ${p.n}: ${esc(p.title)}</span><span class="tiny muted">${esc(sub)}</span></span></button>`;
    }).join('');
  }
  route('/watch', screen(() => {
    const ls = liveState(), t = talk();
    const liveTitle = ls.status === 'live' ? 'We\u2019re live now' : ls.status === 'soon' ? `${isChristmasEve() ? 'Christmas Eve live' : 'Live'} at ${fmtTime(ls.start)}` : isSunday() ? 'Today\u2019s replay' : 'Sunday\u2019s replay';
    return {
      html: `<div class="sec"><h1 class="h1">Watch</h1>
        <button class="photo h-live-ph" data-go="/live"><div class="art art-christmas"></div><div class="ov">${liveLabel(ls)}<div class="kicker">${esc(liveTitle)}</div><div class="ptitle">${esc(t.title)}</div><div class="pbody">${esc(t.series)} · ${esc(t.part)} · ${esc(pastor())}</div></div></button>
        ${actions(cta(ls.status === 'replay' ? 'Watch the replay' : 'Join live', { go: '/live', icon: 'play' }), more(isChristmasEve() ? 'Christmas Eve notes' : 'Sermon notes', { go: '/notes' }))}</div>
        ${section('Current series', `<div class="h-series art-christmas"><div class="kicker">Series · ${SERIES.parts.length} parts · Advent 2026</div><div class="ptitle">${esc(SERIES.name)}</div></div><div class="h-msgs h-serlist">${seriesHtml()}</div>`)}
        ${section('', `<div class="list">${row({ icon: 'book', title: 'Today\u2019s devotional', sub: window.devoToday ? devoToday().title : '', go: '/devotional' })}${row({ icon: 'users', title: 'Devotionals and Thanksgiving 18', sub: 'Short reflections and staff videos', go: '/devotionals' })}</div>`)}
        ${window.playlistShelf ? section('Playlists', playlistShelf(), { right: more('All', { go: '/playlists' }) }) : ''}
        ${section('', `<div class="list">${row({ icon: 'play', title: 'In the car', sub: 'Preview the app on CarPlay and Android Auto', go: '/car' })}</div>`)}
        ${feature('songs') ? section('', `<div class="list">${row({ icon: 'music', title: WORSHIP && WORSHIP.voteState() === 'open' ? 'Pick the carols for Christmas Eve' : 'Request a song', sub: 'Song requests, the carol vote and this week\u2019s songs', go: '/worship' })}</div>`) : ''}
        ${section('Past messages', `<label class="h-search">${icon('search')}<input class="input" type="search" placeholder="Search messages, series, speakers" value="${attr(watchQuery)}" data-input="home.search" aria-label="Search past messages"></label><div id="hMsgs" class="h-msgs">${msgsHtml()}</div>`, { right: `<span class="tiny muted">YouTube</span>` })}`,
      after: () => liveTicker(),
    };
  }));
  onInput('home.search', el => { watchQuery = el.value; const m = document.getElementById('hMsgs'); if (m) m.innerHTML = msgsHtml(); });
  act('home.part', () => { const d = xmasDays().find(x => x.when === 'christmaseve'); toast(`Part 4 is Christmas Eve: ${d.day}, ${timesTx(d.times)}, and live online`); });
  act('home.yt3', () => toast(`Part 3 replay: posted Sunday afternoon (sample: no video yet)`));

  route('/watch/message/:id', screen(({ id }) => {
    const ser = seriesMsgs();
    const m = PAST_MESSAGES.find(x => x.id === id) || ser.find(x => x.id === id);
    if (!m) return { title: 'Message', tab: 'watch', html: `<div class="empty">Message not found.</div>` };
    const inSeries = m.series === SERIES.name;
    const same = (inSeries ? ser : PAST_MESSAGES.filter(x => x.series === m.series)).filter(x => x.id !== m.id);
    return {
      title: m.series, tab: 'watch',
      html: `<button class="h-player" data-act="home.yt" data-arg="${attr(m.id)}" aria-label="Play on YouTube"><img src="${attr(yt(m.id))}" alt="" onerror="this.remove()"><span class="h-play">${icon('play')}</span></button>
        <div class="sec"><div class="kicker">${esc(m.series)}${inSeries ? ` · Part ${m.n} of ${SERIES.parts.length}` : ''}</div><h1 class="h1">${esc(m.title)}</h1><p class="muted small">${esc(m.speaker)} · ${esc(m.len)}${inSeries ? ` · ${esc(m.date)}` : ''}</p>
        ${actions(cta('Watch on YouTube', { act: 'home.yt', arg: m.id, icon: 'play' }), inSeries ? more('The whole series', { go: '/watch' }) : more('Share a clip', { go: '/clip' }))}</div>
        ${same.length ? section(`More from ${m.series}`, `<div class="h-msgs">${same.map(x => msgRow(x, x.speaker)).join('')}</div>`) : ''}`,
    };
  }));
  act('home.yt', id => { toast('Opening on YouTube'); window.open(`https://www.youtube.com/watch?v=${encodeURIComponent(id)}`, '_blank', 'noopener'); });

  /* ---------- Join live ---------- */
  // Live chat: a few seeded lines for the moment, plus what you type.
  const CHAT = {
    sunday: [
      { who: 'Sam · Online host', host: true, text: 'Welcome in, church, and happy fourth Sunday of Advent! Where are you watching from?' },
      { who: 'Ruth H.', text: 'Good morning from Spanish Springs! Cocoa in hand.' },
      { who: 'Marcus T.', text: 'Watching from Carson City with the kids today.' },
      { who: 'Sam · Online host', host: true, text: 'So glad you\u2019re here. Need prayer? Tap Prayer below and our care team will reach out.' },
    ],
    christmaseve: [
      { who: 'Sam · Online host', host: true, text: 'Merry Christmas, LifeChurch family! Where are you watching from tonight?' },
      { who: 'Ruth H.', text: 'Merry Christmas from Spanish Springs! Candles ready.' },
      { who: 'Kelly M.', text: 'Watching with my family in Boise this year. Miss you all!' },
      { who: 'Marcus T.', text: 'Kids are in their Christmas pajamas already.' },
      { who: 'Sam · Online host', host: true, text: 'Grab a candle or a phone flashlight for \u201cSilent Night\u201d at the end. Need prayer tonight? Tap Prayer below.' },
    ],
    replay: [
      { who: 'Sam · Online host', host: true, text: 'Thanks for watching The Carol. Christmas at LifeChurch is this week. Who are you inviting?' },
      { who: 'Ruth H.', text: 'Bringing my neighbor on Christmas Eve!' },
    ],
  };
  const myChat = [];
  let hostReplied = false;
  const chatList = () => (CHAT[S.when] || CHAT.replay).concat(myChat);
  const chatHtml = () => chatList().map(m => `<div class="h-msgline ${m.host ? 'host' : ''} ${m.me ? 'me' : ''}"><b>${esc(m.who)}</b> ${esc(m.text)}</div>`).join('');
  route('/live', screen(() => {
    const ls = liveState(), t = talk(), eve = isChristmasEve();
    if (ls.status === 'live') markTask('live');
    const over = ls.status === 'soon'
      ? `<div class="h-pl-mid"><div class="kicker">${eve ? 'Christmas Eve service' : 'Next service'}</div><div class="h-big" data-h-count>${fmtCountdown(ls.ms)}</div><div class="small">Starts ${fmtTime(ls.start)}</div></div>`
      : ls.status === 'live' ? `<div class="h-pl-top"><span class="badge live">Live</span><span class="tiny">${esc(S.campus === 'reno' ? 'LifeChurch Reno' : 'From LifeChurch Reno')}</span></div><div class="h-pl-mid"><span class="h-play">${icon('play')}</span></div><div class="h-pl-bar"><i></i></div>`
        : `<div class="h-pl-top"><span class="badge">Replay</span></div><div class="h-pl-mid"><span class="h-play">${icon('play')}</span></div>`;
    const showSkip = ls.status !== 'live';
    return {
      title: 'Join live', tab: 'watch',
      html: `<div class="h-player h-live-player"><div class="art art-christmas"></div><div class="h-pl-ov">${over}</div></div>
        <div class="h-cast"><span class="small muted">${esc(eve ? CHRISTMAS.stream : campus().online)}</span><span><button data-act="home.cast" data-arg="AirPlay" aria-label="AirPlay">${icon('tv')}</button><button data-act="home.cast" data-arg="Chromecast" aria-label="Chromecast">${icon('globe')}</button><button data-act="home.cast" data-arg="Picture in picture" aria-label="Picture in picture">${icon('share')}</button></span></div>
        <div class="sec"><div class="kicker">${eve ? 'Christmas Eve · ' : ''}${esc(t.series)} · ${esc(t.part)}</div><h1 class="h1">${esc(t.title)}</h1><p class="small muted">${esc(pastor())} · ${esc(t.main)}</p>
        ${eve ? `<p class="small h-verse">${icon('flame')} Candlelight during \u201cSilent Night\u201d at the end. Grab a candle or a phone flashlight.</p>` : ''}
        <div class="h-tri"><button class="btn ghost" data-go="/notes">${icon('note')}<span>Notes</span></button>${feature('giving') ? `<button class="btn ghost" data-go="/give">${icon('give')}<span>Give</span></button>` : ''}<button class="btn ghost" data-go="/prayer">${icon('pray')}<span>Prayer</span></button></div>
        ${ls.status === 'soon' ? actions(cta('Remind me 10 min before', { act: 'home.remind', cls: 'block' })) : ''}
        ${showSkip ? `<div class="h-demo">${icon('clock')}<span class="small">Demo only</span>${more('Skip to live', { act: 'home.skipLive' })}</div>` : ''}</div>
        ${section('Live chat', `<div class="h-chat" id="hChat">${chatHtml()}</div><div class="h-chatin"><input class="input" id="hChatIn" placeholder="Say hi to the online host" aria-label="Chat message" maxlength="200"><button class="btn sm ghost" data-act="home.chatSend">Send</button></div><p class="tiny muted">Chat is hosted by our online team. Prayer requests go to the care team.</p>`)}`,
      after: el => {
        liveTicker();
        const c = el.querySelector('#hChat'); if (c) c.scrollTop = c.scrollHeight;
        const i = el.querySelector('#hChatIn'); if (i) i.addEventListener('keydown', e => { if (e.key === 'Enter') ACTIONS['home.chatSend'](); });
      },
    };
  }));
  act('home.cast', what => toast(`${what}: would send the stream to your TV or a floating window`));
  act('home.skipLive', () => {
    if (!isServiceDay()) { S.when = 'sunday'; S.clockOffset = 0; }
    const ls = liveState();
    const start = ls.status === 'soon' ? ls.start : serviceTimes()[0];
    const offset = S.clockOffset + (start.getTime() + 2 * 60000 - now().getTime());
    set({ when: S.when, clockOffset: offset });
    toast('Demo: jumped to the start of the service');
  });
  act('home.chatSend', () => {
    const i = document.getElementById('hChatIn'); if (!i || !i.value.trim()) return;
    myChat.push({ who: 'You', me: true, text: i.value.trim() }); i.value = '';
    const c = document.getElementById('hChat'); c.innerHTML = chatHtml(); c.scrollTop = c.scrollHeight;
    if (!hostReplied) {
      hostReplied = true;
      setTimeout(() => { myChat.push({ who: 'Sam · Online host', host: true, text: `${isChristmasEve() ? 'Merry Christmas' : 'Hey'} ${persona().first}, glad you\u2019re with us!` }); const el = document.getElementById('hChat'); if (el) { el.innerHTML = chatHtml(); el.scrollTop = el.scrollHeight; } }, 1500);
    }
  });

  /* ---------- Sermon notes ---------- */
  const openScrip = new Set();
  const BLOCK_TEXT = {};
  let pendingHl = null;
  function hlInner(block) {
    const text = BLOCK_TEXT[block] || '';
    const rs = S.highlights.filter(h => h.block === block).sort((a, b) => a.start - b.start);
    let out = '', pos = 0;
    for (const h of rs) {
      if (h.start < pos || h.end > text.length) continue;
      out += esc(text.slice(pos, h.start)) + `<mark class="h-mk h-c-${attr(h.color)}" data-act="home.hlTap" data-arg="${attr(block)}|${h.start}">${esc(text.slice(h.start, h.end))}</mark>`;
      pos = h.end;
    }
    return out + esc(text.slice(pos));
  }
  function hlBlock(block, text, cls = '') { BLOCK_TEXT[block] = text; return `<div class="h-hl ${cls}" data-block="${attr(block)}">${hlInner(block)}</div>`; }
  function refreshBlock(block) { const b = document.querySelector(`.h-hl[data-block="${block}"]`); if (b) b.innerHTML = hlInner(block); }

  function pointHtml(p, i) {
    const ok = blankOk(p), open = openScrip.has(p.id);
    const w = Math.max(6, p.blank.length * 0.62 + 1.2);
    return `<section class="h-pt" id="pt-${p.id}">
      <div class="h-pt-n">${i + 1}</div>
      <p class="h-fill">${esc(p.lead)} <span class="h-blank ${ok ? 'ok' : ''}"><input data-input="home.blank" data-id="${p.id}" value="${attr(S.blanks[p.id] || '')}" style="width:${w}em" aria-label="Fill in the blank for point ${i + 1}" autocomplete="off" autocapitalize="off" spellcheck="false">${icon('check')}</span>${esc(p.tail)}</p>
      <div class="h-pt-acts">${ok ? '' : `<button class="h-reveal" data-act="home.reveal" data-arg="${p.id}">Reveal</button>`}</div>
      ${hlBlock(`${p.id}-body`, p.body, 'h-ptbody')}
      <button class="h-chip ${open ? 'on' : ''}" data-act="home.scrip" data-arg="${p.id}" aria-expanded="${open}">${icon('book')}<span>${esc(p.ref)}</span>${icon('chev', 'h-chip-chev')}</button>
      <div class="h-scrip" id="sc-${p.id}" ${open ? '' : 'hidden'}>${hlBlock(`${p.id}-ref`, SCRIPTURE[p.ref] || '', 'h-scrip-tx')}<div class="h-scrip-f"><span class="tiny muted">World English Bible</span>${more('Read in Bible App', { act: 'ext', arg: 'the Bible App' })}</div></div>
      <label class="h-mynote"><span>My notes</span><textarea class="textarea" data-input="home.note" data-id="${p.id}" placeholder="Type a thought, a question, a prayer…">${esc(S.notes[p.id] || '')}</textarea></label>
    </section>`;
  }
  function transcriptHtml() {
    if (isServiceDay()) return `<div class="card flat"><p class="small muted">${icon('clock')} Posted after the service. A staff member checks it before it goes up.</p></div>`;
    return `<label class="h-search">${icon('search')}<input class="input" type="search" placeholder="Search the transcript" data-input="home.tsearch" aria-label="Search transcript"></label>
      <div class="h-ts" id="hTs">${TRANSCRIPT.map(t => `<p class="h-tp" data-text="${attr(t.text.toLowerCase())}"><button class="h-tt" data-act="home.jump" data-arg="${t.t}">${t.t}</button> ${esc(t.text)}</p>`).join('')}</div>`;
  }
  // Where each next step goes: Sunday's (invite, Luke 2, January groups) and Christmas Eve's (Luke 2, next Sunday, said yes).
  const STEP_GO = {
    sunday: [[{ go: '/invite' }, 'share'], [{ act: 'ext', arg: 'the Bible App' }, 'book'], [{ go: '/connect/groups' }, 'users']],
    eve: [[{ act: 'ext', arg: 'the Bible App' }, 'book'], [{ go: '/plan-visit' }, 'cal'], [{ act: 'home.saidYes' }, 'sparkle']],
  };
  route('/notes', screen(() => {
    const t = talk(), eve = isChristmasEve(), n = blanksFilled(t);
    const steps = STEP_GO[eve ? 'eve' : 'sunday'];
    return {
      title: eve ? 'Christmas Eve notes' : 'Sermon notes', tab: isServiceDay() ? 'home' : 'watch',
      html: `<div class="h-notes" id="hNotes">
        <div class="h-nhead art-christmas"><div class="kicker">${esc(t.series)} · ${esc(t.part)}</div><h1 class="h1">${esc(t.title)}</h1><div class="small">${esc(pastor())} · ${esc(t.date)}</div></div>
        <div class="sec"><div class="card accent"><div class="kicker">Big idea</div>${hlBlock(eve ? 'cg-big' : 'big', t.bigIdea, 'h-bigidea')}</div>
          <p class="tiny muted h-tip">${icon('info')} Fill in the blanks as the points come up. Press and drag across any text to highlight it. <span id="hCount">${n}</span> of ${t.points.length} filled.</p>
          ${t.points.map(pointHtml).join('')}
        </div>
        ${section('Next steps', `<div class="list">${t.nextSteps.map((s, i) => row(Object.assign({ icon: steps[i][1], title: s }, steps[i][0]))).join('')}</div>`)}
        ${eve ? '' : `<div class="sec">${more(`Christmas Eve: part 4, ${SERIES.parts[3].title}`, { go: '/watch' })}</div>`}
        ${section('Transcript', transcriptHtml())}
        <div class="sec">${cta('Export notes', { act: 'home.export', icon: 'share', cls: 'block' })}</div>
        <div class="h-tb" id="hTb" hidden role="toolbar" aria-label="Highlight color">${HL_COLORS.map(([c, l]) => `<button class="h-sw h-c-${c}" data-act="home.hl" data-arg="${c}" aria-label="Highlight ${l}"></button>`).join('')}</div>
      </div>`,
      after: el => {
        const tb = el.querySelector('#hTb');
        if (tb) ['mousedown', 'pointerdown', 'touchstart'].forEach(ev => tb.addEventListener(ev, e => e.preventDefault(), { passive: false }));
      },
    };
  }));
  function blankCheck(el) {
    const p = talk().points.find(x => x.id === el.dataset.id); if (!p) return;
    S.blanks[p.id] = el.value; save();
    const ok = blankOk(p);
    const wrap = el.closest('.h-blank'); const was = wrap.classList.contains('ok');
    wrap.classList.toggle('ok', ok);
    const c = document.getElementById('hCount'); if (c) c.textContent = blanksFilled();
    if (ok && !was) {
      const r = wrap.closest('.h-pt').querySelector('.h-reveal'); if (r) r.remove();
      notesActivity();
    }
  }
  onInput('home.blank', el => blankCheck(el));
  act('home.reveal', id => { const el = document.querySelector(`[data-input="home.blank"][data-id="${id}"]`); const p = talk().points.find(x => x.id === id); if (!el || !p) return; el.value = p.blank; S.blanks[id] = p.blank; save(); el.closest('.h-blank').classList.add('ok'); const c = document.getElementById('hCount'); if (c) c.textContent = blanksFilled(); const r = el.closest('.h-pt').querySelector('.h-reveal'); if (r) r.remove(); });
  onInput('home.note', el => { S.notes[el.dataset.id] = el.value; save(); if (el.value.trim()) notesActivity(); });
  act('home.scrip', (id, el) => {
    const box = document.getElementById(`sc-${id}`); if (!box) return;
    const open = box.hidden; box.hidden = !open; el.classList.toggle('on', open); el.setAttribute('aria-expanded', open);
    if (open) openScrip.add(id); else openScrip.delete(id);
  });
  onInput('home.tsearch', el => { const q = el.value.trim().toLowerCase(); document.querySelectorAll('#hTs .h-tp').forEach(p => { p.hidden = !!q && !p.dataset.text.includes(q); }); });
  act('home.jump', t => toast(`Would jump to ${t} in the video`));
  act('home.export', () => sheet(`<h3 class="h3">Export notes</h3><p class="small muted">Your blanks, notes and ${S.highlights.length} highlights.</p>
    <div class="list">${row({ icon: 'chat', title: 'Email', sub: 'Send to yourself', act: 'home.exported', arg: 'Emailed to you' })}${row({ icon: 'note', title: 'Notes', sub: 'Save to the Notes app', act: 'home.exported', arg: 'Saved to Notes' })}${row({ icon: 'users', title: 'Share with my group', sub: myGroup() ? myGroup().name : 'Your LifeGroup', act: 'home.exported', arg: 'Shared with your group' })}</div>`));
  act('home.exported', msg => { closeSheet(); toast(msg); });
  act('home.saidYes', () => sheet(`<h3 class="h3">That\u2019s the best news</h3><p class="small">Merry Christmas! Tell us a little and ${esc(pastor())} or someone from our team will reach out after Christmas with a Bible and your next step.</p>
    <label class="field"><span>First name</span><input class="input" autocomplete="given-name"></label>
    <label class="field"><span>Email or phone</span><input class="input"></label>
    ${btn('Send', { act: 'home.saidYesSend', cls: 'block' })}`));
  act('home.saidYesSend', () => { closeSheet(); toast('Thank you! We\u2019ll be in touch after Christmas'); });

  // Highlighting: watch the selection, show a 4-color toolbar for text inside one .h-hl block.
  let selTimer;
  document.addEventListener('selectionchange', () => { clearTimeout(selTimer); selTimer = setTimeout(checkSelection, 160); });
  function checkSelection() {
    const tb = document.getElementById('hTb'), wrap = document.getElementById('hNotes');
    if (!tb || !wrap) return;
    const sel = window.getSelection();
    const hide = () => { tb.hidden = true; pendingHl = null; };
    if (!sel || !sel.rangeCount || sel.isCollapsed) return hide();
    const r = sel.getRangeAt(0);
    const blockOf = n => (n.nodeType === 1 ? n : n.parentElement)?.closest('.h-hl');
    const b = blockOf(r.startContainer);
    if (!b || b !== blockOf(r.endContainer) || !wrap.contains(b)) return hide();
    const pre = document.createRange(); pre.selectNodeContents(b); pre.setEnd(r.startContainer, r.startOffset);
    const raw = r.toString();
    let start = pre.toString().length, end = start + raw.length;
    start += raw.length - raw.trimStart().length; end -= raw.length - raw.trimEnd().length;
    if (end <= start) return hide();
    pendingHl = { block: b.dataset.block, start, end };
    const rect = r.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    tb.hidden = false;
    const left = Math.min(Math.max(8, rect.left - wr.left + rect.width / 2 - tb.offsetWidth / 2), wr.width - tb.offsetWidth - 8);
    tb.style.left = left + 'px';
    tb.style.top = Math.max(0, rect.top - wr.top - tb.offsetHeight - 8) + 'px';
  }
  act('home.hl', color => {
    if (!pendingHl) return;
    const { block, start, end } = pendingHl;
    S.highlights = S.highlights.filter(h => !(h.block === block && h.start < end && start < h.end));
    S.highlights.push({ block, start, end, color });
    save(); refreshBlock(block);
    window.getSelection().removeAllRanges();
    pendingHl = null; const tb = document.getElementById('hTb'); if (tb) tb.hidden = true;
    markTask('highlight'); notesActivity();
    toast('Highlighted. Tap it to remove or share.');
  });
  act('home.hlTap', arg => {
    const sel = window.getSelection(); if (sel && !sel.isCollapsed) return;
    const [block, s] = arg.split('|'); const h = S.highlights.find(x => x.block === block && x.start === Number(s)); if (!h) return;
    const text = (BLOCK_TEXT[block] || '').slice(h.start, h.end);
    sheet(`<h3 class="h3">Highlight</h3><p class="h-hlq"><mark class="h-mk h-c-${attr(h.color)}">${esc(text)}</mark></p>
      <div class="list">${row({ icon: 'share', title: 'Share as an image', go: '/clip' })}${row({ icon: 'x', title: 'Remove highlight', act: 'home.hlRemove', arg })}</div>`);
  });
  act('home.hlRemove', arg => {
    const [block, s] = arg.split('|');
    S.highlights = S.highlights.filter(x => !(x.block === block && x.start === Number(s)));
    save(); refreshBlock(block); closeSheet(); toast('Highlight removed');
  });

  /* ---------- Announcements ---------- */
  // Announcements for this moment: Cocoa (a2) is Sunday only; Women's Bible Study (a4) follows its feature switch.
  function annList() {
    return ANNOUNCEMENTS.filter(a => (a.id !== 'a2' || isSunday()) && (a.id !== 'a4' || feature('wbs')) && (a.go !== '/give' || feature('giving')));
  }
  function annBody(a) {
    const c = campus();
    if (a.christmasTimes) return `${a.body} ${c.name}: ${xmasDays(c).map(d => `${d.day} at ${timesTx(d.times)}`).join('; ')}.`;
    if (a.campusText) return `${a.body} ${c.name} meets ${c.wbs.times} in ${c.wbs.room}, starting ${c.wbs.starts}.`;
    return a.body;
  }
  // The announcement's photo over its colour art, which shows if the photo can't load.
  const annImg = a => a.img ? `<img class="h-ann-img" src="${attr(a.img)}" alt="" loading="lazy" style="object-position:${attr(a.imgPos || 'center')}" onerror="this.remove()">` : '';
  const annKicker = () => `${campus().name} · ${{ sunday: 'this Sunday', christmaseve: 'Christmas Eve' }[S.when] || 'Christmas week'}`;
  route('/announcements', screen(() => {
    const list = annList();
    return {
      title: 'Announcements', tab: 'home',
      html: `<div class="sec"><p class="small muted">The same slides as the big screen, so there\u2019s no need to take a photo.</p>
        <div class="hscroll h-anns" id="hAnns">${list.map(a => `<article class="h-ann"><div class="art art-${a.art}"></div>${annImg(a)}<div class="h-ann-ov"><div class="kicker">${esc(annKicker())}</div><h2 class="h-ann-t">${esc(a.title)}</h2><p>${esc(annBody(a))}</p>
          <button class="h-ann-act" ${a.go ? `data-go="${attr(a.go)}"` : `data-act="home.annAct" data-arg="${attr(a.id)}"`}>${esc(a.action)} <span aria-hidden="true">→</span></button></div></article>`).join('')}</div>
        <div class="h-pager" id="hPager">${list.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>`,
      after: el => {
        const s = el.querySelector('#hAnns'), dots = el.querySelectorAll('#hPager i');
        s.addEventListener('scroll', () => { const i = Math.round(s.scrollLeft / (s.firstElementChild.offsetWidth + 10)); dots.forEach((d, k) => d.classList.toggle('on', k === i)); }, { passive: true });
      },
    };
  }));
  act('home.annAct', id => {
    const a = ANNOUNCEMENTS.find(x => x.id === id);
    if (id === 'a2') { ACTIONS['home.rsvp']('x3'); return; }
    if (id === 'a5') { go(`/connect/event/${S.campus === 'reno' ? 'e6' : 'e7'}`); return; }
    toast(`${a.action}: done`);
  });

  /* ---------- At the Hub ---------- */
  const MAPS = {
    reno: { rooms: [['Auditorium', 4, 4, 58, 52], ['Café', 66, 4, 30, 30], ['Main lobby', 4, 60, 92, 22], ['LCKids', 66, 38, 30, 18]], pin: [72, 68], door: 'Main doors' },
    sparks: { rooms: [['Auditorium', 4, 4, 62, 56], ['The Gym · Kids', 70, 4, 26, 56], ['Entrance', 4, 64, 92, 18]], pin: [74, 70], door: 'Front doors' },
  };
  route('/hub', screen(() => {
    if (!feature('hub')) return { title: 'At the Hub', tab: 'home', html: `<div class="empty">The Hub card is switched off for ${esc(campus().name)}.</div>` };
    const c = campus(), h = c.hub, m = MAPS[c.id];
    return {
      title: 'At the Hub', tab: 'home',
      html: `<div class="sec"><div class="kicker">${esc(c.full)}</div><h1 class="h1">At the Hub</h1><p class="muted">${esc(h.where)} · ${esc(h.staffed)}</p>
        ${onCampus() ? '' : `<p class="tiny muted">${icon('info')} This card shows on Home when you\u2019re at ${esc(c.name)} on a Sunday or Christmas Eve.</p>`}
        <div class="h-map" role="img" aria-label="Campus map with the Hub marked">${m.rooms.map(([n, x, y, w, hh]) => `<div class="h-room" style="left:${x}%;top:${y}%;width:${w}%;height:${hh}%"><span>${esc(n)}</span></div>`).join('')}
          <div class="h-pin" style="left:${m.pin[0]}%;top:${m.pin[1]}%">${icon('pin')}<b>Hub</b></div><div class="h-door">${esc(m.door)}</div></div>
        ${S.persona === 'guest' ? actions(cta(S.hImNew ? 'Your gift is ready' : 'Claim my free gift', { act: S.hImNew ? 'home.giftReady' : 'home.imNew', icon: 'sparkle' })) : ''}</div>
        ${isSunday() && ev('x3') ? section('After the 10:45', `<div class="card accent"><div class="h-ck">${icon('star')}<span>Today · ${esc(c.name)}</span></div><h3 class="h3">${esc(ev('x3').name)}</h3><p class="small muted">Cocoa, cookies and Christmas lights for the whole family, right after the 10:45 service. Bring a friend.</p>${(S.rsvps || []).includes('x3') ? `<span class="h-pill">${icon('check')} You\u2019re in</span>` : more(ev('x3').action, { act: 'home.rsvp', arg: 'x3' })}</div>`) : ''}
        ${isChristmasEve() ? section('Tonight', `<div class="card accent"><div class="h-ck">${icon('flame')}<span>Christmas Eve · ${esc(c.name)}</span></div><p class="small">${esc(CHRISTMAS.kids)}</p><p class="small muted">Candles are handed out at the doors. ${esc(CHRISTMAS.offering)}.</p></div>`) : ''}
        ${section(isChristmasEve() ? 'Tonight at the Hub' : 'Today at the Hub', `<div class="list">${hubToday().map(t => row({ icon: /gift|mug/i.test(t) ? 'sparkle' : /sign|Serve/i.test(t) ? 'check' : 'book', title: t, act: 'home.hubItem', arg: t })).join('')}</div>`)}
        ${section('First time here?', `<div class="card flat"><p class="small">Stop by and say hi. We have a free gift for first-time guests, and we can walk you to LCKids.</p>${more('Plan your visit', { go: '/plan-visit' })}</div>`)}`,
    };
  }));
  act('home.hubItem', t => toast(`Ask the Hub team about: ${t}`));
  act('home.giftReady', () => toast('Show this screen at the Hub to pick up your gift'));

  /* ---------- Prayer ---------- */
  let shareMode = 'private';
  route('/prayer', screen(() => {
    const c = campus(), wall = feature('prayerwall');
    if (!wall) shareMode = 'private';
    const mine = S.prayerRequests.filter(r => r.mine);
    return {
      title: 'Prayer', tab: 'home',
      html: `<div class="sec"><h1 class="h1">Request prayer</h1><p class="small muted">Our care team prays over every request this week.</p>
        <label class="field"><span>How can we pray?</span><textarea class="textarea" id="hPrayTx" placeholder="Share as much or as little as you like"></textarea></label>
        ${wall ? `<div class="field"><span>Who sees it</span><div class="seg" role="group" aria-label="Who sees it"><button class="${shareMode === 'private' ? 'on' : ''}" data-act="home.share" data-arg="private">Care team only</button><button class="${shareMode === 'wall' ? 'on' : ''}" data-act="home.share" data-arg="wall">Prayer wall</button></div></div>` : ''}
        <label class="h-check"><input type="checkbox" id="hPrayCall"> Please call me</label>
        ${cta('Send request', { act: 'home.praySend', cls: 'block', icon: 'pray' })}
        ${mine.length ? `<div class="h-sent">${mine.slice(-3).reverse().map(r => `<div class="card flat"><div class="kicker">${r.share ? 'On the prayer wall' : 'Sent to the care team'}</div><p class="small">${esc(r.text)}</p></div>`).join('')}</div>` : ''}</div>
        ${section('Pray with someone after the service', `<div class="card accent"><div class="h-ck">${icon('pin')}<span>${esc(c.name)} · ${isSunday() ? 'this Sunday' : isChristmasEve() ? 'Christmas Eve, after both services' : 'every Sunday and Christmas Eve'}</span></div><p>${esc(PRAY_AFTER[c.id])}.</p><p class="small muted">Look for the prayer team lanyards. Watching online? Ask the online host in the live chat.</p>${more('Open live chat', { go: '/live' })}</div>`)}
        ${wall ? section('', more('Pray for others on the prayer wall', { go: '/connect/prayerwall' })) : ''}`,
    };
  }));
  act('home.share', v => { shareMode = v; document.querySelectorAll('[data-act="home.share"]').forEach(b => b.classList.toggle('on', b.dataset.arg === v)); });
  act('home.praySend', () => {
    const t = document.getElementById('hPrayTx');
    if (!t || !t.value.trim()) { toast('Type your request first'); return; }
    const share = shareMode === 'wall';
    S.prayerRequests.push({ id: 'my' + Date.now(), text: t.value.trim(), share, call: document.getElementById('hPrayCall')?.checked || false, campus: S.campus, name: persona().name, mine: true, time: 'Just now' });
    set({});
    toast(share ? 'Posted to the prayer wall' : 'Sent privately to the care team');
  });

  /* ---------- Share a clip ---------- */
  let clipIdx = 0;
  function clipCard(i, big) {
    const c = CLIPS[i];
    return `<div class="h-clip ${big ? 'big' : ''} art-christmas"><div class="h-clip-q">“${esc(c.q)}”</div><div class="h-clip-f"><span>${esc(SERMON.series)} · ${esc(pastor())}</span><img src="${attr(LOGO)}" alt="LifeChurch" onerror="this.remove()"></div></div>`;
  }
  route('/clip', screen(() => ({
    title: 'Share a clip', tab: 'watch',
    html: `<div class="sec"><p class="small muted">Pick a line from Sunday\u2019s message, \u201c${esc(SERMON.title)},\u201d and share it as an image. Good news is meant to be shared.</p>
      <div id="hClipBig">${clipCard(clipIdx, true)}</div>
      <div class="h-clips" role="radiogroup" aria-label="Pick a quote">${CLIPS.map((c, i) => `<button class="h-clip-pick ${i === clipIdx ? 'on' : ''}" role="radio" aria-checked="${i === clipIdx}" data-act="home.clipPick" data-arg="${i}">${clipCard(i)}</button>`).join('')}</div>
      <p class="tiny muted">${esc(CLIPS[clipIdx].ref)} · from “${esc(SERMON.title)}”</p>
      ${cta('Share', { act: 'home.clipShare', icon: 'share', cls: 'block' })}</div>`,
  })));
  act('home.clipPick', i => { clipIdx = Number(i); render(); });
  act('home.clipShare', () => sheet(`<h3 class="h3">Share</h3>${clipCard(clipIdx)}<div class="h-shares">${[['chat', 'Messages'], ['share', 'Instagram Stories'], ['users', 'Facebook'], ['link', 'Copy link'], ['upload', 'Save image']].map(([ic, l]) => `<button class="h-share" data-act="home.shared" data-arg="${l}">${icon(ic)}<span>${l}</span></button>`).join('')}</div>`));
  act('home.shared', l => { closeSheet(); toast(l === 'Copy link' ? 'Link copied' : l === 'Save image' ? 'Saved to Photos' : `Shared to ${l}`); });
})();
