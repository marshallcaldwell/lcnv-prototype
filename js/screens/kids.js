// Kids and Surge: pre-check-in, pickup pass, take-home recap, verse challenge, pre-register,
// Surge hub, Surge day recap and the public Surge guest page.
(() => {
  /* ---------- Extra sample data (this area only) ---------- */
  // Surge start dates per campus (month is 0-based), matching CAMPUSES[x].surge.dates.
  const SURGE_START = { reno: [2027, 5, 21], sparks: [2027, 6, 12] };
  const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  // World English Bible (public domain), for Surge verses not in SCRIPTURE.
  const VERSES = {
    'Psalm 139:14': 'I will give thanks to you, for I am fearfully and wonderfully made. Your works are wonderful. My soul knows that very well.',
    'Jonah 2:2': 'I called because of my affliction to Yahweh. He answered me. Out of the belly of Sheol I cried. You heard my voice.',
    'Matthew 14:29': 'He said, \u201cCome!\u201d Peter stepped down from the boat and walked on the waters to come to Jesus.',
    'John 21:12': 'Jesus said to them, \u201cCome and eat breakfast!\u201d',
  };
  const verseText = ref => SCRIPTURE[ref] || VERSES[ref] || '';
  const SURGE_EXTRA = {
    1: { activity: 'Kitchen tide pool: fill a baking dish with water, add pebbles and toy animals, and name everything God made.', dinner: ['What was the funniest part of tonight?', 'What sea creature would you be?', 'What does it mean that God knows you by name?'] },
    2: { activity: 'Storm in a jar: fill a jar with water, add a drop of dish soap and glitter, swirl it, then watch it go calm. Say \u201cPeace! Be still!\u201d together.', dinner: ['What was the loudest part of tonight?', 'When do you feel scared or worried?', 'What does this story tell us about Jesus?'] },
    3: { activity: 'Paper-plate whale: draw Jonah inside and talk about a time you ran from something hard.', dinner: [] },
    4: { activity: 'Tape a line on the floor and walk it while looking only at one person across the room.', dinner: [] },
    5: { activity: 'Make a beach breakfast together: toast, fruit and a story about a time you were welcomed back.', dinner: [] },
  };
  const SURGE_BRING = ['A water bottle with your child\u2019s name on it', 'Clothes and shoes that can get wet', 'Sunscreen on before drop-off', 'Optional: $1 a night for the missions offering'];
  // Christmas week take-home extras (lesson: The Shepherds Hear Good News, Luke 2:8–20).
  const WEEK_EXTRA = {
    secretWord: 'SHEPHERD',
    activity: { title: 'Shepherds\u2019 night watch', time: '15 minutes', body: 'Turn the lights down and sit on the floor like shepherds in a field. One person shines a flashlight \u201cangel\u201d and reads Luke 2:10\u201311 out loud. Then everyone jumps up and says \u201cLet\u2019s go see!\u201d Talk about who you could tell the good news to this Christmas.' },
    dinner: ['What was your favorite part of class this week?', 'If you were a shepherd that night, what would you have done when the angels came?', 'What\u2019s the best news you\u2019ve ever heard? Why is Jesus even better news?'],
    badge: 'Good News',
    video: { title: '\u201cGo Tell It on the Mountain\u201d motions', len: '2:15' },
    nextSunday: 'Sunday, Dec 27',
  };
  // Christmas Eve at home: one short family moment around the table or the tree.
  const EVE_HOME = {
    steps: ['Read Luke 2:1\u201320 together. Let a kid hold the Bible or turn the pages.', 'Light one candle and say: \u201cJesus is the light of the world.\u201d', 'Ask one question and let everyone answer.'],
    question: 'If you could give baby Jesus one gift, what would it be, and why?',
  };
  const isChristmasKid = k => k.group !== 'elementary'; // nursery and preschool (to age 4) check in on Christmas services

  /* ---------- Helpers ---------- */
  const kidById = id => KIDS.find(k => k.id === id);
  const roomFor = (kid, c = campus()) => c.rooms[kid.group];
  const checkins = () => Object.entries(S.checkins || {});
  const familyCode = () => { const e = checkins()[0]; return e ? e[1].code : null; };
  const familyCampus = () => { const e = checkins()[0]; return e ? e[1].campus : null; };
  const names = list => list.length <= 1 ? (list[0] || '') : list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  const allergyText = a => String(a || '').replace(/\s*\(staff only\)/i, '');
  const attended = id => !!(S.checkins[id] || (S.kidsAttended || {})[id]);

  function offMsg(what, help) {
    return `<div class="pad"><div class="card k-off">${icon('info')}<div><h2 class="h3">${esc(what)} isn\u2019t available at ${esc(campus().full)} in the app right now</h2>
      <p class="muted small">${esc(help || `Stop by ${campus().checkinDesk.toLowerCase()} and a volunteer will help you in person.`)}</p></div></div></div>`;
  }
  // '6:30 PM' on the date of the current demo moment.
  function atTime(label) {
    const m = String(label).match(/(\d+):(\d+)\s*([AP]M)/i); if (!m) return null;
    const h = (+m[1] % 12) + (/p/i.test(m[3]) ? 12 : 0);
    const [y, mo, d] = WHEN[S.when].date;
    return new Date(y, mo, d, h, +m[2]);
  }
  // Services you can pre-check-in for at this demo moment: Sunday (9:00, 10:45), Christmas Eve (3:00, 4:30 PM)
  // and, at campuses that have one, Wednesday's Christmas at LifeChurch. Christmas services follow CHRISTMAS.kids.
  function occasion() {
    const c = campus();
    if (isSunday()) { const t = serviceTimes(); return { labels: c.services, times: t, christmas: false, opens: 'Saturday at 6 PM' }; }
    if (isChristmasEve()) {
      const labels = c.christmas.filter(x => x.when === 'christmaseve').map(x => x.time);
      return { labels, times: serviceTimes(), christmas: true, opens: 'Thursday at noon' };
    }
    if (S.when === 'midweek') {
      const labels = c.christmas.filter(x => x.when === 'midweek').map(x => x.time);
      if (labels.length) return { labels, times: labels.map(atTime), christmas: true, opens: 'Wednesday at noon' };
    }
    return null;
  }
  // Next service still open for pre-check-in, or null when rooms have closed.
  function nextService(o) {
    const t = now();
    for (let i = 0; i < o.times.length; i++) if (t < new Date(o.times[i].getTime() + 60 * 60000)) return o.labels[i] || o.labels[o.labels.length - 1];
    return null;
  }
  // Where pre-check-in opens next, said from a moment with no service.
  function opensNext() {
    if (S.when === 'surge') return { head: 'Pre-check-in opens Saturday at 6 PM', body: `Check your kids in from home or the parking lot before Sunday\u2019s ${campus().services.join(' or ')} service.` };
    if (S.when === 'monday' && campus().christmas.some(x => x.when === 'midweek')) {
      const mid = campus().christmas.find(x => x.when === 'midweek');
      return { head: 'Pre-check-in opens Thursday at noon for Christmas Eve', body: `Christmas Eve services are 3:00 and 4:30 PM. Coming to Christmas at LifeChurch on Wednesday at ${mid.time} instead? Check-in for that opens Wednesday at noon.` };
    }
    return { head: 'Pre-check-in opens Thursday at noon for Christmas Eve', body: 'Christmas Eve services are 3:00 and 4:30 PM.' };
  }
  const xmasNote = () => `<div class="card k-xmas small">${icon('star', 'k-inl')}${esc(CHRISTMAS.kids)}</div>`;

  /* ---------- /kids/checkin ---------- */
  let sel = { mia: true, eli: true };
  let svc = null;

  route('/kids/checkin', () => {
    const view = { title: 'Kids check-in', tab: 'home' };
    if (!feature('checkin')) return { ...view, html: offMsg('Kids check-in') };
    if (!hasKids()) {
      return { ...view, html: `<div class="pad">
        <div class="kicker">LCKids</div><h1 class="h1">No kids on your profile yet</h1>
        <p class="muted">Pre-register your kids once and skip the welcome desk line on your first visit. Visiting for Christmas? Pre-register now.</p>
        ${btn('Pre-register my kids', { go: '/kids/preregister', cls: 'block' })}</div>` };
    }
    const fc = familyCampus();
    const inNames = checkins().map(([id]) => kidById(id)?.first).filter(Boolean);
    // Checked in at the other campus: point to it, don't offer a second check-in here.
    if (fc && fc !== S.campus) {
      const c = CAMPUSES[fc];
      return { ...view, html: `<div class="pad">
        <div class="kicker">LCKids · ${esc(campus().name)}</div>
        <div class="card accent k-other"><h2 class="h3">${esc(names(inNames))} ${inNames.length > 1 ? 'are' : 'is'} checked in at ${esc(c.full)}</h2>
          <p class="muted small">You\u2019re looking at ${esc(campus().name)} in the app. Your pickup pass is for ${esc(c.name)}: ${esc(c.checkinDesk.toLowerCase())}.</p></div>
        ${btn('View pickup pass', { go: '/kids/pass', cls: 'block' })}
        <p class="muted small k-mt">To check in at ${esc(campus().name)} instead, check out at ${esc(c.name)} first.</p></div>` };
    }
    const o = occasion();
    if (!o) {
      const nx = opensNext();
      return { ...view, html: `<div class="pad">
        <div class="kicker">LCKids · ${esc(campus().name)}</div><h1 class="h1">${esc(nx.head)}</h1>
        <p class="muted">${esc(nx.body)} Check in from home or the parking lot, then scan your pass at ${esc(campus().checkinDesk.toLowerCase())} to print name tags.</p>
        ${S.when === 'surge' ? '' : xmasNote()}
        ${fc ? `<div class="card accent">${esc(names(inNames))} still checked in. ${more('Pickup pass', { go: '/kids/pass' })}</div>` : ''}
        ${btn('See what your kids learned', { go: '/kids/recap', cls: 'block' })}
        <div class="k-mt">${more('Verse challenge', { go: '/kids/challenge' })}</div></div>` };
    }
    const open = nextService(o);
    if (!open) {
      const again = isSunday() ? 'It opens again Thursday at noon for Christmas Eve (3:00 and 4:30 PM).'
        : isChristmasEve() ? `Merry Christmas! Next Sunday, Dec 27, pre-check-in opens Saturday at 6 PM for the ${campus().services.join(' and ')} services.`
        : 'It opens again Thursday at noon for Christmas Eve (3:00 and 4:30 PM).';
      return { ...view, html: `<div class="pad"><div class="kicker">LCKids · ${esc(campus().name)}</div><h1 class="h1">Rooms are closed for today</h1>
        <p class="muted">Pre-check-in closes when the last service\u2019s rooms close. ${esc(again)}</p>
        ${btn('See what your kids learned', { go: '/kids/recap', cls: 'block' })}</div>` };
    }
    if (!svc || !o.labels.includes(svc)) svc = open;
    const openIdx = o.labels.indexOf(open);
    const canIn = k => !o.christmas || isChristmasKid(k);
    const notIn = KIDS.filter(k => !S.checkins[k.id] && canIn(k));
    const picked = notIn.filter(k => sel[k.id]);
    const svcName = isChristmasEve() ? 'Christmas Eve' : o.christmas ? 'Christmas at LifeChurch' : 'Pre-check-in';
    const kidRows = KIDS.map(k => {
      const ci = S.checkins[k.id];
      if (ci) return `<div class="k-kid k-kid-in"><span class="k-box on">${icon('check')}</span><span class="li-tx"><span class="li-t">${esc(k.first)}</span><span class="li-s">Checked in · ${esc(ci.room)} · ${esc(ci.service)}</span></span></div>`;
      if (!canIn(k)) return `<div class="k-kid k-kid-fam" aria-disabled="true"><span class="k-box k-box-fam">${icon('users')}</span><span class="li-tx"><span class="li-t">${esc(k.first)} <span class="muted small">· ${esc(k.grade)}, age ${k.age}</span></span>
        <span class="li-s">Sits with your family · activity pack at the door</span></span></div>`;
      return `<button class="k-kid ${sel[k.id] ? 'on' : ''}" data-act="kids.toggleKid" data-arg="${k.id}" role="checkbox" aria-checked="${!!sel[k.id]}">
        <span class="k-box ${sel[k.id] ? 'on' : ''}">${sel[k.id] ? icon('check') : ''}</span>
        <span class="li-tx"><span class="li-t">${esc(k.first)} <span class="muted small">· ${esc(k.grade)}, age ${k.age}</span></span>
        <span class="li-s">${icon('pin', 'k-inl')}${esc(roomFor(k))}</span>
        ${k.allergy ? `<span class="k-allergy">${icon('alert', 'k-inl')}Allergy on file: ${esc(allergyText(k.allergy))}</span>` : ''}</span></button>`;
    }).join('');
    return { ...view, html: `<div class="pad">
      <div class="kicker">LCKids · ${esc(campus().full)}</div>
      <h1 class="h1">${esc(svcName)}${o.christmas ? ' check-in' : ''}</h1>
      <p class="muted small">Open from ${esc(o.opens)} until each service\u2019s rooms close. Check in from home or the parking lot, then scan your pass at ${esc(campus().checkinDesk.toLowerCase())} to print name tags.</p>
      ${o.christmas ? xmasNote() : ''}
      <h2 class="h3 k-mt">Service</h2>
      <div class="seg" role="group" aria-label="Service">${o.labels.map((s, i) => `<button class="${s === svc ? 'on' : ''}" data-act="kids.svc" data-arg="${attr(s)}" ${i < openIdx ? 'disabled' : ''}>${esc(s)}</button>`).join('')}</div>
      <h2 class="h3 k-mt">Who\u2019s coming</h2>
      <div class="k-kids">${kidRows}</div>
      <p class="tiny muted k-note">${icon('info', 'k-inl')}Allergy and custody notes go only to the classroom volunteers and staff on duty, never to other parents. Rooms are picked by age and grade.</p>
      ${notIn.length ? btn(picked.length ? `Check in ${picked.length === 1 ? picked[0].first : picked.length + ' kids'}` : 'Check in', { act: 'kids.checkin', cls: 'block', disabled: !picked.length }) : btn('View pickup pass', { go: '/kids/pass', cls: 'block' })}
      ${checkins().length && notIn.length ? `<div class="k-mt">${more('Pickup pass', { go: '/kids/pass' })}</div>` : ''}
      <div class="divider"></div>
      <p class="small muted">New family? ${more('Pre-register', { go: '/kids/preregister' })}</p>
    </div>` };
  });

  act('kids.toggleKid', id => { sel[id] = !sel[id]; render(); });
  act('kids.svc', s => { svc = s; render(); });
  act('kids.checkin', () => {
    const o = occasion();
    if (!o) return;
    const picked = KIDS.filter(k => sel[k.id] && !S.checkins[k.id] && (!o.christmas || isChristmasKid(k)));
    if (!picked.length) return;
    const code = familyCode() || String(1000 + Math.floor(Math.random() * 9000));
    const ci = Object.assign({}, S.checkins);
    picked.forEach(k => { ci[k.id] = { service: svc, room: roomFor(k), code, campus: S.campus, christmas: o.christmas || undefined }; });
    const att = Object.assign({}, S.kidsAttended || {}); picked.forEach(k => { att[k.id] = ci[k.id].room; });
    S.checkins = ci; S.kidsAttended = att; save();
    // Test task 3 is the Sunday flow (two kids in); Christmas services check in nursery and preschool only.
    if (!o.christmas && Object.keys(ci).length >= 2) markTask('checkin');
    toast(`${names(picked.map(k => k.first))} checked in`);
    go('/kids/pass');
  });

  /* ---------- /kids/pass ---------- */
  let justOut = null; // names of kids just checked out (this session)

  route('/kids/pass', () => {
    const view = { title: 'Pickup pass', tab: 'home' };
    const list = checkins();
    if (!list.length) {
      if (justOut) {
        return { ...view, html: `<div class="pad center k-out">
          <div class="k-tick">${icon('check')}</div>
          <h1 class="h1">Checked out</h1><p class="muted">${esc(names(justOut))} ${justOut.length > 1 ? 'are' : 'is'} with you. Here\u2019s what they learned today.</p>
          ${btn('See what they learned', { go: '/kids/recap', cls: 'block' })}</div>` };
      }
      return { ...view, html: `<div class="pad"><div class="empty">${icon('qr')}<p>No pickup pass right now.</p></div>
        ${feature('checkin') && hasKids() ? btn('Check in kids', { go: '/kids/checkin', cls: 'block' }) : ''}</div>` };
    }
    const c = CAMPUSES[familyCampus()] || campus();
    if (!feature('checkin', c.id)) return { ...view, html: offMsg('Kids check-in') };
    const code = familyCode();
    const other = c.id !== S.campus;
    return { ...view, html: `<div class="pad">
      ${other ? `<div class="card accent small">You\u2019re viewing ${esc(campus().name)}, but this pass is for <b>${esc(c.full)}</b>.</div>` : ''}
      <div class="k-pass">
        <div class="kicker">${esc(c.full)}</div>
        <div class="k-qr">${fakeQR('lcnv-' + code + '-' + c.id, 170)}</div>
        <p class="small k-scan">Scan at ${esc(c.checkinDesk.toLowerCase())} to print name tags</p>
        <div class="k-codel">Pickup code</div>
        <div class="k-code" aria-label="Pickup code ${code.split('').join(' ')}">${esc(code)}</div>
      </div>
      <div class="list k-mt">${list.map(([id, ci]) => { const k = kidById(id); return `<div class="li"><span class="li-ic">${icon('kids')}</span><span class="li-tx"><span class="li-t">${esc(k ? k.first : id)}</span><span class="li-s">${esc(ci.room)} · ${esc(ci.service)}</span></span><span class="tag tag-on">In</span></div>`; }).join('')}
        ${list.some(([, ci]) => ci.christmas) ? KIDS.filter(k => !S.checkins[k.id] && !isChristmasKid(k)).map(k => `<div class="li"><span class="li-ic">${icon('users')}</span><span class="li-tx"><span class="li-t">${esc(k.first)}</span><span class="li-s">Sits with your family · activity pack at the door</span></span></div>`).join('') : ''}</div>
      <p class="tiny muted k-note">${icon('info', 'k-inl')}Lost a label? This code works at checkout. Show it to the classroom volunteer.</p>
      ${btn('Check out', { act: 'kids.checkout', cls: 'block' })}
      <div class="k-row k-mt">
        <button class="btn ghost sm" data-act="kids.alert">${icon('bell')}<span>Demo: classroom alert</span></button>
        ${more('Add a kid', { go: '/kids/checkin' })}
      </div>
    </div>` };
  });

  act('kids.checkout', () => {
    justOut = checkins().map(([id]) => kidById(id)?.first || id);
    S.checkins = {}; save(); renderDemo(); render();
    toast('Checked out. Have a great week!');
  });
  act('kids.alert', () => {
    const e = checkins().find(([id]) => id === 'mia') || checkins()[0];
    if (!e) return;
    const k = kidById(e[0]);
    push(`${k ? k.first : 'Your child'}\u2019s classroom needs you at ${e[1].room}`);
  });
  // Push-notification style banner across the top of the phone.
  function push(msg) {
    const phone = document.getElementById('phone');
    phone.querySelector('.k-push')?.remove();
    const d = document.createElement('div');
    d.className = 'k-push'; d.setAttribute('role', 'alert');
    d.innerHTML = `<div class="k-push-app">${icon('bell')}<span>LifeChurch · now</span></div><div class="k-push-t">${esc(msg)}</div><div class="k-push-s">A volunteer is waiting at the door. Tap to see your pass.</div>`;
    d.addEventListener('click', () => d.remove());
    phone.appendChild(d);
    requestAnimationFrame(() => d.classList.add('show'));
    setTimeout(() => { d.classList.remove('show'); setTimeout(() => d.remove(), 400); }, 5000);
  }

  /* ---------- /kids/recap ---------- */
  function musicButtons(label) {
    return `<div class="k-music">${['Spotify', 'Apple Music', 'YouTube Music'].map(s => `<button class="btn ghost sm" data-act="kids.music" data-arg="${attr(s)}" aria-label="${attr(label + ' in ' + s)}">${icon('music')}<span>${esc(s)}</span></button>`).join('')}</div>`;
  }
  act('kids.music', s => toast(`Opens in ${s}`));
  // Christmas week: Thursday is Christmas Eve, Friday is Christmas Day.
  const DAY_NAME = ['Monday', 'Tuesday', 'Wednesday', 'Christmas Eve', 'Christmas Day'];
  function weekdayQ(list) {
    const d = now().getDay();
    const idx = d >= 1 && d <= 5 ? d - 1 : 0;
    return { q: list[idx % list.length], label: d >= 1 && d <= 5 ? (d >= 4 ? `${DAY_NAME[d - 1]} question` : `${DAY_NAME[d - 1]}\u2019s question`) : 'Monday\u2019s question (start tomorrow)' };
  }
  function eveHomeCard() {
    return `<article class="card k-xmas k-eve">
      <div class="kicker">${icon('star', 'k-inl')}Christmas Eve at home</div>
      <h2 class="h3">Ten minutes with your family tonight</h2>
      <ol class="k-ul small">${EVE_HOME.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
      <div class="k-q"><span class="k-lbl">${icon('chat', 'k-inl')}Tonight\u2019s question</span>${esc(EVE_HOME.question)}</div>
      <div class="k-verse k-mt"><span class="k-lbl">Luke 2:11</span>${esc(SCRIPTURE['Luke 2:11'])}</div>
    </article>`;
  }
  function recapCard(group, kid) {
    const L = KIDS_LESSON[group];
    const was = kid ? attended(kid.id) : true;
    const prev = kid && (S.kidsAttended || {})[kid.id];
    const room = kid ? (S.checkins[kid.id]?.room || (typeof prev === 'string' ? prev : roomFor(kid))) : campus().rooms[group];
    const wq = weekdayQ(L.questions);
    return `<article class="card k-recap">
      <div class="k-recap-h"><div>
        <div class="kicker">${kid ? (was ? `${esc(kid.first)}\u2019s class` : 'What your class learned') : esc(group === 'preschool' ? 'Preschool' : 'Elementary (K\u20135th)')}</div>
        <h2 class="h2">${esc(KIDS_LESSON.story)}</h2><div class="small muted">${esc(KIDS_LESSON.ref)} · ${esc(room)}</div></div>
        ${kid ? `<span class="k-av">${esc(kid.first[0])}</span>` : ''}</div>
      ${kid && !was ? `<p class="tiny muted">${esc(kid.first)} wasn\u2019t checked in this week, so here\u2019s what the class learned.</p>` : ''}
      <div class="k-big"><span class="k-lbl">Big idea</span>${esc(L.bigIdea)}</div>
      <div class="k-verse"><span class="k-lbl">Memory verse</span>${esc(L.verse)}</div>
      <span class="k-lbl">What we did</span>
      <ul class="k-ul">${L.did.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
      <div class="k-q"><span class="k-lbl">${icon('chat', 'k-inl')}${esc(wq.label)}</span>${esc(wq.q)}</div>
    </article>`;
  }

  route('/kids/recap', () => {
    markTask('recap');
    const c = campus();
    const cards = hasKids() ? KIDS.map(k => recapCard(k.group, k)).join('') : ['preschool', 'elementary'].map(g => recapCard(g)).join('');
    const anyIn = hasKids() && KIDS.some(k => attended(k.id));
    return { title: 'Kids take-home', tab: 'home', html: `
      <div class="pad k-hero"><div class="kicker">LCKids · ${esc(SERMON.date)}</div>
        <h1 class="h1">${hasKids() ? (anyIn ? 'What Mia and Eli learned' : 'What your class learned') : 'What LCKids learned'}</h1>
        <p class="muted small">One card per class, so the lesson carries into the week.</p></div>
      <div class="px">${isChristmasEve() ? eveHomeCard() : ''}${cards}</div>
      ${section('Class playlist', `<div class="card">
        <ol class="k-songs">${KIDS_LESSON.songs.map(s => `<li>${icon('music', 'k-inl')}${esc(s)}</li>`).join('')}</ol>
        ${musicButtons('Class playlist')}
        <p class="tiny muted k-mt0">Songs open in your streaming app. The church links to them and doesn\u2019t host audio.</p>
        <div class="k-plinks">${more('Sing it at home: ideas for each song', { go: '/playlists/lckids' })} ${more('Questions and songs in the car', { go: '/car' })}</div></div>`)}
      ${section('Coming next Sunday', `<div class="card accent"><div class="kicker">Next week\u2019s story · ${esc(WEEK_EXTRA.nextSunday)}</div><p class="k-m0">${esc(KIDS_LESSON.nextWeek)}</p><p class="tiny muted k-m0">Read it together the day after Christmas so they arrive knowing what\u2019s coming. Services at 9:00 and 10:45 AM.</p></div>`)}
      <div class="sec">${btn('Start the verse challenge', { go: '/kids/challenge', cls: 'block', icon: 'star' })}</div>
      ${section('', `<div class="card flat small"><b>Questions?</b> ${c.kidsLeads.map(l => `${esc(l.name)}, ${esc(l.role)}`).join(' · ')}, ${esc(c.full)}</div>`)}` };
  });

  /* ---------- /kids/challenge ---------- */
  function todayIdx() { const d = now().getDay(); return d >= 1 && d <= 5 ? d - 1 : 0; }
  route('/kids/challenge', () => {
    const ti = todayIdx(), weekday = now().getDay() >= 1 && now().getDay() <= 5;
    const kids = hasKids() ? KIDS : [];
    const kidCard = k => {
      const L = KIDS_LESSON[k.group];
      const done = [0, 1, 2, 3, 4].map(i => !!S.saidIt[`${k.id}:${i}`]);
      const all = done.every(Boolean);
      return `<article class="card k-ch">
        <div class="k-recap-h"><div><div class="kicker">${esc(k.first)} · ${esc(k.grade)}</div><p class="k-verse k-m0">${esc(L.verse)}</p></div><span class="k-av">${esc(k.first[0])}</span></div>
        <div class="k-dots" role="group" aria-label="${attr(k.first)}'s week">${WEEKDAYS.map((d, i) => `<button class="k-dot ${done[i] ? 'on' : ''} ${i === ti ? 'today' : ''} ${i >= 3 ? 'k-dot-x' : ''}" data-act="kids.said" data-arg="${k.id}:${i}" ${i > ti ? 'disabled' : ''} aria-pressed="${done[i]}" aria-label="${DAY_NAME[i]}${i >= 3 ? ` (${d})` : ''}${done[i] ? ', said it' : ''}">${done[i] ? icon('check') : i >= 3 ? icon('star') : d.slice(0, 1)}<span>${i === 3 ? 'Eve' : i === 4 ? 'Xmas' : d.slice(0, 3)}</span></button>`).join('')}</div>
        ${all ? `<div class="k-badge">${icon('star')}<div><b>Week complete!</b><div class="tiny">${esc(k.first)} earned the ${esc(WEEK_EXTRA.badge)} badge. It goes on their certificate.</div></div></div>`
          : `<button class="btn ghost block ${done[ti] ? 'done' : ''}" data-act="kids.said" data-arg="${k.id}:${ti}">${icon(done[ti] ? 'check' : 'hand')}<span>${done[ti] ? `${esc(k.first)} said it ${weekday ? 'today' : ''}` : `${esc(k.first)} said it${weekday ? '' : ' (Monday)'}`}</span></button>`}
      </article>`;
    };
    const anyDone = kids.some(k => [0, 1, 2, 3, 4].every(i => S.saidIt[`${k.id}:${i}`]));
    return { title: 'Verse challenge', tab: 'home', html: `
      <div class="pad k-hero"><div class="kicker">This week\u2019s verse challenge</div><h1 class="h1">Say it, tap it</h1>
        <p class="muted small">This week\u2019s verse is Luke 2:11. Each day your kid says it to you, tap \u201csaid it\u201d. Finish Monday to Friday to earn a badge.${weekday ? '' : ' The week starts Monday, so today counts as a head start.'}</p>
        ${S.when === 'surge' ? '' : `<p class="small k-xline">${icon('star', 'k-inl')}Thursday is Christmas Eve and Friday is Christmas Day: say it at the Christmas table.</p>`}</div>
      <div class="px">${kids.length ? kids.map(kidCard).join('') : `<div class="card">Sign in as a parent to track your kids\u2019 verse challenge. ${more('Pre-register', { go: '/kids/preregister' })}</div>`}
        ${kids.length && !anyDone ? `<div>${more('Demo: fill the week', { act: 'kids.fillWeek' })}</div>` : ''}
        <p class="tiny muted">Progress and badges show only in your app and on your child\u2019s certificate. We never post who did or didn\u2019t finish.</p></div>
      ${section('Teach your parent', `<button class="k-video" data-act="kids.video"><div class="art art-kids"></div><span class="k-play">${icon('play')}</span><span class="k-vt"><b>${esc(WEEK_EXTRA.video.title)}</b><span class="tiny">${esc(WEEK_EXTRA.video.len)} · Let your kid teach you</span></span></button>`)}
      ${section('Secret word', `<div class="card k-secret"><div><div class="kicker">Tell a leader ${esc(WEEK_EXTRA.nextSunday)}</div><div class="k-word">${esc(WEEK_EXTRA.secretWord)}</div></div>${icon('sparkle')}</div><p class="tiny muted">Kids who say the secret word get a small prize at check-in.</p>`)}
      ${section('Family activity', `<div class="card accent"><div class="kicker">${esc(WEEK_EXTRA.activity.time)}</div><h3 class="h3">${esc(WEEK_EXTRA.activity.title)}</h3><p class="small k-m0">${esc(WEEK_EXTRA.activity.body)}</p></div>`)}
      ${section('Dinner table questions', `<ol class="list k-ol">${WEEK_EXTRA.dinner.map(q => `<li class="li">${esc(q)}</li>`).join('')}</ol>`)}
      <div class="sec">${more('Back to the take-home recap', { go: '/kids/recap' })}</div>` };
  });
  act('kids.said', key => {
    const s = Object.assign({}, S.saidIt);
    if (s[key]) delete s[key]; else s[key] = true;
    set({ saidIt: s });
    if (s[key]) toast('Nice! Saved for this week');
  });
  act('kids.fillWeek', () => { const s = Object.assign({}, S.saidIt); KIDS.forEach(k => [0, 1, 2, 3, 4].forEach(i => s[`${k.id}:${i}`] = true)); set({ saidIt: s }); });
  act('kids.video', () => toast('Motion video plays here (placeholder)'));

  /* ---------- /kids/preregister ---------- */
  let pre = { parent: '', phone: '', campus: null, kids: [{ name: '', birth: '', allergy: '' }] };
  let preDone = false;

  route('/kids/preregister', () => {
    const view = { title: 'Pre-register', tab: 'home' };
    const pc = CAMPUSES[pre.campus || S.campus];
    if (!feature('checkin', pc.id) && !preDone) return { ...view, html: offMsg('Kids check-in') };
    if (preDone) {
      const kidNames = pre.kids.map(k => k.name.trim().split(' ')[0]).filter(Boolean);
      return { ...view, html: `<div class="pad center">
        <div class="k-tick">${icon('check')}</div>
        <div class="kicker">${esc(pc.full)}</div>
        <h1 class="h1">You\u2019re all set, ${esc(pre.parent.trim().split(' ')[0])}!</h1>
        <p class="muted">${esc(names(kidNames))} ${kidNames.length > 1 ? 'are' : 'is'} pre-registered at ${esc(pc.name)}.</p>
        <p>Skip the welcome desk line: show this at <b>${esc(pc.checkinDesk.toLowerCase())}</b>.</p>
        <div class="k-qr">${fakeQR('pre-' + pre.parent + pc.id, 170)}</div>
        <p class="small muted">A volunteer will print name tags and walk you to ${kidNames.length > 1 ? 'their rooms' : 'the room'}. Christmas Eve: ${esc(pc.christmas.filter(x => x.when === 'christmaseve').map(x => x.time).join(' and '))}${pc.christmas.some(x => x.when === 'midweek') ? ` (also Wed, Dec 23 at ${esc(pc.christmas.find(x => x.when === 'midweek').time)})` : ''}. Sundays: ${esc(pc.services.join(' and '))}.</p>
        ${xmasNote()}
        ${btn('Plan your visit', { go: '/plan-visit', cls: 'block' })}
        <div class="k-mt">${more('Start over', { act: 'kids.preReset' })}</div>
        <p class="tiny muted">Sample only. Nothing was sent.</p></div>` };
    }
    const f = (label, key, type = 'text', ph = '') => `<label class="field"><span>${label}</span><input class="input" type="${type}" data-input="kids.pre" data-key="${key}" value="${attr(pre[key])}" placeholder="${attr(ph)}"></label>`;
    return { ...view, html: `<div class="pad">
      <div class="kicker">LCKids · First visit</div><h1 class="h1">Pre-register your kids</h1>
      <p class="muted small">Visiting for Christmas? Pre-register in two minutes and skip the welcome desk line on Christmas Eve or any Sunday.</p>
      ${xmasNote()}
      <h2 class="h3 k-mt">Campus</h2>
      <div class="seg k-mb">${Object.values(CAMPUSES).map(c => `<button class="${c.id === pc.id ? 'on' : ''}" data-act="kids.preCampus" data-arg="${c.id}">${esc(c.name)}</button>`).join('')}</div>
      ${f('Parent or guardian name', 'parent', 'text', 'Sam Lee')}
      ${f('Mobile phone', 'phone', 'tel', '(775) 555-0123')}
      ${pre.kids.map((k, i) => `<fieldset class="k-fs"><legend class="h3">Child ${i + 1}</legend>
        <label class="field"><span>Name</span><input class="input" data-input="kids.preKid" data-i="${i}" data-key="name" value="${attr(k.name)}" placeholder="First and last name"></label>
        <label class="field"><span>Birthdate</span><input class="input" type="date" data-input="kids.preKid" data-i="${i}" data-key="birth" value="${attr(k.birth)}"></label>
        <label class="field"><span>Allergies or medical notes</span><input class="input" data-input="kids.preKid" data-i="${i}" data-key="allergy" value="${attr(k.allergy)}" placeholder="None"></label>
        ${pre.kids.length > 1 ? more('Remove', { act: 'kids.preDel', arg: i }) : ''}</fieldset>`).join('')}
      <div class="k-mb">${more('Add another child', { act: 'kids.preAdd' })}</div>
      <p class="tiny muted k-note">${icon('info', 'k-inl')}Allergy and custody notes are shown only to classroom volunteers and staff on duty. We\u2019ll place each child in a room by age.</p>
      ${btn('Pre-register', { act: 'kids.preSubmit', cls: 'block' })}
      <p class="tiny muted center k-mt">Sample form: nothing is sent.</p></div>` };
  });
  onInput('kids.pre', el => { pre[el.dataset.key] = el.value; });
  onInput('kids.preKid', el => { pre.kids[+el.dataset.i][el.dataset.key] = el.value; });
  act('kids.preCampus', id => { pre.campus = id; render(); });
  act('kids.preAdd', () => { pre.kids.push({ name: '', birth: '', allergy: '' }); render(); });
  act('kids.preDel', i => { pre.kids.splice(+i, 1); render(); });
  act('kids.preSubmit', () => {
    if (!pre.parent.trim()) { toast('Add a parent or guardian name'); return; }
    if (!pre.kids.some(k => k.name.trim())) { toast('Add at least one child'); return; }
    if (!pre.campus) pre.campus = S.campus;
    preDone = true; render();
  });
  act('kids.preReset', () => { pre = { parent: '', phone: '', campus: null, kids: [{ name: '', birth: '', allergy: '' }] }; preDone = false; render(); });

  /* ---------- Surge ---------- */
  const surgeOn = () => S.when === 'surge';
  const surgeDay = () => surgeOn() ? campus().surge.demoDay : 0; // last unlocked day
  const unlocked = n => n <= surgeDay();
  function daysToSurge() {
    const [y, m, d] = SURGE_START[S.campus];
    const t = now(); const today = new Date(t.getFullYear(), t.getMonth(), t.getDate());
    return Math.max(0, Math.round((new Date(y, m, d) - today) / 86400000));
  }
  function unlockText(n) {
    if (!surgeOn()) { const [y, m, d] = SURGE_START[S.campus]; const dt = new Date(y, m, d + n - 1); return `Unlocks ${dt.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} night`; }
    return `Unlocks ${WEEKDAYS[n - 1]} night`;
  }
  const REG_OPENS = 'Registration opens in March 2027.';
  act('kids.surgeRemind', () => toast('We\u2019ll remind you when Surge registration opens in March'));
  const otherLine = () => `<p class="tiny muted">Surge at ${esc(otherCampus().name)} is ${esc(otherCampus().surge.dates)}.</p>`;

  function dayRecap(D, opts = {}) {
    const x = SURGE_EXTRA[D.day] || {};
    return `<article class="card k-recap k-surge-card">
      <div class="kicker">${opts.kicker || `Night ${D.day} recap`}</div>
      <h2 class="h2">${esc(D.story)}</h2>
      <div class="k-big"><span class="k-lbl">Big idea</span>${esc(D.bigIdea)}</div>
      <div class="k-verse"><span class="k-lbl">Memory verse · ${esc(D.verse)}</span>${esc(verseText(D.verse))}</div>
      ${D.highlight ? `<span class="k-lbl">Tonight\u2019s highlight</span><p class="small">${esc(D.highlight)}</p>` : ''}
      ${D.question ? `<div class="k-q"><span class="k-lbl">${icon('chat', 'k-inl')}Ride-home question</span>${esc(D.question)}</div>` : ''}
      ${D.word ? `<div class="k-secret k-mt"><div><div class="kicker">Secret word for tomorrow</div><div class="k-word">${esc(D.word)}</div></div>${icon('sparkle')}</div>` : ''}
      ${opts.full && x.activity ? `<div class="divider"></div><span class="k-lbl">Family activity</span><p class="small k-m0">${esc(x.activity)}</p>` : ''}
      ${opts.full && x.dinner?.length ? `<span class="k-lbl k-mt">Dinner table questions</span><ol class="k-ul small">${x.dinner.map(q => `<li>${esc(q)}</li>`).join('')}</ol>` : ''}
    </article>`;
  }
  function dayList() {
    return `<div class="list">${SURGE.days.map(D => unlocked(D.day)
      ? row({ icon: 'star', title: `Night ${D.day}: ${D.story}`, sub: D.bigIdea, go: `/surge/day/${D.day}` })
      : `<div class="li k-locked"><span class="li-ic">${icon('clock')}</span><span class="li-tx"><span class="li-t">Night ${D.day}</span><span class="li-s">${esc(unlockText(D.day))}</span></span></div>`).join('')}</div>`;
  }
  function surgePlaylist() {
    return `<div class="card"><ol class="k-songs">${SURGE.songs.map(s => `<li>${icon('music', 'k-inl')}${esc(s)}</li>`).join('')}</ol>${musicButtons('Surge playlist')}</div>`;
  }
  function surgeHero(sub) {
    const c = campus();
    return `<div class="k-shero"><div class="art art-surge"></div><div class="k-shero-ov">
      <div class="kicker">${esc(c.full)} · ${esc(c.surge.dates)}</div>
      <div class="ptitle">${esc(SURGE.theme)}</div>
      <div class="pbody">${sub}</div></div></div>`;
  }

  route('/surge', () => {
    const view = { title: 'Surge', tab: 'home' };
    if (!feature('surge')) return { ...view, html: offMsg('Surge', 'Find Surge dates and registration on lifechurchnv.com, or ask at the Hub on Sunday.') };
    const c = campus();
    if (!surgeOn()) {
      const n = daysToSurge();
      return { ...view, html: `${surgeHero(`${esc(c.surge.nights)} · ${esc(c.surge.ages)}`)}
        <div class="pad">
          <div class="k-count"><div class="k-count-n">${n}</div><div><b>${n === 1 ? 'day' : 'days'} to Surge</b><div class="small muted">${esc(c.full)} · ${esc(c.surge.dates)}</div></div></div>
          <p class="small k-m0">${icon('cal', 'k-inl')}${esc(REG_OPENS)}</p>
          ${otherLine()}
          ${btn('Remind me when registration opens', { act: 'kids.surgeRemind', cls: 'block', icon: 'bell' })}
        </div>
        ${section('Theme verse', `<div class="card accent"><div class="kicker">${esc(SURGE.verse)}</div><p class="k-m0">${esc(verseText(SURGE.verse))}</p></div>`)}
        ${section('Schedule', `<div class="list">${SURGE.days.map(D => `<div class="li"><span class="li-ic">${icon('cal')}</span><span class="li-tx"><span class="li-t">${WEEKDAYS[D.day - 1]}: ${esc(D.story)}</span><span class="li-s">6:00 PM drop-off · 8:30 PM pickup</span></span></div>`).join('')}</div>`)}
        ${section('What to bring', `<ul class="card k-ul">${SURGE_BRING.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`)}
        ${section('Learn the songs early', surgePlaylist())}
        ${section('Recaps', dayList())}
        <div class="sec">${more('Share Surge with a guest family', { go: '/web/surge' })}</div>` };
    }
    const tonight = SURGE.days.find(D => D.day === c.surge.demoDay);
    const kids = hasKids() ? KIDS : [];
    return { ...view, html: `${surgeHero(`Night ${tonight.day} of 5 · ${esc(c.surge.demoDate)}`)}
      <div class="px k-mt">${dayRecap(tonight, { kicker: `Tonight · night ${tonight.day} recap` })}
        ${btn('Open tonight\u2019s full recap', { go: `/surge/day/${tonight.day}`, cls: 'block' })}</div>
      ${section('All five nights', dayList())}
      ${kids.length ? section('Verse challenge', `<div class="card">${kids.map(k => `<div class="k-vrow"><span class="k-av">${esc(k.first[0])}</span><span class="k-vname">${esc(k.first)}</span>${SURGE.days.map(D => { const key = `${k.id}:surge${D.day}`; const on = !!S.saidIt[key]; return `<button class="k-dot sm ${on ? 'on' : ''}" data-act="kids.said" data-arg="${key}" ${unlocked(D.day) ? '' : 'disabled'} aria-pressed="${on}" aria-label="${attr(k.first)}, night ${D.day}">${on ? icon('check') : D.day}</button>`; }).join('')}</div>`).join('')}
        <p class="tiny muted k-m0">Tap a night when your kid says that night\u2019s verse. Five nights earns a badge on their certificate.</p></div>`) : ''}
      ${section('Surge playlist', surgePlaylist())}
      ${section('Family activity', `<div class="card accent"><div class="kicker">10 minutes · Night ${tonight.day}</div><p class="small k-m0">${esc(SURGE_EXTRA[tonight.day].activity)}</p></div>`)}
      ${section('Bringing a friend?', `<div class="card"><p class="small">Guest families get the same recap on the web, no app needed.</p>${more('Share with a guest family', { go: '/web/surge' })}</div>${otherLine()}`)}` };
  });

  route('/surge/day/:n', ({ n }) => {
    const view = { title: `Surge night ${n}`, tab: 'home' };
    if (!feature('surge')) return { ...view, html: offMsg('Surge', 'Find Surge dates and registration on lifechurchnv.com, or ask at the Hub on Sunday.') };
    const D = SURGE.days.find(d => d.day === +n);
    if (!D) return { ...view, html: `<div class="pad empty">No such night.</div>` };
    if (!unlocked(D.day)) {
      return { ...view, html: `<div class="pad center"><div class="k-tick k-tick-off">${icon('clock')}</div>
        <div class="kicker">Night ${D.day}</div><h1 class="h1">Coming soon</h1>
        <p class="muted">${esc(unlockText(D.day))}, right at pickup.</p>
        ${btn('Back to Surge', { go: '/surge', cls: 'block' })}</div>` };
    }
    const next = SURGE.days.find(d => d.day === D.day + 1);
    return { ...view, html: `<div class="px k-mt">${dayRecap(D, { full: true })}
      ${next && !unlocked(next.day) ? `<div class="card flat small"><b>Tomorrow night:</b> ${esc(next.story)}. ${esc(unlockText(next.day))}.</div>` : ''}
      ${btn('Share with a guest family', { go: '/web/surge', cls: 'block', icon: 'share' })}
      <div class="k-mt">${more('All of Surge', { go: '/surge' })}</div></div>` };
  });

  route('/web/surge', () => {
    const c = campus();
    const view = { chrome: 'web', url: 'lifechurchnv.com/surge/carter-family', title: 'Surge' };
    if (!feature('surge')) return { ...view, html: `<div class="web-hero"><div class="kicker">LifeChurch NV</div><h1 class="h1">Surge</h1></div><div class="pad"><p>Surge info for ${esc(c.full)} isn\u2019t online right now. Visit lifechurchnv.com or call the church office.</p></div>` };
    const tonight = surgeOn() ? SURGE.days.find(D => D.day === c.surge.demoDay) : null;
    return { ...view, html: `
      <div class="web-hero k-whero"><div class="art art-surge"></div><div class="k-whero-in">
        <img class="logo" src="${LOGO}" alt="LifeChurch" onerror="this.outerHTML='<span class=&quot;logo-tx&quot;>LIFECHURCH</span>'">
        <div class="kicker k-mt">${esc(c.full)} · ${esc(c.surge.dates)}</div>
        <h1 class="h1">${esc(SURGE.theme)}</h1>
        <p class="small">Hi, Carter family! ${tonight ? `Here\u2019s what happened on night ${tonight.day}.` : `Surge starts in ${daysToSurge()} days. ${REG_OPENS}`} No app needed.</p></div></div>
      <div class="pad">
        ${tonight ? dayRecap(tonight, { full: true, kicker: `Night ${tonight.day} · ${esc(c.surge.demoDate)}` }) : `<div class="card"><h2 class="h3">Before Surge</h2><p class="small k-m0">${esc(c.surge.nights)} · ${esc(c.surge.ages)} · ${esc(c.address)}</p></div>
          <h2 class="h3 k-mt">What to bring</h2><ul class="k-ul small">${SURGE_BRING.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`}
        <h2 class="h3 k-mt">Memory verses</h2>
        <div class="list">${SURGE.days.filter(D => unlocked(D.day)).map(D => `<div class="li"><span class="li-tx"><span class="li-t">Night ${D.day} · ${esc(D.verse)}</span><span class="li-s">${esc(verseText(D.verse))}</span></span></div>`).join('') || `<div class="li"><span class="li-tx"><span class="li-t">Theme verse · ${esc(SURGE.verse)}</span><span class="li-s">${esc(verseText(SURGE.verse))}</span></span></div>`}</div>
        <h2 class="h3 k-mt">Surge songs</h2>
        ${surgePlaylist()}
        <div class="card flat small k-mt"><b>Your privacy.</b> You get only Surge content and the follow-up you agreed to at registration. You\u2019re not added to any directory or other lists. <a class="k-a" data-act="ext" data-arg="unsubscribe">Stop these messages</a></div>
        <p class="small center">Want reminders and every recap in one place? <a class="k-a" data-act="ext" data-arg="the app store">Get the app (optional)</a></p>
        <p class="tiny muted center">LifeChurch NV · ${esc(c.address)}</p>
      </div>` };
  });
})();
