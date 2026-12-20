// Worship: song requests and the Christmas Eve carol vote, built to get people taking part before Sunday.
// Members vote for carols, request a song with a short "why", say "Me too" to other requests, and see the set.
// The worship team sees every request (private notes too), the live tally, and plans requests into a Sunday.
// Home cards and inbox lines for this live in home.js (songVote, songSet, songResult, songEve).
(() => {
  const song = id => SONGS.find(s => s.id === id) || { id, title: id, by: '' };
  const d = a => new Date(a[0], a[1], a[2], a[3] || 0, a[4] || 0);
  // Voting is open until Tuesday noon of Christmas week; results stand until Christmas Day.
  const voteState = () => { const t = now(); return t < d(SONG_VOTE.closesAt) ? 'open' : t < d(SONG_VOTE.endsAt) ? 'closed' : 'off'; };
  const myVotes = () => S.songVotes || [];
  const myRequests = () => S.songRequests || [];
  const meToo = () => S.songMeToo || [];
  // Live tally: everyone else's votes plus this person's.
  function tally() {
    const t = SONG_VOTE.shortlist.map(id => ({ id, n: (SONG_VOTE.base[id] || 0) + (myVotes().includes(id) ? 1 : 0) }));
    return t.sort((a, b) => b.n - a.n);
  }
  const voters = () => SONG_VOTE.voters + (myVotes().length ? 1 : 0);
  const topPicks = () => tally().slice(0, 3).map(x => x.id);
  const eveSet = () => topPicks().concat(SONG_VOTE.closers);
  const planned = () => S.songPlanned || {};
  const publicRequests = () => SONG_REQUESTS.filter(r => !r.private);
  const fmtN = n => n.toLocaleString('en-US');

  // Shared with home.js through window so Home cards and the inbox can show the same numbers.
  window.WORSHIP = { voteState, myVotes, tally, voters, topPicks, eveSet, song, myRequests, planned };

  function bars(opts = {}) {
    const t = tally(), max = t[0].n, total = t.reduce((a, x) => a + x.n, 0), top = topPicks();
    return `<div class="w-bars">${t.map(x => `<div class="w-bar ${top.includes(x.id) ? 'w-top' : ''}">
      <div class="w-bar-l"><span>${esc(song(x.id).title)}</span>${opts.mine !== false && myVotes().includes(x.id) ? `<span class="w-mine">${icon('check')} You</span>` : ''}<b>${Math.round(x.n / total * 100)}%</b></div>
      <div class="w-bar-t"><i style="width:${(x.n / max * 100).toFixed(1)}%"></i></div></div>`).join('')}</div>
      ${opts.foot === false ? '' : `<p class="tiny muted">${fmtN(voters())} people at Reno and Sparks have voted.</p>`}`;
  }

  function voteSection() {
    const st = voteState();
    if (st === 'off') return section('Christmas carol vote', `<div class="card flat"><p class="small muted">The carol vote opens again in December. Song requests are open all year.</p></div>`);
    if (st === 'closed') {
      const mine = myVotes().filter(id => topPicks().includes(id));
      return section('The carols are in', `<div class="card w-card">
        <p class="small">${isChristmasEve() ? 'Tonight' : 'On Christmas Eve'} we\u2019ll sing the three carols you picked, then close with ${esc(song(SONG_VOTE.closers[0]).title)} and ${esc(song('silent').title)} by candlelight.</p>
        ${mine.length ? `<p class="w-win">${icon('star')} ${mine.length === 1 ? 'Your pick made it' : `${mine.length} of your picks made it`}: ${mine.map(id => esc(song(id).title)).join(', ')}</p>` : ''}
        ${bars()}</div>`);
    }
    const v = myVotes(), left = SONG_VOTE.picks - v.length;
    return section('Your vote', `<div class="card w-card">
      <p class="small">Choose up to ${SONG_VOTE.picks}. The top three are sung at every Christmas Eve service at both campuses. Voting closes ${esc(SONG_VOTE.closes)}.</p>
      <div class="w-picks" role="group" aria-label="Carols">${SONG_VOTE.shortlist.map(id => {
        const on = v.includes(id), full = !on && left <= 0;
        return `<button class="w-pick ${on ? 'on' : ''}" data-act="worship.vote" data-arg="${id}" aria-pressed="${on}" ${full ? 'aria-disabled="true"' : ''}>
          <span class="w-pick-c">${on ? icon('check') : ''}</span><span class="w-pick-t"><b>${esc(song(id).title)}</b><span>${esc(song(id).by)}</span></span></button>`;
      }).join('')}</div>
      <p class="tiny muted w-left">${v.length ? (left ? `${left} more pick${left === 1 ? '' : 's'} left. ` : 'All 3 picked. Tap one to swap it. ') : ''}You can change your picks until ${esc(SONG_VOTE.closes)}.</p>
      ${v.length ? `<div class="w-results"><div class="kicker">Results so far</div>${bars()}</div>` : `<p class="tiny muted">Vote to see the results so far.</p>`}
      ${v.length ? more('Share the vote with a friend', { act: 'worship.share' }) : ''}</div>`);
  }

  function setRows(list, opts = {}) {
    return `<ol class="w-set">${list.map((x, i) => {
      const s = song(x.song || x), mine = myVotes().includes(s.id) || myRequests().some(r => r.song === s.id);
      return `<li><span class="w-n">${i + 1}</span><span class="w-set-t"><b>${esc(s.title)}</b><span>${esc(s.by)}${x.note ? ` · ${esc(x.note)}` : ''}</span></span>${mine ? `<span class="tag tag-on">Your pick</span>` : x.requests ? `<span class="tag">${x.requests} requests</span>` : ''}</li>`;
    }).join('')}</ol>${opts.listen === false ? '' : `<div class="w-listen">${more('Listen on Spotify', { act: 'ext', arg: 'the LifeChurch playlist on Spotify' })}${more('Apple Music', { act: 'ext', arg: 'the LifeChurch playlist on Apple Music' })}</div>`}`;
  }

  function setSection() {
    if (isChristmasEve()) return section('Tonight\u2019s carols', setRows(eveSet().map((id, i) => ({ song: id, note: i < 3 ? 'Picked by the church' : id === 'silent' ? 'Candlelight' : '' }))));
    if (isSunday()) return section('Today\u2019s songs', setRows(SET_TODAY));
    return section('Sunday\u2019s songs', `<p class="small muted">What we sang on Sunday, Dec 20.</p>${setRows(SET_TODAY)}`);
  }

  let query = '';
  function catalog(q) {
    q = q.trim().toLowerCase();
    const list = SONGS.filter(s => s.id !== 'silent' && (!q || `${s.title} ${s.by}`.toLowerCase().includes(q)));
    if (!list.length) return `<p class="small muted w-none">No songs match \u201c${esc(q)}\u201d. We can only play songs in our licensed catalog, but tell us anyway and we\u2019ll look.</p>${more('Suggest a song we don\u2019t have', { act: 'worship.suggest', arg: q })}`;
    return `<div class="list w-cat">${list.slice(0, q ? 12 : 6).map(s => {
      const asked = myRequests().some(r => r.song === s.id);
      return `<button class="li" data-act="worship.request" data-arg="${s.id}"><span class="li-ic">${icon('music')}</span><span class="li-tx"><span class="li-t">${esc(s.title)}</span><span class="li-s">${esc(s.by)}</span></span><span class="li-r">${asked ? '<span class="tag tag-on">Requested</span>' : '<span class="w-req">Request</span>'}</span></button>`;
    }).join('')}</div>${q ? '' : `<p class="tiny muted">Search to see all ${SONGS.length - 1} songs in our catalog.</p>`}`;
  }

  function requestStatus(r) {
    const p = planned()[r.id];
    if (p) return `<span class="tag tag-on">${icon('check')} Planned for ${esc(p)}</span>`;
    return `<span class="tag">Sent to the ${esc(campus().name)} worship team</span>`;
  }
  function myRequestsSection() {
    const mine = myRequests();
    if (!mine.length) return '';
    return section('Your requests', `<div class="w-reqs">${mine.map(r => `<div class="card flat w-myreq"><div class="w-rq-h"><b>${esc(song(r.song).title)}</b>${requestStatus(r)}</div>
      ${r.note ? `<p class="small">\u201c${esc(r.note)}\u201d</p>` : ''}<p class="tiny muted">${esc(r.sunday)} · ${r.share ? 'Your note is shared with the church' : 'Only the worship team sees your note'}</p></div>`).join('')}</div>`);
  }

  function communitySection() {
    return section('Requests from the church', `<p class="small muted">Say \u201cMe too\u201d to a request and the worship team sees it. Some of the stories behind them:</p>
      <div class="w-reqs">${publicRequests().map(r => {
        const on = meToo().includes(r.id);
        return `<div class="card flat w-rq"><div class="w-rq-h"><b>${esc(song(r.song).title)}</b>${r.planned ? `<span class="tag tag-on">Sung ${esc(r.planned.toLowerCase())}</span>` : campusTag(r.campus)}</div>
          <p class="small">\u201c${esc(r.note)}\u201d</p>
          <div class="w-rq-f"><span class="tiny muted">${esc(r.name)} · ${esc(r.time)}</span><button class="w-me ${on ? 'on' : ''}" data-act="worship.metoo" data-arg="${r.id}" aria-pressed="${on}">${icon('heart')}<span>Me too · ${r.metoo + (on ? 1 : 0)}</span></button></div></div>`;
      }).join('')}</div>`);
  }

  route('/worship', () => {
    if (!feature('songs')) return { title: 'Worship', html: `<div class="empty">Song requests are switched off for ${esc(campus().name)}.</div>` };
    const st = voteState();
    return {
      title: 'Worship', tab: 'home',
      html: `<div class="w-hero"><img src="media/hero-worship.jpg" alt="" onerror="this.remove()"><div class="w-hero-ov">
          <div class="kicker">Worship · ${esc(campus().name)}</div><div class="w-hero-t">${st === 'open' ? 'Pick the carols for Christmas Eve' : 'Request a song'}</div>
          <div class="w-hero-b">${st === 'open' ? `${fmtN(voters())} people have voted. Closes ${esc(SONG_VOTE.closes)}.` : 'Tell the worship team what song you need to sing, and why.'}</div></div></div>
        ${st === 'open' ? voteSection() : ''}
        ${isServiceDay() ? setSection() : ''}
        ${st !== 'open' ? voteSection() : ''}
        ${section('Request a song', `<p class="small muted">For a Sunday in the new year. The worship team reads every request and plans sets two weeks out.</p>
          <label class="c-search w-search">${icon('search')}<input class="input" type="search" placeholder="Search songs or artists" aria-label="Search songs or artists" data-input="worship.search" value="${attr(query)}"></label>
          <div id="w-cat">${catalog(query)}</div>`)}
        ${section('Playlists', playlistShelf(), { right: more('All', { go: '/playlists' }) })}
        ${window.staffRow ? section('Your worship team', `<div class="list">${['nate-teel', 'ashton-whitley'].map(id => staffRow(staffById(id))).join('')}</div>`) : ''}
        ${myRequestsSection()}
        ${communitySection()}
        ${isServiceDay() ? '' : setSection()}
        <p class="tiny muted w-foot">We plan every set from our CCLI-licensed song catalog and can\u2019t play every request, but we pray over all of them.</p>`,
    };
  });

  onInput('worship.search', el => { query = el.value; const c = document.getElementById('w-cat'); if (c) c.innerHTML = catalog(query); });

  act('worship.vote', id => {
    if (voteState() !== 'open') return toast('Voting has closed');
    let v = myVotes().slice();
    if (v.includes(id)) v = v.filter(x => x !== id);
    else if (v.length >= SONG_VOTE.picks) return toast(`You\u2019ve picked ${SONG_VOTE.picks}. Tap one of your picks to swap it out.`);
    else v.push(id);
    const first = !myVotes().length && v.length;
    set({ songVotes: v });
    if (first) toast('Vote counted. Here are the results so far.');
  });
  act('worship.share', () => toast('Share sheet: \u201cHelp pick the carols for Christmas Eve at LifeChurch\u201d'));
  act('worship.metoo', id => {
    const on = meToo().includes(id);
    set({ songMeToo: on ? meToo().filter(x => x !== id) : meToo().concat(id) });
    if (!on) toast('The worship team will see that you asked too');
  });

  // Request sheet: pick a Sunday, say why (optional), choose who sees the note.
  let draft = null;
  function requestSheet() {
    const s = song(draft.song);
    sheet(`<h3 class="h3">Request \u201c${esc(s.title)}\u201d</h3><p class="small muted">${esc(s.by)} · goes to the ${esc(campus().name)} worship team</p>
      <div class="kicker w-sk">Which Sunday?</div>
      <div class="chips">${SONG_SUNDAYS.concat('Any Sunday').map(x => `<button class="chip ${draft.sunday === x ? 'on' : ''}" data-act="worship.dSunday" data-arg="${attr(x)}" aria-pressed="${draft.sunday === x}">${esc(x)}</button>`).join('')}</div>
      <label class="kicker w-sk" for="w-note">Why this song? (optional)</label>
      <textarea class="input w-note" id="w-note" rows="3" maxlength="200" placeholder="A memory, a prayer, a reason. The team loves to know.">${esc(draft.note)}</textarea>
      <div class="w-share"><span class="small">Share my note with the church</span>${toggle(draft.share, 'worship.dShare', '', 'Share my note with the church')}</div>
      <p class="tiny muted">${draft.share ? 'Your first name and note show under \u201cRequests from the church\u201d after a quick check by staff.' : 'Only the worship team sees your note.'}</p>
      ${btn('Send request', { act: 'worship.send', cls: 'block' })}`);
  }
  const keepNote = () => { const n = document.getElementById('w-note'); if (n && draft) draft.note = n.value; };
  act('worship.request', id => {
    if (myRequests().some(r => r.song === id)) return toast('You already requested this one. See \u201cYour requests\u201d.');
    draft = { song: id, sunday: 'Any Sunday', note: '', share: false };
    requestSheet();
  });
  act('worship.dSunday', x => { keepNote(); draft.sunday = x; requestSheet(); });
  act('worship.dShare', () => { keepNote(); draft.share = !draft.share; requestSheet(); });
  act('worship.send', () => {
    keepNote();
    const r = { id: `u${Date.now()}`, song: draft.song, sunday: draft.sunday, note: draft.note.trim().slice(0, 200), share: draft.share, name: S.persona === 'guest' ? 'Guest' : PERSONAS[S.persona].first, campus: S.campus, time: 'Just now' };
    draft = null; closeSheet();
    set({ songRequests: myRequests().concat(r) });
    toast(`Sent. We\u2019ll let you know if it\u2019s in a set.`);
  });
  act('worship.suggest', q => toast(`Thanks. We\u2019ll look for \u201c${q}\u201d and check its license.`));

  /* ---------- Staff: worship team view ---------- */
  route('/staff/songs', () => {
    if (S.persona !== 'staff') return { title: 'Song requests', html: '<div class="empty">This page is for staff.</div>' };
    const st = voteState();
    const all = SONG_REQUESTS.filter(r => r.campus === S.campus).concat(myRequests().filter(r => r.campus === S.campus))
      .concat(SONG_REQUESTS.filter(r => r.campus !== S.campus && !r.private).map(r => Object.assign({ other: true }, r)));
    const reqRow = r => {
      const p = planned()[r.id] || (r.planned ? 'today' : '');
      return `<div class="card flat w-srq ${r.other ? 'w-other' : ''}"><div class="w-rq-h"><b>${esc(song(r.song).title)}</b>${r.private ? '<span class="tag">Private note</span>' : r.share === false ? '<span class="tag">Private note</span>' : '<span class="tag">Shared</span>'}${r.other ? campusTag(r.campus) : ''}</div>
        ${r.note ? `<p class="small">\u201c${esc(r.note)}\u201d</p>` : ''}
        <div class="w-rq-f"><span class="tiny muted">${esc(r.name)} · ${esc(r.time)}${r.metoo ? ` · ${r.metoo + (meToo().includes(r.id) ? 1 : 0)} said me too` : ''}${r.sunday ? ` · for ${esc(r.sunday)}` : ''}</span>
        ${r.other ? '' : p ? `<span class="tag tag-on">${icon('check')} ${p === 'today' ? 'In today\u2019s set' : `Planned for ${esc(p)}`}</span>` : `<button class="w-plan" data-act="worship.plan" data-arg="${r.id}">Plan for ${esc(SONG_SUNDAYS[1])}</button>`}</div></div>`;
    };
    return {
      title: 'Song requests', tab: 'staff',
      html: `<div class="sec"><div class="kicker">Worship team · ${esc(campus().name)}</div><h1 class="h1">Song requests</h1>
          <p class="small muted">Requests and the carol vote from the app. Planning a request tells the person their song is coming.</p></div>
        ${section(st === 'open' ? `Carol vote · closes ${SONG_VOTE.closes}` : 'Carol vote · closed', `<div class="card w-card">${bars({ mine: false })}
          <p class="small"><b>Christmas Eve set:</b> ${eveSet().map(id => esc(song(id).title)).join(' · ')}</p>
          <p class="tiny muted">The top three update until voting closes. ${esc(song('lightworld').title)} and ${esc(song('silent').title)} always close the service.</p></div>`)}
        ${section(`Requests at ${campus().name}`, `<div class="w-reqs">${all.filter(r => !r.other).map(reqRow).join('') || '<p class="small muted">No requests yet.</p>'}</div>`)}
        ${section(`Shared at ${otherCampus().name}`, `<div class="w-reqs">${all.filter(r => r.other).map(reqRow).join('')}</div>`)}
        <p class="tiny muted w-foot">Private notes never show in the app. Shared notes appear after a staff check, first name only.</p>`,
    };
  });
  act('worship.plan', id => {
    set({ songPlanned: Object.assign({}, planned(), { [id]: SONG_SUNDAYS[1] }) });
    toast(`Planned for ${SONG_SUNDAYS[1]}. They\u2019ll get a notification.`);
  });

  /* ---------- Playlists: worship for adults, and songs to follow up Sunday school with kids ---------- */
  // Song titles and artists are real; which songs LifeChurch sings, and the playlists, are sample content.
  const KID_EXTRA = [
    { title: 'Jesus Loves Me', by: 'Traditional' }, { title: 'This Little Light of Mine', by: 'Traditional' },
    { title: 'My God Is So Big', by: 'Traditional' }, { title: 'He\u2019s Got the Whole World in His Hands', by: 'Traditional' },
  ];
  // One "try this" per Sunday class song, so the songs carry the lesson home.
  const KID_PROMPTS = {
    'Go Tell It on the Mountain': 'Shout the name of someone you could tell the good news to at every chorus.',
    'Joy to the World': 'Before you sing, everyone names one thing that gave them joy today.',
    'Away in a Manger': 'A quiet one for bedtime. Ask: where did baby Jesus sleep, and why?',
    'Angels We Have Heard on High': 'Who can hold the long \u201cGloria\u201d the longest? Then ask: what did the angels tell the shepherds?',
  };
  const PLAYLISTS = [
    { id: 'sundays', name: 'Sundays at LifeChurch', who: 'adults', art: 'media/hero-worship.jpg', blurb: 'The songs we\u2019ve been singing together this season.', ids: ['kingofkings', 'goodness', 'holyforever', 'graves', 'firm', 'house', 'gratitude', 'beautiful', 'livinghope', 'samegod', 'promises', 'buildmylife'] },
    { id: 'christmas', name: 'Christmas at LifeChurch', who: 'adults', art: 'media/series.jpg', blurb: 'Carols and Christmas songs from our services.', ids: ['emmanuel', 'ocome', 'hark', 'angels', 'joy', 'gotell', 'oholy', 'lightworld', 'silent'] },
    { id: 'quiet', name: 'For quiet mornings', who: 'adults', art: 'media/ann-women.jpg', blurb: 'Slower songs for prayer and the start of the day.', ids: ['reasons', 'itiswell', 'waymaker', 'whoyousay', 'chains', 'goodness', 'buildmylife'] },
    { id: 'lckids', name: 'LCKids: sing it at home', who: 'kids', art: 'media/kids-video.jpg', blurb: 'This Sunday\u2019s class songs, with a little something to try with each one, plus LCKids favorites.' },
  ];
  const kidSongs = () => KIDS_LESSON.songs.map(t => ({ title: t, by: 'LCKids · Sunday\u2019s class', prompt: KID_PROMPTS[t] })).concat(KID_EXTRA.map(x => Object.assign({ by: x.by }, x, { by: 'LCKids favorite' })));
  const playlistSongs = pl => pl.who === 'kids' ? kidSongs() : pl.ids.map(song);
  const playlistsFor = () => PLAYLISTS.filter(p => p.who === 'adults' || persona().kids || S.persona === 'staff');
  window.PLAYLISTS = { all: () => PLAYLISTS, forMe: playlistsFor, songs: id => playlistSongs(PLAYLISTS.find(p => p.id === id)), get: id => PLAYLISTS.find(p => p.id === id) };
  const plCard = p => `<button class="w-pl" data-go="/playlists/${p.id}"><span class="w-pl-art"><img src="${attr(p.art)}" alt="" loading="lazy" onerror="this.remove()">${p.who === 'kids' ? '<span class="w-pl-kid">For kids</span>' : ''}</span><b>${esc(p.name)}</b><span>${playlistSongs(p).length} songs</span></button>`;
  window.playlistShelf = () => `<div class="hscroll w-pls">${playlistsFor().map(plCard).join('')}</div>`;
  const musicBtns = name => `<div class="w-music">${['Spotify', 'Apple Music', 'YouTube Music'].map(m => `<button class="btn ghost sm" data-act="ext" data-arg="${attr(name + ' in ' + m)}">${icon('music')}<span>${m}</span></button>`).join('')}</div>`;

  route('/playlists', () => ({
    title: 'Playlists', tab: 'watch',
    html: `<div class="sec"><div class="kicker">Worship at home</div><h1 class="h1">Playlists</h1><p class="small muted">Play them in your music app, in the car or around the house. The church links to the songs; your app plays them.</p></div>
      ${section('For you', `<div class="w-plgrid">${PLAYLISTS.filter(p => p.who === 'adults').map(plCard).join('')}</div>`)}
      ${playlistsFor().some(p => p.who === 'kids') ? section('For the kids', `<p class="small muted">Sunday school follow-up: sing this week\u2019s class songs at home and the lesson sticks.</p><div class="w-plgrid">${PLAYLISTS.filter(p => p.who === 'kids').map(plCard).join('')}</div>`) : ''}
      <div class="sec">${more('Request a song for Sunday', { go: '/worship' })}</div>`,
  }));
  route('/playlists/:id', ({ id }) => {
    const p = PLAYLISTS.find(x => x.id === id);
    if (!p) return { title: 'Playlist', html: '<div class="empty">Playlist not found.</div>' };
    const list = playlistSongs(p), kid = p.who === 'kids';
    return {
      title: p.name, tab: 'watch',
      html: `<div class="w-plhero"><img src="${attr(p.art)}" alt="" onerror="this.remove()"><div class="w-plhero-ov"><div class="kicker">${kid ? 'LCKids · Sunday school follow-up' : 'LifeChurch worship'}</div><h1 class="h1">${esc(p.name)}</h1><p>${esc(p.blurb)}</p></div></div>
        <div class="sec">${musicBtns(p.name)}${kid ? `<p class="small muted">This week\u2019s story: <b>${esc(KIDS_LESSON.story)}</b> (${esc(KIDS_LESSON.ref)}).</p>` : ''}</div>
        <section class="sec"><ol class="w-set">${list.map((x, i) => `<li><span class="w-n">${i + 1}</span><span class="w-set-t"><b>${esc(x.title)}</b><span>${esc(x.by)}</span>${x.prompt ? `<span class="w-try">${icon('sparkle')} ${esc(x.prompt)}</span>` : ''}</span></li>`).join('')}</ol></section>
        <div class="sec">${kid ? more('Open Sunday\u2019s kids recap', { go: '/kids/recap' }) : more('All playlists', { go: '/playlists' })} ${more('Play in the car', { go: '/car' })}</div>`,
    };
  });
})();
