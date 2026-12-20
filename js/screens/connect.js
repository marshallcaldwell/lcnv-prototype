// Connect: tab root, ministries, groups, Women's Bible Study, LifeGroup guide, prayer wall, events, next steps, serve.
// Extra sample data lives here. Extra state keys this file adds to S (all prefixed "connect"):
//   connectServe {needId: 'pending'}, connectWbs {campusId: true}, connectChat {key: [text]}, connectUnfollowed [ministryId]
(() => {
  /* ---------- Local sample data (invented) ---------- */
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const DAY_NAMES = { Sun: 'Sunday', Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday' };
  const TYPES = ['Co-ed', 'Men', 'Women', 'Young adults', 'Activity', 'Care'];

  // Scripture comes from SCRIPTURE in data.js. A whole chapter opens its key verse.
  const scripture = ref => SCRIPTURE[ref] || null;
  const CHAPTER_KEY = { 'Ruth 1': 'Ruth 1:16', 'Ruth 2': 'Ruth 2:12' };

  // Christmas week: groups are off until the week of Jan 4; care groups start Jan 11.
  const GROUPS_BACK = new Date(2027, 0, 4), CARE_START = new Date(2027, 0, 11), AFTER_XMAS = new Date(2026, 11, 25);
  const christmasWeek = () => now() < GROUPS_BACK;
  const beforeChristmas = () => now() < AFTER_XMAS;
  const isXmasEvent = e => /^x\d/.test(e.id);
  // Christmas events in date order, and the day each one drops off the list.
  const XMAS_ORDER = { x3: 0, x4: 1, x1: 2, x2: 3 };
  const XMAS_GONE = { x3: new Date(2026, 11, 21), x4: new Date(2026, 11, 24), x1: new Date(2026, 11, 24), x2: AFTER_XMAS };
  const BACK_NOTE = 'Most groups are off Christmas week; back the week of Jan 4.';

  // Events not in EVENTS (youth lock-in, young adults ski day, Rooted cohort, Surge registration per campus).
  const LOCAL_EVENTS = [
    { id: 'e10', img: 'media/ev-e10.jpg', name: 'Middle School Winter Lock-In', when: 'Fri, Jan 15 · 7:00 PM – Sat 7:00 AM', campus: 'reno', tags: ['youth'], action: 'Register' },
    { id: 'e11', img: 'media/ev-e11.jpg', name: 'LCYoungAdults Ski Day', when: 'Sat, Jan 16 · carpools 7:30 AM', campus: null, tags: ['youngadult'], action: 'I\u2019m in' },
    { id: 'x-rooted', name: 'Rooted · spring cohort', when: 'Starts Sun, Feb 21 · 10 weeks', campus: null, tags: ['adult', 'youngadult'], action: 'Sign up' },
    { id: 'x-surge-reno', name: 'Surge 2027 registration', when: 'Opens Mon, Mar 1 · camp June 21–25', campus: 'reno', tags: ['family'], action: 'Open Surge', go: '/surge', feature: 'surge' },
    { id: 'x-surge-sparks', name: 'Surge 2027 registration', when: 'Opens Mon, Mar 1 · camp July 12–16', campus: 'sparks', tags: ['family'], action: 'Open Surge', go: '/surge', feature: 'surge' },
  ];
  const EVENT_INFO = {
    x1: CHRISTMAS.blurb,
    x2: CHRISTMAS.blurb,
    x3: 'Hot cocoa, cookies and Christmas lights on the patio after the 10:45 service. Bring the kids, bring a friend.',
    x4: 'A quiet, hands-on prayer room for families: Advent stations, a nativity to build and a place to write prayers. Come and go.',
    e1: 'Thinking about baptism? Meet a pastor after either service, hear what baptism means and pick your Sunday.',
    e2: 'Celebrate as people go public with their faith at both campuses and both services. Bring your family and a towel.',
    e3: 'Ruth: Faithful in the Ordinary. Weekly study, video teaching, discussion and prayer.',
    e4: 'Ruth: Faithful in the Ordinary. Morning and evening groups with video teaching, discussion and prayer.',
    e5: 'For parents of kids thinking about baptism: what it means and how to talk about it at home.',
    e6: 'A 13-week support group for anyone grieving the death of someone close. The holidays can be hard; you don\u2019t have to walk through it alone.',
    e7: 'A safe place to heal and rebuild after separation or divorce. Starts Monday, Jan 11.',
    e8: 'New to LifeChurch? Meet our pastors over lunch, hear our story and find your next step. Childcare provided.',
    e10: 'The first youth night after Christmas break: an all-night lock-in for 6th–8th graders. Games, worship, pizza and very little sleep. Waiver required.',
    e11: 'A day on the slopes at Mt. Rose with LCYoungAdults from both campuses. Carpools from each campus.',
    'x-rooted': 'Rooted is a 10-week group experience that helps you build habits of prayer, Scripture, generosity and serving with others.',
    'x-surge-reno': 'Summer day camp for age 4 through 5th grade. Registration opens March 1.',
    'x-surge-sparks': 'Summer day camp for age 4 through 5th grade. Registration opens March 1.',
  };

  // Ministry page content. Leaders are real staff (STAFF, linked to their profiles) except the WBS study leader (campus().wbs.leader), who is invented.
  const MIN = {
    kids: { art: 'kids', img: 'media/min-kids.jpg', groupFilter: g => g.childcare, eventTag: 'family',
      leaders: () => campus().kidsLeads,
      serve: 'Serve one Sunday a month in a kids room. Training provided; background check required.' },
    youth: { art: 'surge', img: 'media/min-youth.jpg', groupFilter: () => false, eventTag: 'youth',
      leaders: () => [{ name: 'Brett Long', role: 'Youth Pastor' }, { name: 'Lydia Long', role: 'Youth Pastor' }, { name: 'Matt Sigrist', role: 'Youth Ministry' }],
      serve: 'Lead a small group on youth nights at Reno. Background check required.' },
    youngadults: { img: 'media/min-youngadults.jpg', groupFilter: g => g.type === 'Young adults', eventTag: 'youngadult',
      leaders: () => S.campus === 'reno' ? [{ name: 'Michelle Fraunfelder', role: 'Reno Spiritual Formation & Connection' }] : [{ name: 'Emma Menesini', role: 'Spiritual Formation & Connection · Sparks' }],
      serve: 'Help host Thursday gatherings: hospitality, worship, setup.' },
    adults: { img: 'media/min-adults.jpg', groupFilter: g => g.type !== 'Young adults', eventTag: 'adult',
      leaders: () => [{ name: 'Rob Hans', role: 'Spiritual Formation & Connection Pastor' }, S.campus === 'reno' ? { name: 'Michelle Fraunfelder', role: 'Reno Spiritual Formation & Connection' } : { name: 'Emma Menesini', role: 'Spiritual Formation & Connection · Sparks' }],
      serve: 'Start or co-lead a LifeGroup. We\u2019ll train you and give you a weekly guide.' },
    womens: { art: 'study', img: 'media/min-womens.jpg', groupFilter: g => g.type === 'Women', eventTag: null,
      leaders: () => campus().wbs ? [{ name: campus().wbs.leader, role: `Women\u2019s Bible Study · ${campus().name}` }] : [],
      serve: 'Lead a table: guide discussion and pray for a few women each week.' },
    family: { img: 'media/ev-e5.jpg', groupFilter: g => g.childcare || /parent/i.test(g.stage), eventTag: 'family',
      leaders: () => S.campus === 'reno' ? [{ name: 'Lauren Meyer', role: 'Elementary Ministries Director/Pastor' }] : [{ name: 'Corinne Killgore', role: 'Elementary Ministry · Sparks' }],
      serve: 'Serve as a family: greeting, Hub table or Surge crew.' },
  };

  const CHAT = {
    group: g => christmasWeek() ? [
      { who: g.leader.split(' and ')[0], text: 'No group this week. Merry Christmas! The Christmas guide is up if you want to use it at home. Back the week of Jan 4.' },
      { who: 'Priya', text: 'Who\u2019s going Christmas Eve at 4:30? Let\u2019s sit together.' },
      { who: 'Marcus', text: 'We\u2019re in! Bringing my in-laws.' },
    ] : [
      { who: g.leader.split(' and ')[0], text: 'Guide for this week is up.' },
      { who: 'Priya', text: 'I\u2019ll bring dessert. Anyone allergic to nuts?' },
      { who: 'Marcus', text: 'Running 10 min late, save me a seat.' },
    ],
    wbs: () => [
      { who: campus().wbs ? campus().wbs.leader.split(' ')[0] : 'Leader', text: `Ladies, we start ${campus().wbs ? campus().wbs.starts : 'in January'}! Ruth workbooks are $15 at the Hub.` },
      { who: 'Denise', text: 'Signed up, and I\u2019m bringing my sister.' },
      { who: 'Kara', text: 'Ruth 1:16 is going on my fridge for the new year.' },
    ],
  };

  const WBS_EXTRA = {
    1: { prayer: 'Ask God who your \u201cNaomi\u201d might be this year: someone you could walk alongside, the way Ruth did.',
      leaderNote: 'First night: start with names and why each woman came. Keep question 1 gentle; the holidays bring losses close to the surface.' },
  };

  /* ---------- Small helpers ---------- */
  const uniq = a => [...new Set(a)];
  const groupById = id => GROUPS.find(g => g.id === id);
  const allEvents = () => EVENTS.concat(LOCAL_EVENTS).filter(e => {
    if (isXmasEvent(e) && now() >= (XMAS_GONE[e.id] || AFTER_XMAS)) return false;
    if (e.feature && !feature(e.feature, e.campus || S.campus)) return false;
    if (e.go === '/connect/womens' && !feature('wbs', e.campus || S.campus)) return false;
    return true;
  });
  const eventById = id => allEvents().find(e => e.id === id) || EVENTS.concat(LOCAL_EVENTS).find(e => e.id === id);
  const eventsHere = () => allEvents().filter(e => !e.campus || e.campus === S.campus);
  const fmtDay = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  // Next meeting of a weekly group after the simulated now. Christmas week: groups are back the week of Jan 4,
  // care groups start Jan 11.
  function nextMeeting(g) {
    let t = now();
    const resume = g.type === 'Care' ? CARE_START : GROUPS_BACK;
    if (t < resume) t = resume;
    const d = new Date(t); d.setHours(0, 0, 0, 0);
    let diff = (DAYS.indexOf(g.day) - d.getDay() + 7) % 7;
    const m = /(\d+):(\d+)\s*([AP]M)/.exec(g.time || '');
    const at = new Date(d); at.setDate(d.getDate() + diff);
    if (m) at.setHours((+m[1] % 12) + (m[3] === 'PM' ? 12 : 0), +m[2]);
    if (at < t) at.setDate(at.getDate() + 7);
    return `${fmtDay(at)} · ${g.time}`;
  }

  // Persona defaults: the young adult, parent and older member are already in a group.
  function defaultGroups() {
    const r = S.campus === 'reno';
    return { youngadult: [r ? 'g2' : 'g8'], parent: [r ? 'g1' : 'g5'], older: [r ? 'g4' : 'g9'] }[S.persona] || [];
  }
  const myGroups = () => uniq(defaultGroups().concat(S.joinedGroups || [])).map(groupById).filter(Boolean);
  const inGroup = id => myGroups().some(g => g.id === id);
  const DEFAULT_FOLLOW = { parent: ['kids', 'family'], youngadult: ['youngadults'], older: ['adults', 'womens'], staff: ['kids'], guest: [] };
  const unfollowed = () => S.connectUnfollowed || [];
  const isFollowed = id => !unfollowed().includes(id) && ((S.followed || []).includes(id) || (DEFAULT_FOLLOW[S.persona] || []).includes(id));
  const myMinistries = () => MINISTRIES.filter(m => isFollowed(m.id) && ministryOn(m.id));
  const ministryOn = id => id !== 'womens' || feature('wbs');
  const serveState = () => S.connectServe || {};

  const off = (title, msg) => `<div class="scr-in"><div class="empty c-off">${icon('info')}<h3 class="h3">${esc(title)}</h3><p>${esc(msg)}</p>${more('Back to Connect', { go: '/connect' })}</div></div>`;

  // Group photos by type: the church's own LifeGroups and ministry photos (media/).
  const GROUP_IMG = { 'Co-ed': 'grp-coed', Men: 'grp-men', Women: 'grp-women', 'Young adults': 'grp-ya', Activity: 'ev-e11', Care: 'grp-care' };
  const groupImg = g => `media/${g.campus === 'online' ? 'grp-online' : GROUP_IMG[g.type] || 'grp-coed'}.jpg`;
  function groupRow(g, opts = {}) {
    const sub = `${DAY_NAMES[g.day]}s ${g.time} · ${g.where}`;
    return `<button class="c-grp c-grp-ph" data-go="/connect/group/${g.id}">
      <span class="c-grp-img"><img src="${attr(groupImg(g))}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span><span class="c-grp-body">
      <span class="c-grp-top">${campusTag(g.campus)}<span class="tag">${esc(g.type)}</span>${g.childcare ? '<span class="tag">Childcare</span>' : ''}${inGroup(g.id) ? '<span class="tag tag-on">Joined</span>' : ''}</span>
      <span class="c-grp-n">${esc(g.name)}</span>
      <span class="c-grp-s">${esc(sub)}</span>
      ${opts.short ? '' : `<span class="c-grp-s">${esc(g.stage)} · Led by ${esc(g.leader)}</span>`}
    </span></button>`;
  }
  function eventRow(e) {
    const rs = (S.rsvps || []).includes(e.id);
    const x = isXmasEvent(e);
    return `<button class="c-ev ${x ? 'c-ev-xmas' : ''}" data-go="/connect/event/${e.id}">
      ${e.img ? `<span class="c-ev-ph"><img src="${attr(e.img)}" alt="" loading="lazy" onerror="this.parentNode.remove()"></span>` : `<span class="c-ev-d">${icon(x ? 'star' : 'cal')}</span>`}
      <span class="c-ev-tx"><span class="c-ev-n">${esc(e.name)}</span><span class="c-ev-w">${esc(e.when)}</span><span class="c-ev-tags">${campusTag(e.campus)}${rs ? '<span class="tag tag-on">Signed up</span>' : ''}</span></span>
      ${icon('chev', 'li-chev')}
    </button>`;
  }
  function chatBox(key, base) {
    const mine = ((S.connectChat || {})[key] || []).map(text => ({ who: 'You', text, me: true }));
    const msgs = base.concat(mine).slice(-5);
    return `<div class="c-chat">${msgs.map(m => `<div class="c-msg ${m.me ? 'me' : ''}"><span class="c-msg-who">${esc(m.who)}</span><span class="c-msg-t">${esc(m.text)}</span></div>`).join('')}
      <div class="c-chat-in"><input class="input" id="c-chat-${attr(key)}" placeholder="Message the group" aria-label="Message the group"><button class="btn ghost sm" data-act="connect.send" data-arg="${attr(key)}">Send</button></div></div>`;
  }

  // "Wed 6:30 PM · Thu 3:00 & 4:30 PM" for a campus's Christmas services.
  function xmasTimes(c = campus()) {
    const byDay = {};
    c.christmas.forEach(t => { (byDay[t.day] = byDay[t.day] || []).push(t.time); });
    return Object.entries(byDay).map(([d, ts]) => `${d.slice(0, 3)} ${ts.map((x, i) => i < ts.length - 1 ? x.replace(/ [AP]M$/, '') : x).join(' & ')}`).join(' · ');
  }
  const xmasEventId = () => campus().christmas.some(t => t.when === 'midweek') && S.when !== 'christmaseve' ? 'x1' : 'x2';

  /* ---------- /connect ---------- */
  let query = '';
  function searchResults(q) {
    q = q.trim().toLowerCase();
    if (!q) return '';
    const has = (...xs) => xs.join(' ').toLowerCase().includes(q);
    const gs = GROUPS.filter(g => has(g.name, g.type, g.stage, g.where, g.leader, g.day, DAY_NAMES[g.day]));
    const ms = MINISTRIES.filter(m => ministryOn(m.id) && has(m.name, m.tag, m.blurb));
    const es = allEvents().filter(e => has(e.name, e.when, EVENT_INFO[e.id] || ''));
    if (!gs.length && !ms.length && !es.length) return `<p class="muted c-pad">Nothing matches \u201c${esc(q)}\u201d. Try \u201cyoung adults\u201d, \u201cMonday\u201d or \u201cbaptism\u201d.</p>`;
    return (ms.length ? section('Ministries', `<div class="list">${ms.map(m => row({ icon: 'users', title: m.name, sub: m.tag, go: `/connect/ministry/${m.id}` })).join('')}</div>`) : '')
      + (gs.length ? section('Groups', gs.map(g => groupRow(g, { short: true })).join('')) : '')
      + (es.length ? section('Events', es.map(eventRow).join('')) : '');
  }

  function forYou() {
    const c = S.campus;
    const gHere = f => GROUPS.filter(g => (g.campus === c || g.campus === 'online') && f(g));
    switch (S.persona) {
      case 'guest': return { kicker: beforeChristmas() ? 'Visiting for Christmas?' : 'New here? Start here', html:
        (beforeChristmas() ? photoCard({ art: 'christmas', kicker: `${campus().name} · ${xmasTimes()}`, title: CHRISTMAS.name, body: 'Christmas music, a truth-filled message and candlelight. Bring the whole family.', go: `/connect/event/${xmasEventId()}` }) : '')
        + photoCard({ art: 'start', kicker: 'Sun, Jan 24 · 12:15 PM', title: 'Starting Point', body: 'New in the new year? Meet our pastors over lunch and find your next step.', go: '/connect/event/e8' })
        + more('Plan your visit', { go: '/plan-visit' }) };
      case 'youngadult': return { kicker: 'For young adults', html:
        gHere(g => g.type === 'Young adults').map(g => groupRow(g, { short: true })).join('')
        + `<div class="card accent c-team"><div class="h3">Join a Team</div><p class="small muted">You\u2019re in a group. Serving is your next step, and ${esc(campus().name)} ${beforeChristmas() ? 'needs greeters, parking and candle lighters on Christmas Eve' : 'has open spots this Sunday'}.</p>${more('See open spots', { go: '/connect/serve' })}</div>`
        + eventRow(eventById('e11')) };
      case 'parent': return { kicker: 'For families', html:
        gHere(g => g.childcare).map(g => groupRow(g, { short: true })).join('')
        + `<div class="list">${row({ icon: 'kids', title: 'LCKids', sub: `Check-in, this week\u2019s recap, ${campus().name} leads`, go: '/connect/ministry/kids' })}${row({ icon: 'book', title: 'Family Resources', sub: 'What your kids learned, and how to talk about it', go: '/connect/ministry/family' })}</div>` };
      case 'older': return { kicker: 'Care and daytime', html:
        `<div class="card c-care"><div class="kicker">Holidays can be hard</div><div class="h3">GriefShare starts Monday, Jan 11</div><p class="small muted">If this is your first Christmas without someone, you don\u2019t have to carry it alone. GriefShare meets Mondays at 6:30 PM at Reno.</p>${more('About GriefShare', { go: '/connect/group/g10' })}</div>`
        + `<div class="list">${GROUPS.filter(g => g.type === 'Care').map(g => row({ icon: 'heart', title: g.name, sub: `${CAMPUSES[g.campus].name} · ${DAY_NAMES[g.day]}s ${g.time} · ${g.stage}`, go: `/connect/group/${g.id}` })).join('')}</div>`
        + GROUPS.filter(g => (g.campus === c && /daytime|retired/i.test(g.stage)) || g.campus === 'online').map(g => groupRow(g, { short: true })).join('') };
      case 'staff': return { kicker: 'Leader resources', html:
        `<div class="list">${row({ icon: 'note', title: 'LifeGroup guide', sub: `${GROUP_GUIDE.title} · with leader note`, go: '/connect/guide' })}${feature('wbs') && campus().wbs ? row({ icon: 'book', title: 'Women\u2019s Bible Study leader notes', sub: `${campus().name} · starts ${campus().wbs.starts} · week 1 ready`, go: '/connect/womens' }) : ''}${row({ icon: 'hand', title: 'Open serving needs', sub: `${campus().name} · ${beforeChristmas() ? 'Christmas Eve and the next 3 Sundays' : 'this Sunday and next 4 weeks'}`, go: '/connect/serve' })}${row({ icon: 'pray', title: 'Prayer queue', sub: 'Staff tab', go: '/staff/prayer' })}</div>` };
      default: return { kicker: '', html: '' };
    }
  }

  route('/connect', () => {
    const mg = myGroups(), mm = myMinistries(), fy = forYou();
    const wbsOn = feature('wbs') && campus().wbs;
    return {
      tab: 'connect',
      html: `<div class="c-head px"><div class="kicker">${esc(campus().full)}</div><h1 class="h1">Connect</h1>
        <label class="c-search">${icon('search')}<input class="input" type="search" placeholder="Search groups, ministries, events" aria-label="Search groups, ministries and events" data-input="connect.search" value="${attr(query)}"></label></div>
        <div id="c-results">${searchResults(query)}</div>
        <div id="c-main" ${query.trim() ? 'hidden' : ''}>
        ${beforeChristmas() && S.persona !== 'guest' ? `<div class="sec"><button class="c-xmas" data-go="/connect/event/${xmasEventId()}"><span class="art art-christmas"></span><span class="c-xmas-tx"><span class="kicker">${esc(campus().name)} · ${esc(xmasTimes())}</span><span class="c-xmas-t">${esc(CHRISTMAS.name)}</span><span class="c-xmas-b">Save a seat, and bring someone with you.</span></span>${icon('chev', 'li-chev')}</button></div>` : ''}
        ${section('My groups', mg.length ? (christmasWeek() ? `<p class="small muted c-back">${icon('info')} ${esc(BACK_NOTE)}</p>` : '') + mg.map(g => `<button class="c-mine" data-go="/connect/group/${g.id}"><span class="li-ic">${icon('users')}</span><span class="li-tx"><span class="li-t">${esc(g.name)}</span><span class="li-s">Next: ${esc(nextMeeting(g))}</span></span>${icon('chev', 'li-chev')}</button>`).join('') + more(christmasWeek() ? 'Christmas week guide' : 'This week\u2019s guide', { go: '/connect/guide' })
          : `<div class="card flat"><p class="small muted">You\u2019re not in a group yet. Groups meet across Reno, Sparks and online.</p></div>`)}
        ${section('My ministries', mm.length ? `<div class="chips">${mm.map(m => `<button class="chip" data-go="/connect/ministry/${m.id}">${esc(m.name)}</button>`).join('')}</div>`
          : `<p class="small muted">Follow a ministry to get its updates on Home.</p>`, { right: more('All', { go: '/connect/ministries' }) })}
        ${fy.html ? section(fy.kicker, `<div class="stack">${fy.html}</div>`) : ''}
        <div class="sec">${btn('Find a group', { go: '/connect/groups', cls: 'block', icon: 'search' })}</div>
        ${section('', `<div class="list">
          ${wbsOn ? row({ icon: 'book', title: 'Women\u2019s Bible Study', sub: campus().wbs.started ? `${campus().wbs.times} · week ${campus().wbs.week}` : `Starts ${campus().wbs.starts} · sign up now`, go: '/connect/womens' }) : ''}
          ${row({ icon: 'users', title: 'All ministries', sub: 'LCKids, LCYouth, LCYoungAdults, LCAdults and more', go: '/connect/ministries' })}
          ${row({ icon: 'cal', title: 'Events', sub: `${eventsHere().length} coming up at ${campus().name}`, go: '/connect/events' })}
          ${feature('prayerwall') ? row({ icon: 'pray', title: 'Prayer wall', sub: 'Pray for your church family', go: '/connect/prayerwall' }) : ''}
          ${row({ icon: 'star', title: 'Next steps', sub: 'Starting Point → Rooted → Baptism → Team → LifeGroup', go: '/connect/nextsteps' })}
          ${row({ icon: 'hand', title: 'Serve', sub: beforeChristmas() ? `Christmas Eve needs at ${campus().name}` : `Open spots at ${campus().name}`, go: '/connect/serve' })}
        </div>`)}
        </div>`,
    };
  });
  onInput('connect.search', el => {
    query = el.value;
    const r = document.getElementById('c-results'), m = document.getElementById('c-main');
    if (r) r.innerHTML = searchResults(query);
    if (m) m.hidden = !!query.trim();
  });

  /* ---------- /connect/ministries ---------- */
  const MIN_ICON = { kids: 'kids', youth: 'flame', youngadults: 'users', adults: 'users', womens: 'book', family: 'heart' };
  route('/connect/ministries', () => ({
    title: 'Ministries', tab: 'connect',
    html: `<div class="sec"><p class="muted small">Every LifeChurch ministry has a home here. Follow one to see its updates on Home.</p>
      ${MINISTRIES.filter(m => ministryOn(m.id)).map(m => {
        const M = MIN[m.id] || {};
        return `<button class="c-minc" data-go="/connect/ministry/${m.id}">
          <span class="c-minc-art">${M.img ? `<img src="${attr(M.img)}" alt="" loading="lazy" onerror="this.remove()">` : `<span class="art art-${M.art || 'default'}"></span>`}${icon(MIN_ICON[m.id] || 'users')}</span>
          <span class="c-minc-tx"><span class="c-minc-n">${esc(m.name)}</span><span class="li-s">${esc(m.tag)}</span><span class="c-minc-b">${esc(m.blurb)}</span></span>
          ${isFollowed(m.id) ? '<span class="tag tag-on">Following</span>' : ''}
        </button>`;
      }).join('')}</div>`,
  }));

  /* ---------- /connect/ministry/:id ---------- */
  function youthNights() {
    const c = campus();
    const nights = c.youth || CAMPUSES.reno.youth;
    return `${c.youth ? '' : `<div class="card accent"><p class="small"><b>Students from ${esc(c.name)} meet at the Reno campus.</b> ${esc(CAMPUSES.reno.address)}. Carpools leave from ${esc(c.name)}; ask at the Hub.</p></div>`}
      <div class="list">${nights.map(n => row({ icon: 'clock', title: n.who, sub: `${n.when} · Reno campus`, right: '' })).join('')}</div>`;
  }
  const youthBreak = () => christmasWeek() && campus().youthBreak ? `<div class="sec"><div class="card c-break"><div class="kicker">${icon('star')} Christmas break</div><p class="c-break-t">${esc(campus().youthBreak)}</p></div></div>` : '';
  function ministryNext(id) {
    const c = campus();
    switch (id) {
      case 'kids':
        return `${beforeChristmas() ? `<div class="card flat c-offline">${icon('star')}<span class="small">${esc(CHRISTMAS.kids)}</span></div>` : ''}${feature('checkin') ? '' : `<div class="card flat c-offline">${icon('info')}<span class="small">Kids check-in in the app is off at ${esc(c.name)} right now. Check in at the ${esc(c.checkinDesk.toLowerCase())}.</span></div>`}
          <div class="list">${row({ icon: 'book', title: 'This week\u2019s recap', sub: `${KIDS_LESSON.story} · questions for the car ride`, go: '/kids/recap' })}
          ${row({ icon: 'star', title: 'Verse challenge', sub: KIDS_LESSON.elementary.verse, go: '/kids/challenge' })}
          ${feature('surge') ? row({ icon: 'sparkle', title: 'Surge 2027', sub: `${c.name}: ${c.surge.dates}`, go: '/surge' }) : ''}
          ${row({ icon: 'pin', title: 'Rooms at ' + c.name, sub: Object.values(c.rooms).join(' · ') })}</div>`;
      case 'youth': return youthNights();
      case 'womens':
        if (!feature('wbs') || !c.wbs) return `<p class="small muted">Women\u2019s Bible Study isn\u2019t showing in the app at ${esc(c.name)} right now.</p>`;
        return `<div class="card accent"><div class="kicker">${esc(WBS.study)}</div><div class="h3">Starts ${esc(c.wbs.starts)}</div><p class="small muted">${esc(c.wbs.times)} · ${esc(c.wbs.room)} · ${WBS.weeks} weeks</p>${more('See the week 1 preview', { go: '/connect/womens' })}</div>`;
      case 'adults':
        return `<div class="list">${row({ icon: 'note', title: 'This week\u2019s LifeGroup guide', sub: GROUP_GUIDE.title, go: '/connect/guide' })}${row({ icon: 'heart', title: 'GriefShare and DivorceCare', sub: 'Holidays can be hard · both start Mon, Jan 11', go: '/connect/group/g10' })}${row({ icon: 'star', title: 'Rooted · spring cohort', sub: '10 weeks from Sun, Feb 21', go: '/connect/event/x-rooted' })}</div>`;
      case 'youngadults':
        return eventRow(eventById('e11'));
      case 'family':
        return `<div class="list">${row({ icon: 'book', title: 'What your kids learned Sunday', sub: KIDS_LESSON.story, go: '/kids/recap' })}${row({ icon: 'note', title: 'Family Advent devotional: Room for Jesus', sub: '5 minutes a day through Christmas', act: 'ext', arg: 'the family devotional' })}${row({ icon: 'book', title: 'Read Luke 2 together on Christmas Eve', sub: 'A simple family reading plan', act: 'connect.read', arg: 'Luke 2:8–14' })}${row({ icon: 'flame', title: 'Parenting teens: phones and faith', sub: 'Guide · 8 min read', act: 'ext', arg: 'the parenting guide' })}</div>`;
      default: return '';
    }
  }
  function ministryContent(id) {
    const items = {
      kids: [['play', 'Bigger Than the Storm · kids worship', 'Song · 3 min'], ['note', 'Preschool take-home sheet', 'PDF']],
      youth: [['play', 'LCYouth Christmas party recap', 'Video · 2 min'], ['note', 'Parent update: Winter Lock-In packing list', 'For parents']],
      youngadults: [['play', 'Better Together', 'Message · Pastor Dave Pretlove']],
      adults: [['play', 'Healing In Community', 'Message · Pastor Jericho Toilolo'], ['book', 'Rooted overview', 'What the 10 weeks cover']],
      womens: [['play', WBS.weekly[1].video, 'Video teaching · preview'], ['book', 'Ruth workbook', '$15 at the Hub']],
      family: [['play', 'The Family', 'Message · Pastor Tom Chism']],
    }[id] || [];
    return `<div class="list">${items.map(([ic, t, s]) => row({ icon: ic, title: t, sub: s, act: 'ext', arg: t })).join('')}</div>`;
  }
  route('/connect/ministry/:id', ({ id }) => {
    const m = MINISTRIES.find(x => x.id === id);
    if (!m) return { title: 'Ministry', html: off('Not found', 'That ministry isn\u2019t in the prototype.') };
    if (id === 'womens' && !feature('wbs')) return { title: m.name, tab: 'connect', html: off('Not available right now', `Women\u2019s Bible Study is switched off in the app at ${campus().name}. Ask at the Hub for details.`) };
    const M = MIN[id], c = campus();
    const groups = GROUPS.filter(g => M.groupFilter(g) && (g.campus === S.campus || g.campus === 'online'));
    const events = id === 'womens' ? eventsHere().filter(e => e.go === '/connect/womens')
      : eventsHere().filter(e => e.tags.includes(M.eventTag));
    const youthEvents = id === 'youth' ? allEvents().filter(e => e.tags.includes('youth') && (!e.campus || e.campus === 'reno')) : null;
    const primary = {
      kids: feature('checkin') ? btn(isChristmasEve() ? 'Check in for Christmas Eve' : 'Check in for Sunday', { go: '/kids/checkin', cls: 'block', icon: 'qr' }) : btn('Find a family group', { go: '/connect/groups', cls: 'block' }),
      youth: btn('Register: Winter Lock-In', { go: '/connect/event/e10', cls: 'block' }),
      youngadults: btn('Find a young adult group', { act: 'connect.findGroups', arg: 'Young adults', cls: 'block' }),
      adults: btn('Find a LifeGroup', { go: '/connect/groups', cls: 'block' }),
      womens: btn('Sign up and see week 1', { go: '/connect/womens', cls: 'block' }),
      family: btn(isSunday() ? 'Open today\u2019s kids recap' : 'Open Sunday\u2019s kids recap', { go: '/kids/recap', cls: 'block' }),
    }[id];
    const fol = isFollowed(id);
    const leaders = M.leaders();
    return {
      title: m.name, tab: 'connect',
      html: `<div class="c-hero">${M.img ? `<img src="${attr(M.img)}" alt="" onerror="this.remove()">` : `<div class="art art-${M.art || 'default'}"></div>`}
          <div class="c-hero-ov"><div class="kicker">${esc(m.tag)}</div><div class="c-hero-t">${esc(m.name)}</div><div class="c-hero-b">${esc(m.blurb)}</div></div></div>
        <div class="c-follow px"><span><b>${fol ? 'Following' : 'Follow'} ${esc(m.name)}</b><span class="li-s">${fol ? 'Updates show on Home and as notifications' : 'Get its updates on Home'}</span></span>${toggle(fol, 'connect.follow', id, `Follow ${m.name}`)}</div>
        ${id === 'youth' ? youthBreak() : ''}
        <div class="sec">${primary}</div>
        ${section(id === 'youth' ? 'Youth nights' : 'What\u2019s next', ministryNext(id))}
        ${id === 'youth' ? section('Events', youthEvents.length ? youthEvents.map(eventRow).join('') : '<p class="small muted">No youth events posted yet.</p>')
          : section('Events', events.length ? events.map(eventRow).join('') : `<p class="small muted">No ${esc(m.name)} events at ${esc(c.name)} right now.</p>`, { right: more('All', { go: '/connect/events' }) })}
        ${id === 'youth' ? section('Groups', '<p class="small muted">Students meet in small groups by grade during youth nights. No sign-up needed: just come.</p>')
          : section('Groups', groups.length ? groups.map(g => groupRow(g, { short: true })).join('') : `<p class="small muted">No ${esc(m.name)} groups listed at ${esc(c.name)} yet.</p>`)}
        ${section('Watch and read', ministryContent(id))}
        ${section('Leaders', `<div class="list">${leaders.map(l => staffByName(l.name) && window.staffRow ? staffRow(staffByName(l.name), l.role) : row({ icon: 'users', title: l.name, sub: l.role, right: '' })).join('')}</div>`)}
        ${section('Serve', `<div class="card flat"><p class="small">${esc(M.serve)}</p>${more('See open spots', { go: '/connect/serve' })}</div>`)}`,
    };
  });
  act('connect.follow', id => {
    const fol = isFollowed(id);
    const f = (S.followed || []).filter(x => x !== id), u = unfollowed().filter(x => x !== id);
    if (fol) u.push(id); else f.push(id);
    set({ followed: f, connectUnfollowed: u });
    toast(fol ? 'Unfollowed' : `Following ${MINISTRIES.find(m => m.id === id).name}`);
  });

  /* ---------- /connect/groups ---------- */
  const GF = { campus: 'mine', day: 'any', type: 'any', childcare: false };
  act('connect.findGroups', type => { GF.type = type || 'any'; go('/connect/groups'); });
  act('connect.gf', arg => {
    const [k, v] = arg.split(':');
    if (k === 'childcare') GF.childcare = !GF.childcare; else GF[k] = GF[k] === v && k !== 'campus' ? 'any' : v;
    render();
  });
  act('connect.gfReset', () => { Object.assign(GF, { campus: 'mine', day: 'any', type: 'any', childcare: false }); render(); });
  function chip(k, v, label, on) { return `<button class="chip ${on ? 'on' : ''}" aria-pressed="${on}" data-act="connect.gf" data-arg="${attr(k + ':' + v)}">${esc(label)}</button>`; }
  route('/connect/groups', () => {
    const c = campus();
    const list = GROUPS.filter(g => {
      if (GF.campus === 'mine' && !(g.campus === S.campus || g.campus === 'online')) return false;
      if (GF.campus !== 'mine' && GF.campus !== 'all' && g.campus !== GF.campus) return false;
      if (GF.day !== 'any' && g.day !== GF.day) return false;
      if (GF.type !== 'any' && g.type !== GF.type) return false;
      if (GF.childcare && !g.childcare) return false;
      return true;
    }).sort((a, b) => (a.campus === 'online') - (b.campus === 'online'));
    const days = DAYS.slice(1).concat('Sun');
    return {
      title: 'Find a group', tab: 'connect',
      html: `<div class="sec c-filters">
          <div class="c-fl">Campus</div><div class="chips">${chip('campus', 'mine', `${c.name} + online`, GF.campus === 'mine')}${chip('campus', otherCampus().id, otherCampus().name, GF.campus === otherCampus().id)}${chip('campus', 'online', 'Online', GF.campus === 'online')}${chip('campus', 'all', 'All', GF.campus === 'all')}</div>
          <div class="c-fl">Day</div><div class="chips c-row">${days.map(d => chip('day', d, d, GF.day === d)).join('')}</div>
          <div class="c-fl">Type</div><div class="chips">${TYPES.map(t => chip('type', t, t, GF.type === t)).join('')}${chip('childcare', '1', 'Childcare', GF.childcare)}</div>
        </div>
        <div class="sec"><div class="sec-h"><h2 class="h2">${list.length} group${list.length === 1 ? '' : 's'}</h2>${more('Clear', { act: 'connect.gfReset' })}</div>
          ${list.length ? list.map(g => groupRow(g)).join('') : `<div class="empty"><p>No groups match. Try another day, or include ${esc(otherCampus().name)} and online.</p></div>`}
          <div class="card flat"><p class="small muted">Can\u2019t find one that fits? We\u2019ll help you find a group or start one.</p>${more('Ask the groups team', { act: 'connect.askGroups' })}</div>
        </div>`,
    };
  });
  act('connect.askGroups', () => toast('The groups team will reach out this week'));

  /* ---------- /connect/group/:id ---------- */
  route('/connect/group/:id', ({ id }) => {
    const g = groupById(id);
    if (!g) return { title: 'Group', html: off('Not found', 'That group isn\u2019t in the prototype.') };
    const joined = inGroup(id), requested = (S.joinedGroups || []).includes(id) && !defaultGroups().includes(id);
    const care = g.type === 'Care';
    return {
      title: g.name, tab: 'connect',
      html: `<div class="c-ghero"><img src="${attr(groupImg(g))}" alt="" onerror="this.parentNode.remove()"></div><div class="sec"><div class="c-grp-top">${campusTag(g.campus)}<span class="tag">${esc(g.type)}</span>${g.childcare ? '<span class="tag">Childcare</span>' : ''}</div>
          <h1 class="h1 c-gtitle">${esc(g.name)}</h1><p class="muted">${esc(g.stage)}</p>
          <div class="list">${row({ icon: 'clock', title: `${DAY_NAMES[g.day]}s, ${g.time}`, sub: `Next: ${nextMeeting(g)}`, right: '' })}
            ${row({ icon: 'pin', title: g.where, sub: g.campus === 'online' ? 'Link sent when you join' : 'Address shared when you join', right: '' })}
            ${g.childcare ? row({ icon: 'kids', title: 'Childcare provided', sub: 'Kids play down the hall with a background-checked sitter', right: '' }) : ''}</div>
          ${christmasWeek() ? `<p class="small muted c-note">${icon('info')} ${care ? `Starts ${esc(fmtDay(CARE_START))}. The holidays can be hard; you\u2019re welcome to come even if you\u2019re not sure.` : esc(BACK_NOTE)}</p>` : ''}
          ${care ? '<p class="small muted c-note">What\u2019s shared in this group stays in this group.</p>' : ''}
        </div>
        <div class="sec">${joined
          ? `<div class="c-joined">${icon('check')}<span>${requested ? 'Request sent · the leader will reach out' : 'You\u2019re in this group'}</span></div>${btn(christmasWeek() ? 'Christmas week guide' : 'This week\u2019s guide', { go: '/connect/guide', cls: 'block', icon: 'note' })}`
          : btn(care ? 'Request to join' : 'Join this group', { act: 'connect.join', arg: id, cls: 'block' })}</div>
        ${section('Leader', `<div class="list">${row({ icon: 'users', title: g.leader, sub: 'Group leader', act: 'connect.msgLeader', arg: g.leader, right: '<span class="green small">Message</span>' })}</div>`)}
        ${care ? '' : section(joined ? 'Group chat' : 'Group chat preview', joined ? chatBox(id, CHAT.group(g)) : `<div class="c-chat c-locked">${CHAT.group(g).slice(0, 2).map(m => `<div class="c-msg"><span class="c-msg-who">${esc(m.who)}</span><span class="c-msg-t">${esc(m.text)}</span></div>`).join('')}<p class="small muted">Join to see the whole conversation.</p></div>`)}`,
    };
  });
  act('connect.join', id => {
    set({ joinedGroups: uniq((S.joinedGroups || []).concat(id)) });
    toast('Request sent. Leader will reach out');
  });
  act('connect.msgLeader', who => toast(`Message to ${who} would open in group chat`));
  act('connect.send', key => {
    const el = document.getElementById('c-chat-' + key);
    const v = el && el.value.trim(); if (!v) return;
    const chat = Object.assign({}, S.connectChat); chat[key] = (chat[key] || []).concat(v);
    S.connectChat = chat; save(); render();
    toast('Sent to the group');
  });

  /* ---------- /connect/womens ---------- */
  route('/connect/womens', () => {
    const c = campus(), o = otherCampus();
    if (!feature('wbs') || !c.wbs) return { title: 'Women\u2019s Bible Study', tab: 'connect', html: off('Not available right now', `Women\u2019s Bible Study is switched off in the app at ${c.name}. Ask at the Hub or call the church office.`) };
    const w = c.wbs, W = WBS.weekly[1], X = WBS_EXTRA[1] || {};
    const signed = (S.connectWbs || {})[S.campus];
    const otherLine = feature('wbs', o.id) && o.wbs ? `<p class="small muted c-also">${icon('pin')} Also at ${esc(o.name)}: ${esc(o.wbs.times)}, ${esc(o.wbs.room)} · starts ${esc(o.wbs.starts)}</p>` : '';
    return {
      title: 'Women\u2019s Bible Study', tab: 'connect',
      after: () => { if (W) markTask('wbs'); },
      html: `<div class="c-hero"><div class="art art-study"></div><div class="c-hero-ov"><div class="kicker">Women\u2019s Bible Study · ${esc(c.name)}</div><div class="c-hero-t">${esc(WBS.study)}</div><div class="c-hero-b">Starts ${esc(w.starts)} · ${WBS.weeks} weeks</div></div></div>
        <div class="sec">
          <div class="c-starts"><span class="kicker">Starts</span><span class="c-starts-d">${esc(w.starts)}</span><span class="small muted">${esc(w.times)}</span></div>
          <div class="list">${row({ icon: 'pin', title: `${w.room}, ${c.full}`, sub: c.address, right: '' })}${row({ icon: 'users', title: w.leader, sub: 'Study leader', right: '' })}${row({ icon: 'book', title: 'Ruth workbook', sub: '$15 at the Hub, or pick one up the first night', right: '' })}</div>
          ${otherLine}
          ${signed ? `<div class="c-joined">${icon('check')}<span>You\u2019re signed up at ${esc(c.name)}. See you ${esc(w.starts)}.</span></div>` : btn(`Sign up at ${c.name}`, { act: 'connect.wbsSignup', cls: 'block' })}
        </div>
        ${W ? `<div class="sec"><div class="kicker">Week 1 preview</div><h2 class="h2">${esc(W.title.replace(/^Week \d+:\s*/, ''))}</h2>
          <p class="small muted">Get a head start before ${esc(w.starts)}.</p>
          <button class="c-passage" data-act="connect.read" data-arg="${attr(W.passage)}">${icon('book')}<span>Read ${esc(W.passage)}</span>${icon('chev', 'li-chev')}</button>
          <blockquote class="c-verse"><p>${esc(scripture(W.key) || '')}</p><cite>${esc(W.key)} (WEB)</cite></blockquote></div>
        ${section('Week 1 reading plan', `<ol class="c-plan">${W.reading.map(r => `<li><span>${esc(r)}</span></li>`).join('')}</ol>`)}
        ${section('Session video', `<button class="c-video" data-act="connect.video" data-arg="${attr(W.video)}"><span class="art art-study"></span><span class="c-play">${icon('play')}</span><span class="c-video-t">${esc(W.video)}</span></button>`)}
        ${section('Week 1 discussion questions', `<ol class="c-qs">${W.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol>`)}
        ${X.prayer ? section('Pray before you start', `<div class="card accent"><p class="small">${esc(X.prayer)}</p></div>`) : ''}
        ${X.leaderNote ? section('', leaderNote(X.leaderNote)) : ''}` : section('Week 1', '<p class="muted small">Week 1 isn\u2019t loaded yet.</p>')}
        ${section('Group chat', chatBox('wbs-' + S.campus, CHAT.wbs()))}`,
    };
  });
  act('connect.wbsSignup', () => { set({ connectWbs: Object.assign({}, S.connectWbs, { [S.campus]: true }) }); toast(`Signed up. See you ${campus().wbs.starts}`); });
  act('connect.video', label => toast(`Playing ${label}`));
  act('connect.read', ref => {
    const t = scripture(ref);
    const key = CHAPTER_KEY[ref];
    const fallback = key && SCRIPTURE[key] ? `<p class="muted small">The full chapter opens in the Bible reader. Key verse (${esc(key)}):</p><p class="c-scripture">${esc(SCRIPTURE[key])}</p>` : '<p class="muted">Opens in the Bible reader.</p>';
    sheet(`<div class="kicker">World English Bible</div><h3 class="h3">${esc(ref)}</h3>${t ? `<p class="c-scripture">${esc(t)}</p>` : fallback}${more('Read in Bible App', { act: 'ext', arg: 'the Bible App' })}`);
  });
  function leaderNote(text) {
    if (isStaff()) return `<div class="card c-leader"><div class="kicker">For leaders</div><p class="small">${esc(text)}</p></div>`;
    return `<details class="c-details"><summary>For leaders</summary><p class="small muted">Only group leaders see this in the real app.</p><p class="small">${esc(text)}</p></details>`;
  }

  /* ---------- /connect/guide ---------- */
  route('/connect/guide', () => {
    const G = GROUP_GUIDE, mg = myGroups();
    return {
      title: 'LifeGroup guide', tab: 'connect',
      html: `<div class="sec"><div class="kicker">${esc(SERMON.series)} · ${esc(SERMON.part)}</div><h1 class="h1">${esc(SERMON.title)}</h1>
          <p class="muted small">${esc(G.title)}</p>
          ${G.note ? `<div class="card c-gnote">${icon('star')}<p class="small">${esc(G.note)}${mg.length && christmasWeek() ? ` ${esc(mg.map(g => g.name).join(', '))}: ${mg.length > 1 ? 'your groups are' : 'your group is'} back the week of Jan 4.` : ''}</p></div>` : ''}</div>
        ${section('Icebreaker', `<div class="card"><p>${esc(G.icebreaker)}</p></div>`)}
        ${section('Passage', `<button class="c-passage" data-act="connect.read" data-arg="${attr(G.passage)}">${icon('book')}<span>Read ${esc(G.passage)}</span>${icon('chev', 'li-chev')}</button>`)}
        ${section('Discuss', `<ol class="c-qs">${G.questions.map(q => `<li>${esc(q)}</li>`).join('')}</ol>`)}
        ${section('Pray', `<div class="card accent"><p class="small">${esc(G.prayer)}</p></div>`)}
        ${section('', leaderNote(G.leaderNote))}
        <div class="sec">${more('Watch Sunday\u2019s message', { go: '/watch' })}</div>`,
    };
  });

  /* ---------- /connect/prayerwall ---------- */
  route('/connect/prayerwall', () => {
    if (!feature('prayerwall')) return { title: 'Prayer wall', tab: 'connect', html: off('Prayer wall is off', 'The prayer wall is paused right now. You can still send a private request to the care team.') + `<div class="sec">${btn('Request prayer', { go: '/prayer', cls: 'block' })}</div>` };
    const mine = (S.prayerRequests || []).filter(r => r && (r.wall || r.share || r.shared || r.public || r.type === 'wall'))
      .map((r, i) => ({ id: r.id || 'mine' + i, name: 'You', text: r.text || '', praying: r.praying || 0, time: r.time || 'Just now', mine: true }));
    const items = mine.concat(PRAYER_WALL);
    return {
      title: 'Prayer wall', tab: 'connect',
      html: `<div class="sec"><p class="muted small">Requests shared by people at Reno and Sparks. Tap \u201cI prayed\u201d to let them know.</p>${btn('Request prayer', { go: '/prayer', cls: 'block', icon: 'pray' })}</div>
        <div class="sec">${items.map(p => {
          const did = (S.praying || []).includes(p.id);
          const n = (p.praying || 0) + (did ? 1 : 0);
          return `<div class="c-pr ${p.praise ? 'praise' : ''} ${p.mine ? 'mine' : ''}">
            <div class="c-pr-h">${p.praise ? '<span class="tag tag-on">Praise report</span>' : ''}<b>${esc(p.name)}</b><span class="muted tiny">${esc(p.time)}</span></div>
            <p>${esc(p.text)}</p>
            <div class="c-pr-f"><span class="muted small">${n} ${p.praise ? 'celebrating' : 'praying'}</span>${p.mine ? '<span class="tag">Your request</span>' : `<button class="c-pray ${did ? 'on' : ''}" data-act="connect.pray" data-arg="${attr(p.id)}" aria-pressed="${did}">${icon(did ? 'check' : p.praise ? 'heart' : 'pray')}<span>${did ? (p.praise ? 'Celebrated' : 'Prayed') : (p.praise ? 'Celebrate' : 'I prayed')}</span></button>`}</div>
          </div>`;
        }).join('')}</div>`,
    };
  });
  act('connect.pray', id => {
    const p = S.praying || [];
    const did = p.includes(id);
    set({ praying: did ? p.filter(x => x !== id) : p.concat(id) });
    if (!did) toast('Thanks for praying');
  });

  /* ---------- /connect/events and /connect/event/:id ---------- */
  const EF = { all: false, tag: 'any' };
  const ETAGS = [['any', 'All'], ['family', 'Family'], ['youth', 'Youth'], ['youngadult', 'Young adults'], ['adult', 'Adults']];
  act('connect.ef', arg => { const [k, v] = arg.split(':'); if (k === 'all') EF.all = !EF.all; else EF.tag = v; render(); });
  route('/connect/events', () => {
    const list = (EF.all ? allEvents() : eventsHere()).filter(e => EF.tag === 'any' || e.tags.includes(EF.tag));
    const xmas = list.filter(isXmasEvent).sort((a, b) => (XMAS_ORDER[a.id] ?? 9) - (XMAS_ORDER[b.id] ?? 9)), rest = list.filter(e => !isXmasEvent(e));
    return {
      title: 'Events', tab: 'connect',
      html: `<div class="sec"><div class="chips">${ETAGS.map(([v, l]) => `<button class="chip ${EF.tag === v ? 'on' : ''}" data-act="connect.ef" data-arg="tag:${v}">${l}</button>`).join('')}
          <button class="chip ${EF.all ? 'on' : ''}" data-act="connect.ef" data-arg="all:1" aria-pressed="${EF.all}">All campuses</button></div>
          <p class="small muted c-note">${EF.all ? 'Showing Reno and Sparks.' : `Showing ${esc(campus().name)} and both-campus events.`}</p></div>
        ${list.length ? '' : '<div class="sec"><div class="empty">No events match.</div></div>'}
        ${xmas.length ? `<section class="sec c-xsec"><div class="sec-h"><h2 class="h2 c-gold">${icon('star')} Christmas at LifeChurch</h2></div>${xmas.map(eventRow).join('')}</section>` : ''}
        ${rest.length ? section(xmas.length ? 'January and beyond' : 'Coming up', rest.map(eventRow).join('')) : ''}`,
    };
  });
  route('/connect/event/:id', ({ id }) => {
    const e = eventById(id);
    if (!e) return { title: 'Event', html: off('Not found', 'That event isn\u2019t in the prototype.') };
    const rs = (S.rsvps || []).includes(id);
    const where = e.campus ? `${CAMPUSES[e.campus].full} · ${CAMPUSES[e.campus].address}` : (id === 'e11' ? 'Mt. Rose Ski Tahoe · carpools from both campuses' : 'Both campuses: Reno and Sparks');
    const otherCampusNote = e.campus && e.campus !== S.campus ? `<p class="small muted c-note">${icon('info')} This event is at ${esc(CAMPUSES[e.campus].name)}, not your campus.</p>` : '';
    const art = e.id === 'x3' ? 'lights' : isXmasEvent(e) ? 'christmas' : /baptism/i.test(e.name) ? 'water' : /women/i.test(e.name) ? 'study' : /kids|surge|lock/i.test(e.name) ? 'kids' : 'start';
    const xc = CAMPUSES[e.campus || S.campus];
    const xTimes = e.christmas ? xc.christmas.filter(t => e.id === 'x1' ? t.when === 'midweek' : t.when === 'christmaseve') : [];
    const xmasBlock = e.christmas ? `
          <div class="c-xtimes"><div class="kicker c-gold">Christmas at ${esc(xc.name)}</div>${xc.christmas.map(t => `<div class="c-xtime ${xTimes.includes(t) ? 'on' : ''}"><span>${esc(t.day)}</span><b>${esc(t.time)}</b></div>`).join('')}</div>
          <div class="card flat c-offline">${icon('kids')}<span class="small">${esc(CHRISTMAS.kids)}</span></div>
          <p class="small muted">${esc(CHRISTMAS.stream)}. ${esc(CHRISTMAS.offering)}.</p>` : '';
    return {
      title: e.name, tab: 'connect',
      html: `<div class="c-hero ${e.img ? 'c-hero-ph' : ''}"><div class="art art-${art}"></div>${e.img ? `<img class="c-hero-img" src="${attr(e.img)}" alt="" onerror="this.remove()">` : ''}<div class="c-hero-ov"><div class="kicker">${esc(e.when)}</div><div class="c-hero-t">${esc(e.name)}</div></div></div>
        <div class="sec"><div class="c-grp-top">${campusTag(e.campus)}${e.tags.map(t => `<span class="tag">${esc((ETAGS.find(x => x[0] === t) || [t, t === 'guest' ? 'New here' : t === 'senior' ? '60+' : t])[1])}</span>`).join('')}</div>
          ${otherCampusNote}
          <p>${esc(EVENT_INFO[id] || '')}</p>
          ${xmasBlock}
          <div class="list">${row({ icon: 'clock', title: e.when, right: '' })}${row({ icon: 'pin', title: where, right: '' })}</div></div>
        <div class="sec">
          ${e.go ? btn(e.action, { go: e.go, cls: 'block' })
            : rs ? `<div class="c-joined">${icon('check')}<span>You\u2019re signed up. We\u2019ll remind you the day before.</span></div>`
            : btn(e.action, { act: 'connect.rsvp', arg: id, cls: 'block' })}
          <div class="c-acts"><button class="btn ghost sm" data-act="connect.cal" data-arg="${attr(e.name)}">${icon('cal')}<span>Add to calendar</span></button>${isXmasEvent(e) ? `<button class="btn ghost sm" data-go="/invite">${icon('share')}<span>Invite a friend</span></button>` : `<button class="btn ghost sm" data-act="connect.share" data-arg="${attr(e.name)}">${icon('share')}<span>Invite a friend</span></button>`}</div>
          ${rs && !e.go ? more('Cancel sign-up', { act: 'connect.rsvp', arg: id }) : ''}
        </div>`,
    };
  });
  act('connect.rsvp', id => {
    const r = S.rsvps || [], had = r.includes(id);
    set({ rsvps: had ? r.filter(x => x !== id) : r.concat(id) });
    toast(had ? 'Sign-up cancelled' : 'You\u2019re signed up');
  });
  act('connect.cal', name => toast(`${name} added to your calendar`));
  act('connect.share', name => toast(`Invite link for ${name} copied`));

  /* ---------- /connect/nextsteps ---------- */
  const STEPS = [
    { id: 'sp', name: 'Starting Point', desc: 'Sun, Jan 24 · lunch with our pastors: our story, beliefs and how to get connected.', go: '/connect/event/e8', ev: 'e8' },
    { id: 'rooted', name: 'Rooted', desc: 'A 10-week group experience that builds habits of prayer, Scripture, generosity and serving.', go: '/connect/event/x-rooted', ev: 'x-rooted' },
    { id: 'baptism', name: 'Baptism', desc: 'Go public with your faith. Next Baptisms Sunday is Feb 7.', go: '/connect/event/e2', ev: 'e2' },
    { id: 'team', name: 'Join a Team', desc: 'Use your gifts on a Sunday team: kids, guest services, worship, production.', go: '/connect/serve' },
    { id: 'group', name: 'LifeGroup', desc: 'Do life with a few people who know your name, every week.', go: '/connect/groups' },
  ];
  const STEPS_DONE = { guest: [], youngadult: ['sp', 'rooted', 'baptism'], parent: ['sp', 'baptism'], older: ['sp', 'rooted', 'baptism', 'team'], staff: ['sp', 'rooted', 'baptism', 'team'] };
  function stepState(s) {
    if ((STEPS_DONE[S.persona] || []).includes(s.id)) return 'done';
    if (s.id === 'group' && myGroups().length) return 'done';
    if (s.id === 'team' && Object.keys(serveState()).length) return 'pending';
    if (s.ev && (S.rsvps || []).includes(s.ev)) return 'pending';
    return 'todo';
  }
  route('/connect/nextsteps', () => {
    const st = STEPS.map(stepState);
    const done = st.filter(x => x === 'done').length;
    const cur = st.findIndex(x => x === 'todo');
    return {
      title: 'Next steps', tab: 'connect',
      html: `<div class="sec"><div class="kicker">${esc(persona().first === 'friend' ? 'Your path' : persona().first + '\u2019s path')}</div><h1 class="h1">${done === STEPS.length ? 'You\u2019ve taken every step' : `${done} of ${STEPS.length} steps`}</h1>
          <div class="bar"><i style="width:${Math.round(done / STEPS.length * 100)}%"></i></div></div>
        <div class="sec"><ol class="c-steps">${STEPS.map((s, i) => {
          const state = st[i], isCur = i === cur;
          return `<li class="c-step ${state} ${isCur ? 'cur' : ''}"><span class="c-step-dot">${state === 'done' ? icon('check') : i + 1}</span>
            <div class="c-step-tx"><div class="c-step-n">${esc(s.name)} ${state === 'pending' ? '<span class="tag tag-on">Signed up</span>' : ''}${isCur ? '<span class="tag tag-on">Next</span>' : ''}</div>
            <p class="small muted">${esc(s.desc)}</p>
            ${isCur ? btn(s.id === 'team' ? 'See open spots' : s.id === 'group' ? 'Find a group' : 'Sign up', { go: s.go }) : state !== 'done' ? more('Learn more', { go: s.go }) : ''}</div></li>`;
        }).join('')}</ol></div>`,
    };
  });

  /* ---------- /connect/serve ---------- */
  // Serving slots. Christmas week: this Sunday (Dec 20, until noon), Christmas Eve (until the 4:30 service), Dec 27,
  // Jan 3, Jan 10. Later in the year (Surge): the next five Sundays, with no Christmas Eve slot.
  const XMAS_SLOTS = [
    { key: 0, date: new Date(2026, 11, 20), until: new Date(2026, 11, 20, 12), label: 'This Sunday' },
    { key: 1, date: new Date(2026, 11, 24), until: new Date(2026, 11, 24, 17), label: 'Christmas Eve', eve: true },
    { key: 2, date: new Date(2026, 11, 27), until: new Date(2026, 11, 27, 12) },
    { key: 3, date: new Date(2027, 0, 3), until: new Date(2027, 0, 3, 12) },
    { key: 4, date: new Date(2027, 0, 10), until: new Date(2027, 0, 10, 12) },
  ];
  function sundays(n) {
    const t = now(), d = new Date(t); d.setHours(0, 0, 0, 0);
    let diff = (7 - d.getDay()) % 7; if (diff === 0 && t.getHours() >= 12) diff = 7;
    d.setDate(d.getDate() + diff);
    return Array.from({ length: n }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() + i * 7); return x; });
  }
  function slots() {
    const t = now();
    const x = XMAS_SLOTS.filter(s => t < s.until);
    if (x.length >= 3) return x;
    const keys = [0, 2, 3, 4];
    return sundays(4).map((date, i) => ({ key: keys[i], date, label: i === 0 ? 'This Sunday' : '' }));
  }
  // [slot key, team, role, time, urgent, needs background check]
  const NEEDS = {
    reno: [
      [0, 'LCKids', 'Preschool room helper', '9:00 AM', true, true], [0, 'Guest Services', 'Parking team', '10:45 AM', false, false], [0, 'Hub', 'Cocoa, Cookies & Christmas Lights hosts', 'After the 10:45 service', false, false],
      [1, 'Guest Services', 'Parking team (we expect full lots)', '3:00 & 4:30 PM', true, false], [1, 'Guest Services', 'Greeters, main doors', '3:00 PM', true, false],
      [1, 'Guest Services', 'Candle lighters and ushers', '4:30 PM', true, false], [1, 'LCKids', 'Nursery helper (Room 102)', '3:00 PM', true, true],
      [1, 'Guest Services', 'Family activity pack table', '4:30 PM', false, false], [1, 'Production', 'Live stream camera', '3:00 & 4:30 PM', false, false],
      [2, 'LCKids', 'Elementary helper (holiday short-staffed)', '10:45 AM', true, true], [2, 'Guest Services', 'Greeter, main doors', '9:00 AM', false, false],
      [3, 'Production', 'Camera operator (training provided)', '9:00 AM', false, false], [3, 'Café', 'Coffee bar', '10:45 AM', false, false],
      [4, 'LCKids', 'Elementary small group leader', '10:45 AM', false, true], [4, 'Hub', 'Hub table host (new year sign-ups)', '9:00 AM', false, false],
    ],
    sparks: [
      [0, 'LCKids', 'Nursery helper (Room A)', '10:45 AM', true, true], [0, 'Guest Services', 'Hot cocoa table, front doors', '9:00 AM', false, false],
      [1, 'Guest Services', 'Sparks parking team', '3:00 & 4:30 PM', true, false], [1, 'Guest Services', 'Greeters, front doors', '4:30 PM', true, false],
      [1, 'Guest Services', 'Candle lighters and ushers', '3:00 PM', true, false], [1, 'LCKids', 'Nursery and preschool helper (Rooms A–B)', '4:30 PM', true, true],
      [1, 'Worship', 'Christmas choir (one rehearsal Wed)', '3:00 & 4:30 PM', false, false],
      [2, 'Guest Services', 'Sparks parking team', '9:00 AM', true, false], [2, 'Café', 'Coffee bar', '9:00 AM', false, false],
      [3, 'Worship', 'Acoustic guitar', '9:00 AM', false, false], [3, 'LCKids', 'Gym elementary leader', '9:00 AM', false, true],
      [4, 'Hub', 'Hub table host (new year sign-ups)', '10:45 AM', false, false],
    ],
  };
  function serveNeeds() {
    const sl = slots();
    const out = {};
    (NEEDS[S.campus] || []).forEach(([k, team, role, time, urgent, bg], i) => {
      const slot = sl.find(s => s.key === k);
      if (slot) out[`${S.campus}-${i}`] = { slot, date: slot.date, team, role, time, urgent, bg: bg || team === 'LCYouth' };
    });
    return out;
  }
  route('/connect/serve', () => {
    const needs = serveNeeds(), sl = slots(), st = serveState();
    const bySlot = sl.map(slot => Object.entries(needs).filter(([, n]) => n.slot === slot).sort((a, b) => b[1].urgent - a[1].urgent));
    const eve = sl.find(s => s.eve);
    const needCard = ([id, n]) => {
      const pend = st[id] === 'pending';
      return `<div class="c-need ${n.urgent ? 'urgent' : ''}"><div class="c-need-h">${n.urgent ? `<span class="c-urgent">${icon('alert')} Urgent</span>` : ''}<span class="tag">${esc(n.team)}</span>${n.bg ? '<span class="tag">Background check</span>' : ''}</div>
        <div class="c-need-r">${esc(n.role)}</div><div class="small muted">${esc(fmtDay(n.date))} · ${esc(n.time)}</div>
        ${pend ? `<div class="c-pend">${icon('clock')} Pending leader approval</div>` : `<button class="btn ghost sm" data-act="connect.help" data-arg="${attr(id)}">${icon('hand')}<span>I can help</span></button>`}</div>`;
    };
    const head = slot => slot.eve ? `${icon('star')} Christmas Eve · ${fmtDay(slot.date)}` : slot.label ? `${slot.label} · ${fmtDay(slot.date)}` : fmtDay(slot.date);
    return {
      title: 'Serve', tab: 'connect',
      html: `<div class="sec"><div class="kicker">${esc(campus().full)}</div><h1 class="h1">Open spots</h1>
          <p class="small muted">Tap \u201cI can help\u201d and the team leader confirms your spot. Kids roles need a background check and a short training first.</p>
          ${eve ? `<div class="card c-xneed"><div class="kicker c-gold">${icon('star')} Our biggest services of the year</div><p class="small">Christmas Eve at ${esc(campus().name)}: ${esc(xmasTimes().split(' · ').pop())}. We need parking, greeters, candle lighters and nursery helpers so guests feel at home.</p></div>` : ''}
          ${feature('surge') && !eve ? `<div class="card accent"><div class="h3">Surge crew</div><p class="small muted">${esc(campus().name)}: ${esc(campus().surge.dates)}. Crew sign-ups open in March.</p>${more('About Surge', { go: '/surge' })}</div>` : ''}</div>
        ${sl.map((slot, i) => bySlot[i].length ? `<section class="sec ${slot.eve ? 'c-xsec' : ''}"><div class="sec-h"><h2 class="h2 ${slot.eve ? 'c-gold' : ''}">${head(slot)}</h2></div>${bySlot[i].map(needCard).join('')}</section>` : '').join('')}`,
    };
  });
  act('connect.help', id => {
    set({ connectServe: Object.assign({}, S.connectServe, { [id]: 'pending' }) });
    const n = serveNeeds()[id];
    toast(n && n.bg ? 'Sent to the leader. A background check comes next.' : 'Sent. The team leader will confirm your spot.');
  });
})();
