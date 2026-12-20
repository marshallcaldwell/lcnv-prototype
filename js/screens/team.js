// Meet the staff: the church's real team (STAFF in data.js, from lifechurchnv.com/about-us/our-team) with both
// of their photos, what their role covers, what to ask them about, and their recent messages for those who preach.
// Linked from More, ministry leader lists, Plan your visit and the Worship page.
(() => {
  const TEAMS = [['lead', 'Lead team'], ['reno', 'LifeChurch Reno'], ['sparks', 'LifeChurch Sparks'], ['global', 'Serving both campuses']];
  const first = p => p.name.split(' ')[0];
  const photo = (p, alt) => `media/staff-${p.id}${alt ? '-2' : ''}.jpg`;
  const where = p => p.campus ? CAMPUSES[p.campus].name : 'Reno and Sparks';
  // Messages this person preached: the current series plus past messages on the church's YouTube channel.
  function messages(p) {
    if (!p.speaker) return [];
    const ser = SERIES.parts.filter(x => x.yt && x.speaker && x.speaker.includes(p.speaker)).map(x => ({ id: x.yt, title: x.title, series: SERIES.name, len: x.len }));
    return ser.concat(PAST_MESSAGES.filter(m => m.speaker.includes(p.speaker))).slice(0, 4);
  }
  // Small linked person row, used here and by other screens through window.staffRow.
  window.staffRow = (p, sub) => `<button class="li t-li" data-go="/team/${p.id}"><span class="t-av"><img src="${attr(photo(p))}" alt="" loading="lazy" onerror="this.remove()"></span><span class="li-tx"><span class="li-t">${esc(p.name)}</span><span class="li-s">${esc(sub || p.title)}</span></span>${icon('chev', 'li-chev')}</button>`;

  let filter = null; // null = my campus first
  route('/team', () => {
    const mine = S.campus;
    const order = filter ? [filter] : ['lead', mine, 'global'];
    const card = p => `<button class="t-card" data-go="/team/${p.id}"><span class="t-ph"><img src="${attr(photo(p))}" alt="" loading="lazy" onerror="this.remove()"></span><span class="t-n">${esc(p.name)}</span><span class="t-r">${esc(p.title)}</span></button>`;
    const sectionFor = t => {
      const people = STAFF.filter(p => p.teams.includes(t) && !(t !== 'lead' && !filter && p.teams.includes('lead')));
      const label = TEAMS.find(x => x[0] === t)[1];
      return people.length ? section(label, `<div class="t-grid">${people.map(card).join('')}</div>`) : '';
    };
    return {
      title: 'Meet the staff', tab: 'more',
      html: `<div class="t-head"><img src="media/ann-women.jpg" alt="" onerror="this.remove()"><div class="t-head-ov"><div class="kicker">LifeChurch NV</div><h1 class="h1">Meet the staff</h1><p>The people who serve Reno and Sparks. Tap anyone to say hi.</p></div></div>
        <div class="chips t-chips px" role="group" aria-label="Show">${[[null, `${campus().name} first`]].concat(TEAMS).map(([id, l]) => `<button class="chip ${filter === id ? 'on' : ''}" data-act="team.filter" data-arg="${id || ''}" aria-pressed="${filter === id}">${esc(l)}</button>`).join('')}</div>
        ${order.map(sectionFor).join('')}
        ${filter ? '' : more(`See ${otherCampus().name} staff`, { act: 'team.filter', arg: otherCampus().id })}
        <p class="tiny muted px t-foot">Elders: photos coming soon.</p>`,
    };
  });
  act('team.filter', id => { filter = id || null; render(); });

  route('/team/:id', ({ id }) => {
    const p = staffById(id);
    if (!p) return { title: 'Staff', html: '<div class="empty">We couldn\u2019t find that person.</div>' };
    const msgs = messages(p);
    const asks = p.ask.map(a => `<span class="chip t-ask">${esc(a)}</span>`).join('');
    return {
      title: p.name, tab: 'more',
      html: `<div class="t-hero"><img class="t-hero-a" src="${attr(photo(p))}" alt="${attr(p.name)}" onerror="this.remove()"><div class="t-hero-ov"><div class="kicker">${esc(where(p))}</div><h1 class="t-hero-n">${esc(p.name)}</h1><div class="t-hero-r">${esc(p.title)}</div></div></div>
        <div class="sec t-acts">${btn(`Message ${first(p)}`, { act: 'team.msg', arg: p.id, icon: 'chat' })}${p.go ? more(p.go === '/worship' ? 'Song requests' : p.go === '/prayer' ? 'Ask for prayer' : p.go === '/give' ? 'Giving' : 'What they lead', { go: p.go }) : ''}</div>
        ${section(`About ${first(p)}`, `<p>${esc(p.about)}</p>`)}
        ${section(`Ask ${first(p)} about`, `<div class="chips t-asks">${asks}</div>`)}
        ${msgs.length ? section(`Messages from ${first(p)}`, `<div class="t-msgs">${msgs.map(m => `<button class="t-msg" data-go="/watch/message/${attr(m.id)}"><span class="t-thumb"><img src="${attr(yt(m.id))}" alt="" loading="lazy" onerror="this.remove()"><span class="t-play">${icon('play')}</span>${m.len ? `<span class="t-len">${esc(m.len)}</span>` : ''}</span><span class="t-mt"><b>${esc(m.title)}</b><span>${esc(m.series)}</span></span></button>`).join('')}</div>`) : ''}
        ${(() => { const v = THANKSGIVING18.find(x => x.name === p.name); return v ? section(`${first(p)}\u2019s video`, `<a class="t-vid" href="${attr(IG(v.ig))}" target="_blank" rel="noopener"><span class="t-vid-ph"><img src="${attr(photo(p, true))}" alt="" loading="lazy" onerror="this.remove()"><span class="t-play">${icon('play')}</span></span><span class="t-mt"><b>Thanksgiving 18 · Day ${v.day}</b><span>What ${esc(first(p))} is thankful for, and a prayer prompt. Opens on Instagram.</span></span></a>`) : ''; })()}
        ${section('Off the clock', `<div class="t-alt"><img src="${attr(photo(p, true))}" alt="${attr(p.name)}" loading="lazy" onerror="this.parentNode.remove()"></div>`)}
        <div class="sec">${more('All staff', { go: '/team' })}</div>`,
    };
  });

  act('team.msg', id => {
    const p = staffById(id);
    sheet(`<h3 class="h3">Message ${esc(first(p))}</h3><p class="small muted">${esc(p.title)} · replies come to your inbox in the app. For anything urgent, call the church office.</p>
      <textarea class="input t-note" id="t-note" rows="4" maxlength="500" placeholder="Hi ${attr(first(p))}, \u2026"></textarea>
      ${btn('Send', { act: 'team.send', arg: id, cls: 'block' })}`);
  });
  act('team.send', id => {
    const n = document.getElementById('t-note'), p = staffById(id);
    if (!n || !n.value.trim()) return toast('Write a message first');
    closeSheet(); toast(`Sent to ${first(p)}. They usually reply within two working days.`);
  });
})();
