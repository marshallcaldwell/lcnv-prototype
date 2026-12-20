// Give, invite and More: giving with impact, recurring gifts, invite a friend and the friend's web page,
// Plan your visit, the More tab, settings, profile, campuses, streaks and badges.
(() => {
  /* ---------- Extra sample data (invented) ---------- */
  // The Christmas Offering shows during Christmas week (every 'when' except Surge) and is the preselected fund then.
  const FUNDS = [
    { id: 'christmas', name: 'Christmas Offering', note: '100% goes to local partners in Reno and Sparks', goal: 85000, raised: 61240, paid: 'Christmas groceries for 186 families so far', seasonal: true, whole: true },
    { id: 'general', name: 'General', note: 'Goes where it\u2019s needed most, spread across every area by budget share' },
    { id: 'missions', name: 'Missions & outreach', note: 'Local partners in Reno and Sparks and global missions', goal: 340000, raised: 212500, paid: 'Winter coats for 600 kids through Reno and Sparks schools' },
    { id: 'building', name: 'Building', note: 'The new kids wing at the Sparks campus', goal: 1200000, raised: 742000, paid: 'New check-in kiosks and a safer kids entrance at Sparks' },
  ];
  const FREQS = [['once', 'One time'], ['weekly', 'Weekly'], ['biweekly', 'Every two weeks'], ['monthly', 'Monthly']];
  const PRESETS = [25, 50, 100, 250];
  // What a share of a gift does in each budget area (wording for "about $16 ...").
  const AREA_DID = {
    min: 'helped run kids ministry, LCYouth and LifeGroups at both campuses',
    mis: 'went to local partners and global missions',
    stf: 'supported pastors and ministry staff at Reno and Sparks',
    fac: 'kept both campuses open, safe and warm',
    ops: 'ran the live stream, tech and this app',
  };
  // Where the Christmas Offering goes (invented, kept generic: no real partner names).
  const XMAS_PARTNERS = [
    ['Food pantries in Reno and Sparks', 'Christmas groceries and winter meals for local families'],
    ['Family shelters', 'Beds, meals and gifts for families staying there this Christmas'],
    ['Neighborhood schools', 'Coats, shoes and Christmas gifts for kids who need them'],
  ];
  const FUND_STORIES = {
    christmas: { ...IMPACT.stories[0], art: 'give', area: 'the Christmas Offering' },
    general: { title: 'Family packs for Christmas', body: 'General fund gifts paid for the family activity packs kids get at the door at Christmas at LifeChurch, at both campuses.', art: 'kids', area: 'Ministries' },
    missions: { title: '600 winter coats', body: 'Missions & outreach gifts bought coats for kids at six Reno and Sparks schools this winter.', art: 'kids', area: 'Missions & outreach' },
    building: { title: 'A safer kids entrance', body: 'Building gifts paid for new check-in kiosks and a secure kids entrance at Sparks.', art: 'default', area: 'Building fund' },
  };
  const NOTIF_CATS = [
    ['sundays', 'Sundays', 'Saturday reminder, going live, your notes on Monday'],
    ['kids', 'Kids', 'Pickup alerts always come through; recaps and verse challenges'],
    ['groups', 'Groups', 'Meeting day, this week\u2019s guide'],
    ['serving', 'Serving', 'The day before you serve'],
    ['giving', 'Giving', 'Receipts and recurring gift reminders'],
    ['prayer', 'Prayer', 'When someone prays for your request'],
    ['events', 'Events', 'Events you follow or signed up for'],
  ];
  const HOUSEHOLDS = {
    parent: { adults: [['Jordan Carter', 'You'], ['Sam Carter', 'Spouse']], kids: KIDS.map(k => [k.name, `${k.age} · ${k.grade}`]) },
    youngadult: { adults: [['Alex Rivera', 'You']], kids: [] },
    older: { adults: [['Ruth Hammond', 'You']], kids: [] },
    staff: { adults: [['Dana Brooks', 'You · staff']], kids: [] },
  };
  const LINKS = {
    who: 'Who we are (lifechurchnv.com)', believe: 'What we believe (lifechurchnv.com)',
    call: 'a call to (775) 852-3833', email: 'an email to info@lifechurchnv.com',
    basecamp: 'Basecamp', kidslife: 'KidsLife Preschool', lca: 'Life Christian Academy',
  };

  /* ---------- Small helpers ---------- */
  const fund = id => FUNDS.find(f => f.id === id) || FUNDS.find(f => f.id === 'general');
  const freqLabel = id => (FREQS.find(f => f[0] === id) || FREQS[0])[1];
  const signedIn = () => S.persona !== 'guest';
  const firstName = () => (S.persona === 'guest' ? '' : persona().first);
  const money0 = n => '$' + Math.round(n).toLocaleString('en-US');
  const year = () => now().getFullYear();
  const ytdGifts = () => (S.gifts || []).filter(g => new Date(g.date).getFullYear() === year());
  const ytdTotal = () => ytdGifts().reduce((s, g) => s + Number(g.amount), 0);
  const fmtDate = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
  // Christmas week: every demo moment except Surge (June 2027).
  const xmas = () => S.when !== 'surge';
  const visibleFunds = () => FUNDS.filter(f => !f.seasonal || xmas());
  const raised = f => f.raised + (f.id === 'christmas' ? (S.gifts || []).filter(g => g.fund === 'christmas').reduce((s, g) => s + Number(g.amount), 0) : 0);
  const pct = f => Math.min(100, Math.round(raised(f) / f.goal * 100));
  const MONTHS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  // 'Thu, Dec 24' + '3:00 PM' -> Date in Dec 2026 (Christmas week dates in data.js).
  function svcDate(day, time) {
    const [, mon, d] = day.match(/(\w{3}) (\d+)/);
    const [, h, m, ap] = time.match(/(\d+):(\d+) (AM|PM)/);
    return new Date(2026, MONTHS[mon], Number(d), (Number(h) % 12) + (ap === 'PM' ? 12 : 0), Number(m));
  }
  // "Wed, Dec 23 6:30 PM; Thu, Dec 24 3:00 & 4:30 PM"
  function xmasTimes(c) {
    const by = {};
    c.christmas.forEach(s => (by[s.day] = by[s.day] || []).push(s.time));
    return Object.entries(by).map(([d, ts]) => `${d} ${ts.map((t, n) => (n < ts.length - 1 ? t.replace(/ [AP]M$/, '') : t)).join(' & ')}`).join('; ');
  }

  // Re-render without jumping to the top (render() builds a fresh scroll area).
  let keepY = null;
  function update(patch) {
    const sc = document.getElementById('scr'); keepY = sc ? sc.scrollTop : null;
    if (patch) set(patch, { quiet: true });
    render();
  }
  function restore(el) { if (keepY != null) { el.scrollTop = keepY; keepY = null; } }
  const view = v => ({ ...v, after: el => { restore(el); if (v.after) v.after(el); } });

  const givingOff = () => view({
    title: 'Give', tab: 'give',
    html: `<div class="pad"><div class="empty">${icon('give', 'g-big-ic')}<h2 class="h2">Giving is turned off</h2><p class="small">Staff have switched giving off in the app for now. You can still give at lifechurchnv.com.</p></div></div>`,
  });

  /* ---------- Where your money goes (donut) ---------- */
  let selArea = 'min';
  function donut(size = 150, interactive = true) {
    let acc = 0;
    const segs = IMPACT.areas.map((a, i) => {
      const off = 25 - acc; acc += a.pct;
      const on = a.id === selArea;
      return `<circle class="g-seg g-c${i} ${on ? 'on' : ''}" cx="21" cy="21" r="15.9155" fill="none" stroke-width="${on ? 6.4 : 5.2}"
        stroke-dasharray="${a.pct - 0.6} ${100 - a.pct + 0.6}" stroke-dashoffset="${off}"
        ${interactive ? `data-act="give.area" data-arg="${a.id}" role="button" tabindex="0" aria-label="${attr(`${a.name}: ${a.pct}%`)}"` : ''}></circle>`;
    }).join('');
    const a = IMPACT.areas.find(x => x.id === selArea);
    return `<svg class="g-donut" viewBox="0 0 42 42" width="${size}" height="${size}" role="group" aria-label="Budget by area">${segs}
      <text x="21" y="20" class="g-dn-pct">${a.pct}%</text><text x="21" y="25.5" class="g-dn-l">${esc(a.name.split(' ')[0])}</text></svg>`;
  }
  function legend(rows = true) {
    return `<div class="g-legend">${IMPACT.areas.map((a, i) => `<button class="g-lg ${a.id === selArea ? 'on' : ''}" data-act="give.area" data-arg="${a.id}">
      <i class="g-sw g-c${i}"></i><span class="g-lg-n">${esc(a.name)}</span><span class="g-lg-p">${a.pct}%</span></button>`).join('')}</div>`;
  }
  function impactCard() {
    const a = IMPACT.areas.find(x => x.id === selArea);
    return `<div class="card g-impact">
      <div class="kicker">Where your money goes</div>
      <div class="g-chart">${donut(132)}${legend()}</div>
      <div class="g-sel"><b>${esc(a.name)} · ${money0(IMPACT.total * a.pct / 100)}</b><span class="muted small">${esc(a.note)}</span></div>
      <div class="g-asof tiny muted">${esc(IMPACT.asOf)}</div>
      ${more('See the full breakdown', { go: '/give/impact' })}
    </div>`;
  }
  act('give.area', id => { selArea = id; update(); });

  /* ---------- /give ---------- */
  // fund: null = the default (Christmas Offering in Christmas week, otherwise General).
  const draft = { amount: 50, custom: '', fund: null, campus: null, freq: 'once' };
  const draftFund = () => (draft.fund && visibleFunds().some(f => f.id === draft.fund) ? draft.fund : xmas() ? 'christmas' : 'general');
  const draftAmount = () => (draft.custom ? Number(draft.custom) : draft.amount) || 0;
  const draftCampus = () => draft.campus || S.campus;

  route('/give', () => {
    if (!feature('giving')) return givingOff();
    const amt = draftAmount(), f = fund(draftFund());
    const ytd = ytdTotal();
    return view({
      tab: 'give',
      html: `
      <div class="pad g-top">
        <div class="kicker">Give</div><h1 class="h1">Generosity changes lives</h1>
        ${signedIn()
          ? `<div class="g-ytd"><span class="muted small">${year()} giving so far</span><b>${fmtMoney(ytd)}</b>${S.recurring ? `<button class="more" data-go="/give/recurring">Recurring: ${fmtMoney(S.recurring.amount)} ${esc(freqLabel(S.recurring.freq).toLowerCase())} →</button>` : ''}</div>`
          : `<p class="muted small">Giving as a guest. No account needed; we\u2019ll email your receipt.</p>`}
      </div>
      <div class="px">${impactCard()}</div>
      ${section('Amount', `
        <div class="g-amts" role="group" aria-label="Amount">${PRESETS.map(p => `<button class="g-amt ${!draft.custom && draft.amount === p ? 'on' : ''}" data-act="give.preset" data-arg="${p}" aria-pressed="${!draft.custom && draft.amount === p}">$${p}</button>`).join('')}</div>
        <label class="field g-custom"><span>Other amount</span><div class="g-cur"><b>$</b><input class="input" type="number" inputmode="decimal" min="1" step="1" placeholder="Enter amount" value="${attr(draft.custom)}" data-input="give.custom" aria-label="Other amount in dollars"></div></label>`)}
      ${section('Fund', `<div class="list">${visibleFunds().map(x => `<button class="li ${x.id === f.id ? 'li-on' : ''} ${x.seasonal ? 'g-xfund' : ''}" data-act="give.fund" data-arg="${x.id}" aria-pressed="${x.id === f.id}">
          <span class="li-tx"><span class="li-t">${x.seasonal ? icon('star', 'g-tiny-ic g-gold') + ' ' : ''}${esc(x.name)}</span><span class="li-s">${esc(x.note)}</span>
          ${x.goal ? `<span class="g-fund-bar"><span class="bar"><i style="width:${pct(x)}%"></i></span><span class="tiny muted">${money0(raised(x))} of ${money0(x.goal)} ${x.seasonal ? 'goal' : ''} · ${x.seasonal ? '' : 'paid for: '}${esc(x.paid)}</span></span>` : ''}</span>
          ${x.id === f.id ? icon('check', 'li-chev') : '<span class="g-radio"></span>'}</button>`).join('')}</div>`)}
      ${section('Campus', `<div class="seg" role="group" aria-label="Campus">${Object.values(CAMPUSES).map(c => `<button class="${draftCampus() === c.id ? 'on' : ''}" data-act="give.campus" data-arg="${c.id}" aria-pressed="${draftCampus() === c.id}">${esc(c.name)}</button>`).join('')}</div>
        <p class="tiny muted g-note">${draftCampus() === S.campus ? 'Your campus.' : `Designated to ${esc(CAMPUSES[draftCampus()].name)}, not your home campus.`}</p>`)}
      ${section('How often', `<div class="chips">${FREQS.map(([id, l]) => `<button class="chip ${draft.freq === id ? 'on' : ''}" data-act="give.freq" data-arg="${id}" aria-pressed="${draft.freq === id}">${l}</button>`).join('')}</div>`)}
      ${section('Pay with', `<div class="list">${row({ icon: 'give', title: 'Visa ending 4242 (sample)', sub: 'Or Apple Pay', act: 'give.method', right: '<span class="tag">Change</span>' })}</div>`)}
      ${xmas() ? `<div class="sec"><div class="card flat g-yearend">${icon('cal')}<span><b>Gifts by Dec 31 count for 2026.</b> <span class="small muted">${signedIn() ? 'Your 2026 giving statement comes in January.' : 'Your email receipt counts as your record.'}</span>
        ${signedIn() ? more('Giving statement', { act: 'give.yearStatement' }) : ''}</span></div></div>` : ''}
      <div class="sec">
        ${btn(`Give ${fmtMoney(amt)}${draft.freq !== 'once' ? ' ' + freqLabel(draft.freq).toLowerCase() : ''}`, { act: 'give.review', cls: 'block g-give-btn', icon: 'give', disabled: amt < 1 })}
        <p class="tiny muted center g-note">Sample only. Nothing is charged. ${f.id === 'general' ? '' : f.whole ? 'All of it goes to local partners in Reno and Sparks.' : `Gifts to ${esc(f.name)} stay in that fund.`}</p>
      </div>`,
    });
  });
  act('give.preset', v => { draft.amount = Number(v); draft.custom = ''; update(); });
  onInput('give.custom', el => {
    draft.custom = el.value.replace(/[^\d.]/g, '');
    const b = document.querySelector('.g-give-btn'); if (!b) return;
    const amt = draftAmount();
    b.disabled = amt < 1;
    b.querySelector('span').textContent = `Give ${fmtMoney(amt)}${draft.freq !== 'once' ? ' ' + freqLabel(draft.freq).toLowerCase() : ''}`;
    document.querySelectorAll('.g-amt').forEach(x => { x.classList.toggle('on', !draft.custom && Number(x.dataset.arg) === draft.amount); });
  });
  act('give.fund', id => { draft.fund = id; if (fund(id).seasonal && draft.freq !== 'once') { draft.freq = 'once'; toast('The Christmas Offering is a one-time gift'); } update(); });
  act('give.yearStatement', () => toast('Your 2026 giving statement will be ready in January (sample)'));
  act('give.campus', id => { draft.campus = id; update(); });
  act('give.freq', id => {
    draft.freq = id;
    if (id !== 'once' && fund(draftFund()).seasonal) { draft.fund = 'general'; toast('The Christmas Offering is one-time, so this recurring gift goes to General'); }
    update();
  });
  act('give.method', () => sheet(`<h3 class="h3">Pay with</h3><p class="muted small">The prototype never asks for card numbers.</p>
    <div class="list">${row({ icon: 'give', title: 'Visa ending 4242 (sample)', sub: 'Saved', act: 'closeSheet', right: icon('check') })}${row({ icon: 'give', title: 'Apple Pay', sub: 'Sample', act: 'give.methodPick', arg: 'Apple Pay', right: '' })}</div>`));
  act('give.methodPick', m => { closeSheet(); toast(`${m} would be used (sample)`); });

  act('give.review', () => {
    const amt = draftAmount(); if (amt < 1) { toast('Enter an amount'); return; }
    const f = fund(draftFund()), c = CAMPUSES[draftCampus()];
    sheet(`<h3 class="h3">Confirm your gift</h3>
      <div class="g-confirm"><div class="g-conf-amt">${fmtMoney(amt)}</div><div class="muted small">${esc(freqLabel(draft.freq))}</div></div>
      <div class="list">
        ${row({ icon: 'heart', title: f.name, sub: 'Fund', right: '' })}
        ${row({ icon: 'pin', title: c.full, sub: 'Campus', right: '' })}
        ${row({ icon: 'give', title: 'Visa ending 4242 (sample)', sub: signedIn() ? persona().name : 'Giving as a guest', right: '' })}
      </div>
      <p class="tiny muted g-note">${f.whole ? '100% goes to local partners in Reno and Sparks. ' : ''}${draft.freq === 'once' ? 'One gift today.' : `Repeats ${esc(freqLabel(draft.freq).toLowerCase())}. Pause or change it any time in Give.`} Sample only; nothing is charged.</p>
      ${btn(`Give ${fmtMoney(amt)}`, { act: 'give.confirm', cls: 'block' })}`);
  });
  act('give.confirm', () => {
    const amt = draftAmount();
    const gift = { amount: amt, fund: draftFund(), campus: draftCampus(), freq: draft.freq, date: now().toISOString() };
    S.gifts = [...(S.gifts || []), gift];
    if (draft.freq !== 'once') S.recurring = { amount: amt, fund: gift.fund, campus: gift.campus, freq: draft.freq, day: draft.freq === 'monthly' ? '1st of the month' : 'Sundays', paused: false };
    save(); markTask('give'); closeSheet();
    draft.custom = ''; draft.freq = 'once';
    go('/give/thanks');
  });

  /* ---------- /give/thanks ---------- */
  function spread(amount) {
    return IMPACT.areas.map((a, i) => ({ ...a, i, share: amount * a.pct / 100 }));
  }
  function storyCard(s) {
    return photoCard({ art: s.art || 'kids', kicker: s.area ? `Made possible by ${s.area}` : 'Impact story', title: s.title, body: s.body });
  }
  route('/give/thanks', () => {
    if (!feature('giving')) return givingOff();
    const g = (S.gifts || [])[S.gifts.length - 1];
    if (!g) return { redirect: '/give' };
    const f = fund(g.fund), c = CAMPUSES[g.campus];
    const parts = spread(Number(g.amount));
    const top = parts.find(p => p.id === 'min');
    return view({
      title: 'Thank you', tab: 'give',
      html: `
      <div class="g-thanks-hero">
        <div class="g-check">${icon('check')}</div>
        <div class="kicker">Thank you${firstName() ? ', ' + esc(firstName()) : ''}</div>
        <h1 class="h1">${fmtMoney(g.amount)} to ${f.id === 'general' ? 'the General fund' : f.whole ? 'the Christmas Offering' : esc(f.name)}</h1>
        <p class="muted small">${esc(c.full)} · ${esc(freqLabel(g.freq))} · ${fmtDate(new Date(g.date))}${signedIn() ? '' : ' · receipt by email'}</p>
      </div>
      ${f.id === 'general' ? section('What your gift does', `
        <p class="g-lead">About <b>${money0(top.share)}</b> ${esc(AREA_DID.min)}.</p>
        <div class="g-stack" aria-hidden="true">${parts.map(p => `<i class="g-c${p.i}" style="flex:${p.pct}"></i>`).join('')}</div>
        <div class="list">${parts.map(p => `<div class="li g-sp"><i class="g-sw g-c${p.i}"></i><span class="li-tx"><span class="li-t">About ${fmtMoney(Math.round(p.share * 100) / 100)}</span><span class="li-s">${esc(AREA_DID[p.id])}</span></span><span class="li-r">${p.pct}%</span></div>`).join('')}</div>
        <p class="tiny muted g-note">Spread by budget share. ${esc(IMPACT.asOf)}.</p>`)
        : f.whole ? section('Where your gift goes', `<div class="card accent g-xcard"><p>All ${fmtMoney(g.amount)} goes to <b>local partners in Reno and Sparks</b>. None of it is spread across the church budget.</p>
          <span class="bar"><i style="width:${pct(f)}%"></i></span><p class="tiny muted g-note">${money0(raised(f))} of the ${money0(f.goal)} Christmas Offering goal · ${esc(f.paid)}</p></div>
          <div class="list">${XMAS_PARTNERS.map(([t, sub]) => `<div class="li g-sp">${icon('star', 'g-gold')}<span class="li-tx"><span class="li-t">${esc(t)}</span><span class="li-s">${esc(sub)}</span></span></div>`).join('')}</div>`)
        : section('What your gift does', `<div class="card accent"><p>Your whole gift goes to <b>${esc(f.name)}</b>: ${esc(f.note.toLowerCase())}.</p>
          <span class="bar"><i style="width:${pct(f)}%"></i></span><p class="tiny muted g-note">${money0(raised(f))} of ${money0(f.goal)} raised · so far it paid for: ${esc(f.paid)}</p></div>`)}
      ${section('A story you\u2019re part of', storyCard(FUND_STORIES[f.id]))}
      <div class="sec">${btn('See where the money goes', { go: '/give/impact', cls: 'block' })}
        <div class="center g-gap">${g.freq !== 'once' ? more('Manage recurring gift', { go: '/give/recurring' }) : more('Back to Give', { act: 'give.backGive' })}</div></div>`,
    });
  });
  act('give.backGive', () => goTab('give'));

  /* ---------- /give/impact ---------- */
  route('/give/impact', () => {
    if (!feature('giving')) return givingOff();
    markTask('impact');
    const ytd = ytdGifts();
    const general = ytd.filter(g => g.fund === 'general').reduce((s, g) => s + Number(g.amount), 0);
    const designated = FUNDS.filter(f => f.id !== 'general').map(f => [f, ytd.filter(g => g.fund === f.id).reduce((s, g) => s + Number(g.amount), 0)]).filter(x => x[1] > 0);
    return view({
      title: 'Where your money goes', tab: 'give',
      html: `
      <div class="pad">
        <div class="kicker">${year()} budget</div><h1 class="h1">Where your money goes</h1>
        <p class="muted small">Total budget ${money0(IMPACT.total)} across Reno and Sparks. Tap an area.</p>
        <div class="g-chart g-chart-lg">${donut(170)}</div>
      </div>
      <div class="px"><div class="list">${IMPACT.areas.map((a, i) => `<button class="li g-area ${a.id === selArea ? 'on' : ''}" data-act="give.area" data-arg="${a.id}" aria-pressed="${a.id === selArea}">
        <i class="g-sw g-c${i}"></i><span class="li-tx"><span class="li-t">${esc(a.name)}</span><span class="li-s">${esc(a.note)}</span>
        <span class="bar g-abar"><i style="width:${a.pct / 34 * 100}%"></i></span></span>
        <span class="g-area-r"><b>${a.pct}%</b><span class="tiny muted">${money0(IMPACT.total * a.pct / 100)}</span></span></button>`).join('')}</div>
        <p class="tiny muted g-note">${esc(IMPACT.asOf)}. Figures match the board-approved budget; actual spending updates each quarter.</p></div>
      ${section('Your giving this year', signedIn()
        ? (ytd.length ? `<div class="card"><div class="g-ytd"><span class="muted small">${year()} so far</span><b>${fmtMoney(ytdTotal())}</b></div>
            ${general ? `<p class="small">Your ${fmtMoney(general)} to the General fund, by budget share:</p>${spread(general).map(p => `<div class="g-mine"><i class="g-sw g-c${p.i}"></i><span>About <b>${money0(p.share)}</b> ${esc(AREA_DID[p.id])}</span></div>`).join('')}` : ''}
            ${designated.map(([f, amt]) => `<div class="g-mine"><i class="g-sw g-c1"></i><span><b>${fmtMoney(amt)}</b> to ${esc(f.name)} ${f.whole ? '(all of it to local partners in Reno and Sparks, not spread by budget)' : '(stays in that fund)'}</span></div>`).join('')}
            <p class="tiny muted g-note">Only you see your amounts.</p></div>`
          : `<div class="card flat"><p class="small">No gifts yet in ${year()}. When you give, you\u2019ll see your gifts spread across these areas here.</p>${more('Give', { act: 'give.backGive' })}</div>`)
        : `<div class="card flat"><p class="small">Signed-in members see their own year-to-date giving spread across these areas.</p></div>`)}
      ${section('Designated funds', visibleFunds().filter(f => f.goal).map(f => `<div class="card ${f.whole ? 'accent g-xcard' : ''}"><div class="h3">${esc(f.name)}</div><p class="small muted">${esc(f.note)}${f.whole ? '. The whole gift goes to those partners; it isn\u2019t spread across the budget above.' : ''}</p>
          <span class="bar"><i style="width:${pct(f)}%"></i></span><p class="tiny muted g-note">${money0(raised(f))} of ${money0(f.goal)} · ${f.whole ? '' : 'paid for: '}${esc(f.paid)}</p></div>`).join(''))}
      ${section('Stories', `<div class="hscroll g-stories">${IMPACT.stories.map((s, i) => `<div class="g-story">${storyCard(i ? { ...s, art: 'water', area: 'Ministries' } : FUND_STORIES.christmas)}</div>`).join('')}<div class="g-story">${storyCard(FUND_STORIES.missions)}</div></div>`)}
      <div class="sec"><p class="tiny muted">No donor names, totals or rankings appear anywhere in the app. Annual report: ${more('Read the 2026 report', { act: 'ext', arg: 'the 2026 annual report' })}</p></div>`,
    });
  });

  /* ---------- /give/recurring ---------- */
  function nextDate(r) {
    const d = now(); const n = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    if (r.freq === 'monthly') { const day = r.day === '15th of the month' ? 15 : 1; const m = new Date(n.getFullYear(), n.getMonth() + (n.getDate() >= day ? 1 : 0), day); return m; }
    const add = ((7 - n.getDay()) % 7) || 7; n.setDate(n.getDate() + add + (r.freq === 'biweekly' ? 7 : 0)); return n;
  }
  route('/give/recurring', () => {
    if (!feature('giving')) return givingOff();
    const r = S.recurring;
    if (!r) return view({
      title: 'Recurring gift', tab: 'give',
      html: `<div class="pad"><div class="empty">${icon('cal', 'g-big-ic')}<h2 class="h2">No recurring gift yet</h2><p class="small">Give weekly, every two weeks or monthly, and pause or change it any time.</p></div>
        ${btn('Set up a recurring gift', { act: 'give.startRecurring', cls: 'block' })}</div>`,
    });
    const f = fund(r.fund);
    return view({
      title: 'Recurring gift', tab: 'give',
      html: `
      <div class="pad">
        <div class="kicker">${r.paused ? 'Paused' : 'Active'}</div>
        <h1 class="h1">${fmtMoney(r.amount)} ${esc(freqLabel(r.freq).toLowerCase())}</h1>
        <p class="muted small">${esc(f.name)} · ${esc(CAMPUSES[r.campus].full)} · Visa ending 4242 (sample)</p>
        <div class="card ${r.paused ? 'flat' : 'accent'}">${r.paused ? '<b>Paused.</b> No gifts will go out until you resume.' : `Next gift: <b>${fmtDate(nextDate(r))}</b>`}</div>
      </div>
      <div class="px"><div class="list">
        ${row({ icon: 'give', title: 'Change amount', sub: fmtMoney(r.amount), act: 'give.recAmount' })}
        ${row({ icon: 'cal', title: 'Change date', sub: r.freq === 'monthly' ? r.day : `${freqLabel(r.freq)}, ${r.day || 'Sundays'}`, act: 'give.recDate' })}
        ${row({ icon: 'clock', title: 'How often', sub: freqLabel(r.freq), act: 'give.recFreq' })}
        <div class="li"><span class="li-ic">${icon('alert')}</span><span class="li-tx"><span class="li-t">Pause gift</span><span class="li-s">${r.paused ? 'Paused' : 'Skip until you resume'}</span></span>${toggle(r.paused, 'give.recPause', '', 'Pause recurring gift')}</div>
      </div></div>
      <div class="sec">${btn(r.paused ? 'Resume gift' : 'Done', { act: r.paused ? 'give.recPause' : 'give.backGive', cls: 'block' })}
        <div class="center g-gap">${more('Stop recurring gift', { act: 'give.recStop' })}</div></div>`,
    });
  });
  act('give.startRecurring', () => { draft.freq = 'monthly'; goTab('give'); });
  act('give.recPause', () => { S.recurring.paused = !S.recurring.paused; update({ recurring: S.recurring }); toast(S.recurring.paused ? 'Recurring gift paused' : 'Recurring gift resumed'); });
  act('give.recAmount', () => sheet(`<h3 class="h3">Change amount</h3><div class="g-amts">${[25, 50, 75, 100, 150, 250].map(p => `<button class="g-amt ${S.recurring.amount === p ? 'on' : ''}" data-act="give.recSetAmt" data-arg="${p}">$${p}</button>`).join('')}</div>`));
  act('give.recSetAmt', v => { closeSheet(); S.recurring.amount = Number(v); update({ recurring: S.recurring }); toast(`Recurring gift is now ${fmtMoney(Number(v))}`); });
  act('give.recDate', () => {
    const opts = S.recurring.freq === 'monthly' ? ['1st of the month', '15th of the month'] : ['Sundays', 'Fridays (payday)'];
    sheet(`<h3 class="h3">Change date</h3><div class="list">${opts.map(o => `<button class="li ${S.recurring.day === o ? 'li-on' : ''}" data-act="give.recSetDate" data-arg="${attr(o)}"><span class="li-tx"><span class="li-t">${esc(o)}</span></span>${S.recurring.day === o ? icon('check', 'li-chev') : ''}</button>`).join('')}</div>`);
  });
  act('give.recSetDate', v => { closeSheet(); S.recurring.day = v; update({ recurring: S.recurring }); toast('Date changed (sample)'); });
  act('give.recFreq', () => sheet(`<h3 class="h3">How often</h3><div class="list">${FREQS.filter(f => f[0] !== 'once').map(([id, l]) => `<button class="li ${S.recurring.freq === id ? 'li-on' : ''}" data-act="give.recSetFreq" data-arg="${id}"><span class="li-tx"><span class="li-t">${l}</span></span>${S.recurring.freq === id ? icon('check', 'li-chev') : ''}</button>`).join('')}</div>`));
  act('give.recSetFreq', v => { closeSheet(); S.recurring.freq = v; S.recurring.day = v === 'monthly' ? '1st of the month' : 'Sundays'; update({ recurring: S.recurring }); });
  act('give.recStop', () => sheet(`<h3 class="h3">Stop recurring gift?</h3><p class="small muted">Past gifts stay in your giving history. You can set up a new one any time.</p>
    <button class="btn ghost block" data-act="give.recStopYes">Stop recurring gift</button>`));
  act('give.recStopYes', () => { closeSheet(); set({ recurring: null }, { quiet: true }); toast('Recurring gift stopped'); goTab('give'); });

  /* ---------- Visit options: Christmas at LifeChurch first, then regular Sundays ---------- */
  function sundays() {
    const d = now(); const base = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    let add = (7 - base.getDay()) % 7; if (add === 0 && d.getHours() >= 12) add = 7;
    const a = new Date(base); a.setDate(base.getDate() + add);
    const b = new Date(a); b.setDate(a.getDate() + 7);
    return [a, b];
  }
  // Every service a friend could come to at a campus, soonest first. In Christmas week: the campus's upcoming
  // Christmas at LifeChurch services, then Sunday, Dec 27. In Surge week: the next two Sundays.
  function visitOptions(cid) {
    const c = CAMPUSES[cid], t = now(), out = [];
    if (xmas()) {
      c.christmas.forEach((s, n) => { const d = svcDate(s.day, s.time); if (d > t) out.push({ id: 'x' + n, kind: 'christmas', day: s.day, time: s.time, date: d }); });
      c.services.forEach(tm => out.push({ id: 's0|' + tm, kind: 'sunday', day: CHRISTMAS.nextSunday, time: tm, date: svcDate(CHRISTMAS.nextSunday, tm) }));
    } else {
      sundays().forEach((d, k) => c.services.forEach(tm => out.push({ id: `s${k}|${tm}`, kind: 'sunday', day: fmtDate(d), time: tm, date: d })));
    }
    return out;
  }
  // Default: the first Christmas Eve service still ahead, else the first option.
  const defaultOpt = opts => opts.find(o => o.kind === 'christmas' && o.day.includes('Dec 24')) || opts[0];
  const shortDay = o => o.day.replace(/^\w+, /, '');
  const occasion = o => (o.kind === 'christmas' ? CHRISTMAS.name : 'Sunday at LifeChurch');

  /* ---------- Invite a friend ---------- */
  function inv() {
    if (!S.invite || !CAMPUSES[S.invite.campus]) S.invite = { campus: S.campus, opt: null, msg: null, edited: false, saved: false, tell: true };
    const i = S.invite, opts = visitOptions(i.campus);
    if (!opts.some(o => o.id === i.opt)) i.opt = defaultOpt(opts).id;
    return i;
  }
  const invOpt = () => { const i = inv(); return visitOptions(i.campus).find(o => o.id === i.opt); };
  function inviteLink() { return `lifechurchnv.com/visit/${(firstName() || 'friend').toLowerCase()}`; }
  function defaultMsg() {
    const i = inv(), c = CAMPUSES[i.campus], o = invOpt();
    const sig = firstName() ? ' \u2013 ' + firstName() : '';
    if (o.kind === 'christmas') return `Come with me to Christmas at LifeChurch! ${c.full}, ${o.day} at ${o.time}. Christmas music, candlelight and a truth-filled message, about an hour. Kids are welcome. I\u2019ll save you a seat!${sig}\n${inviteLink()}`;
    return `Hey! Want to come to church with me ${o.day}? ${c.full}, ${o.time} service. Modern worship, real talk, about an hour. I\u2019ll save you a seat!${sig}\n${inviteLink()}`;
  }
  // Chips for a campus's options, grouped: Christmas services, then Sundays.
  function optChips(cid, isOn, actName) {
    const opts = visitOptions(cid);
    const xs = opts.filter(o => o.kind === 'christmas'), ss = opts.filter(o => o.kind === 'sunday');
    const chip = (o, label) => `<button class="chip ${isOn(o) ? 'on' : ''}" data-act="${actName}" data-arg="${attr(cid + '|' + o.id)}" aria-pressed="${isOn(o)}">${esc(label)}</button>`;
    return `${xs.length ? `<div class="g-optl tiny">${icon('star', 'g-tiny-ic g-gold')} ${esc(CHRISTMAS.name)}</div><div class="chips">${xs.map(o => chip(o, `${shortDay(o)} · ${o.time}`)).join('')}</div>` : ''}
      ${xmas() ? `<div class="g-optl tiny">${xs.length ? 'Or a regular Sunday' : 'Sundays'} · ${esc(CHRISTMAS.nextSunday)}</div><div class="chips">${ss.map(o => chip(o, o.time)).join('')}</div>`
        : `<div class="g-optl tiny">Sundays</div><div class="chips">${ss.map(o => chip(o, `${shortDay(o)} · ${o.time}`)).join('')}</div>`}`;
  }
  route('/invite', () => {
    const i = inv(), o = invOpt();
    if (!i.edited) i.msg = defaultMsg();
    return view({
      title: 'Invite a friend', tab: 'more',
      html: `
      <div class="pad"><div class="kicker">${xmas() ? 'Invite a friend to Christmas' : 'Invite a friend'}</div><h1 class="h1">Most people come because someone asked</h1>
        <p class="muted small">${xmas() ? 'Christmas is the easiest invite of the year. ' : ''}Pick a service, send a personal note. Your friend gets a Plan your visit page; no app needed.</p></div>
      ${section('Campus', Object.values(CAMPUSES).map(c => `<button class="card g-pick ${i.campus === c.id ? 'on' : ''}" data-act="give.invCampus" data-arg="${c.id}" aria-pressed="${i.campus === c.id}">
          <span class="g-pick-t"><b>${esc(c.full)}</b>${i.campus === c.id ? icon('check') : ''}</span><span class="small muted">${esc(c.address)}</span>
          ${xmas() ? `<span class="small">${esc(CHRISTMAS.name)}: ${esc(xmasTimes(c))}</span>` : ''}<span class="small ${xmas() ? 'muted' : ''}">Sundays ${c.services.join(' & ')}</span></button>`).join(''))}
      ${section('Service', `${optChips(i.campus, x => x.id === i.opt, 'give.invOpt')}
        <p class="tiny muted g-note">${esc(occasion(o))} · ${esc(o.day)} at ${esc(o.time)}</p>`)}
      ${section('Your message', `<textarea class="textarea g-msg" data-input="give.invMsg" aria-label="Invite message" rows="6">${esc(i.msg)}</textarea>
        <div class="g-msg-foot tiny muted"><span>Edit it to sound like you.</span>${i.edited ? `<button class="more" data-act="give.invResetMsg">Reset</button>` : ''}</div>`)}
      ${section('Send', `<div class="g-share">
          <button class="g-share-b" data-act="give.share" data-arg="Text">${icon('chat')}<span>Text</span></button>
          <button class="g-share-b" data-act="give.share" data-arg="Email">${icon('note')}<span>Email</span></button>
          <button class="g-share-b" data-act="give.share" data-arg="Copy">${icon('link')}<span>Copy link</span></button>
        </div><p class="tiny muted g-note">The app never uploads your contacts. You choose who to send to.</p>`)}
      <div class="sec">${btn('See what your friend sees', { go: '/web/visit', cls: 'block', icon: 'globe' })}</div>`,
    });
  });
  act('give.invCampus', id => { const i = inv(); if (i.campus !== id) { i.campus = id; i.opt = null; i.saved = false; } update({ invite: i }); });
  act('give.invOpt', v => { const i = inv(); const [, id] = v.split(/\|(.+)/); i.opt = id; i.saved = false; update({ invite: i }); });
  onInput('give.invMsg', el => { const i = inv(); i.msg = el.value; i.edited = true; S.invite = i; save(); });
  act('give.invResetMsg', () => { const i = inv(); i.edited = false; update({ invite: i }); });
  act('give.share', how => {
    if (how === 'Copy') toast(`Link copied: ${inviteLink()}`);
    else toast(`${how} would open with your message (sample)`);
  });

  /* ---------- Shared: what to expect ---------- */
  function expect(c, christmas) {
    if (christmas) return `<ul class="g-expect">
      <li>${icon('clock')}<span><b>About an hour.</b> Come 15 minutes early; Christmas services fill up.</span></li>
      <li>${icon('music')}<span><b>Christmas music</b>: carols you know, with a live band.</span></li>
      <li>${icon('flame')}<span><b>Candlelight</b> as we celebrate the birth of Jesus.</span></li>
      <li>${icon('book')}<span><b>A truth-filled message</b> about why Jesus came.</span></li>
      <li>${icon('users')}<span><b>Come as you are.</b> Families sit together; coffee and cocoa are free.</span></li>
      <li>${icon('pin')}<span><b>Parking:</b> first-time guest spots by the front doors. Look for the Hub: ${esc(c.hub.where.toLowerCase())}.</span></li>
    </ul>`;
    return `<ul class="g-expect">
      <li>${icon('clock')}<span><b>About an hour.</b> Services at ${c.services.join(' and ')}.</span></li>
      <li>${icon('music')}<span><b>Modern worship</b> with a live band.</span></li>
      <li>${icon('book')}<span><b>Biblical, Gospel-centered teaching</b> you can use on Monday.</span></li>
      <li>${icon('kids')}<span><b>LCKids</b> for infants through 5th grade during both services.</span></li>
      <li>${icon('users')}<span><b>Come as you are.</b> Jeans are normal; coffee is free.</span></li>
      <li>${icon('pin')}<span><b>Parking:</b> first-time guest spots by the front doors. Look for the Hub: ${esc(c.hub.where.toLowerCase())}.</span></li>
    </ul>`;
  }
  function mapBlock(c) {
    return `<div class="g-map" role="img" aria-label="Map of ${attr(c.full)}"><i class="g-road g-r1"></i><i class="g-road g-r2"></i><i class="g-road g-r3"></i><span class="g-pin">${icon('pin')}</span><span class="g-map-l">${esc(c.full)}</span></div>`;
  }

  /* ---------- /web/visit (the friend's page, no app) ---------- */
  route('/web/visit', () => {
    const i = inv(), c = CAMPUSES[i.campus], o = invOpt(), who = firstName();
    const isX = o.kind === 'christmas';
    return view({
      chrome: 'web', url: inviteLink(),
      html: `
      <div class="web-hero g-hero ${isX ? 'g-hero-x' : ''}">
        ${isX ? '<div class="art art-christmas g-hero-art" aria-hidden="true"></div>' : ''}
        <div class="g-hero-in">
        <img class="g-hero-logo" src="${LOGO}" alt="LifeChurch" onerror="this.remove()">
        ${isX ? `<div class="kicker">${who ? esc(who) + ' invited you to' : 'You\u2019re invited to'}</div>
          <h1 class="h1">Christmas at LifeChurch</h1>
          <p class="g-hero-p">${esc(CHRISTMAS.blurb)}</p>`
        : `<div class="kicker">${who ? esc(who) + ' invited you' : 'You\u2019re invited'}</div>
          <h1 class="h1">Bold. Authentic. Life together.</h1>
          <p class="g-hero-p">${who ? `${esc(who)} would love to see you` : 'We\u2019d love to see you'} at <b>${esc(c.full)}</b>.</p>`}
        <div class="g-when"><div><span class="tiny">${esc(o.day.split(',')[0])}</span><b>${esc(shortDay(o))}</b></div><div><span class="tiny">Service</span><b>${esc(o.time)}</b></div><div><span class="tiny">Length</span><b>~1 hour</b></div></div>
        </div>
      </div>
      <div class="pad">
        ${i.saved ? `<div class="card accent g-saved"><b>You\u2019re all set.</b> We\u2019ll text you a reminder the day before${i.tell && who ? ` and let ${esc(who)} know you\u2019re coming` : ''}. A greeter will meet you at the Hub.</div>` : ''}
        ${isX ? `<p class="small">${who ? `${esc(who)} would love to sit with you` : 'We\u2019d love to see you'} at <b>${esc(c.full)}</b>, ${esc(o.day)} at ${esc(o.time)}.</p>` : ''}
        <div class="h3">Where</div>
        <p class="small">${esc(c.address)}</p>
        ${mapBlock(c)}
        ${more('Get directions', { act: 'ext', arg: 'directions to ' + c.full })}
        <div class="divider"></div>
        <div class="h3">What to expect</div>
        ${expect(c, isX)}
        <div class="divider"></div>
        <div class="h3">Bringing kids?</div>
        <p class="small">${isX ? esc(CHRISTMAS.kids) + ' ' : ''}Pre-register in two minutes and skip the line at the ${esc(c.checkinDesk.toLowerCase())}.</p>
        ${more('Pre-register your kids', { go: '/kids/preregister' })}
        ${isX ? `<div class="divider"></div><p class="small muted">Can\u2019t make it? ${esc(CHRISTMAS.stream)}. Sundays at ${c.services.join(' and ')}, from ${esc(CHRISTMAS.nextSunday)}.</p>` : ''}
        <div class="divider"></div>
        ${i.saved ? '' : `<label class="g-tell"><input type="checkbox" ${i.tell ? 'checked' : ''} data-input="give.tell"> <span class="small">${who ? `Let ${esc(who)} know I\u2019m coming` : 'Let my friend know I\u2019m coming'}</span></label>`}
        ${btn(i.saved ? 'Spot saved' : 'Save my spot', { act: 'give.saveSpot', cls: 'block' + (i.saved ? ' done' : '') })}
        <button class="btn ghost block g-gap" data-act="ext" data-arg="the App Store (optional)">Get the app (optional)</button>
        <p class="tiny muted center g-note">You don\u2019t need the app to visit. lifechurchnv.com · (775) 852-3833</p>
      </div>`,
    });
  });
  onInput('give.tell', el => { const i = inv(); i.tell = el.checked; S.invite = i; save(); });
  act('give.saveSpot', () => {
    const i = inv(); if (i.saved) { i.saved = false; update({ invite: i }); return; }
    i.saved = true; update({ invite: i });
    const o = invOpt(); toast(`Spot saved. See you ${o.kind === 'christmas' ? o.day.split(',')[0] === 'Thu' ? 'Christmas Eve' : o.day : o.day}!`);
  });

  /* ---------- /plan-visit (in the app, for guests) ---------- */
  function planned() {
    const p = S.planned;
    if (!p || !CAMPUSES[p.campus]) return null;
    const o = visitOptions(p.campus).find(x => x.id === p.opt);
    return o ? { campus: p.campus, o } : null;
  }
  route('/plan-visit', () => {
    const p = planned();
    const sp = EVENTS.find(e => e.id === 'e8');
    return view({
      title: 'Plan your visit', tab: 'more',
      html: `
      <div class="web-hero g-hero g-hero-app"><div class="kicker">${xmas() ? 'I\u2019m new · Christmas week' : 'I\u2019m new'}</div><h1 class="h1">Plan your visit</h1><p class="g-hero-p">${xmas() ? `Two campuses, one church. ${esc(CHRISTMAS.name)}: ${esc(CHRISTMAS.blurb)}` : 'Two campuses, one church. Come as you are.'}</p></div>
      ${p ? `<div class="sec"><div class="card accent"><b>You\u2019re coming to ${esc(occasion(p.o))}</b>: ${esc(p.o.day)} at ${esc(p.o.time)}, ${esc(CAMPUSES[p.campus].name)}. A greeter will meet you at the Hub.</div></div>` : ''}
      ${section(xmas() ? 'Pick a campus and service' : 'Pick a campus', Object.values(CAMPUSES).map(c => `<div class="card g-camp ${c.id === S.campus ? 'accent' : ''}">
          <div class="g-pick-t"><b>${esc(c.full)}</b>${campusTag(c.id)}</div>
          <p class="small muted">${esc(c.address)}</p>
          ${optChips(c.id, o => !!p && p.campus === c.id && p.o.id === o.id, 'give.plan')}
          ${staffByName(c.pastor) && window.staffRow ? `<div class="list g-pastor">${staffRow(staffByName(c.pastor), `${c.pastorTitle} · say hi before you visit`)}</div>` : `<p class="tiny muted g-note">${esc(c.pastor)}, ${esc(c.pastorTitle)}</p>`}
        </div>`).join(''))}
      ${section('What to expect', expect(campus(), xmas()))}
      ${section('Kids', `<div class="card"><p class="small">${xmas() ? esc(CHRISTMAS.kids) + ' On regular Sundays, ' : ''}LCKids has rooms for infants through 5th grade at both campuses. Pre-register so check-in takes seconds.</p>${more('Pre-register kids', { go: '/kids/preregister' })}</div>`)}
      ${section('After your visit', `<div class="list">${sp ? row({ icon: 'sparkle', title: sp.name, sub: `${sp.when} · meet our pastors over lunch`, go: '/connect/event/e8' }) : ''}${row({ icon: 'play', title: 'Watch a message first', sub: 'Recent messages online', go: '/watch' })}</div>`)}
      <div class="sec">${btn(p ? 'You\u2019re all set' : xmas() ? 'I\u2019m coming to Christmas' : 'I\u2019m coming Sunday', { act: 'give.planGo', cls: 'block' + (p ? ' done' : '') })}</div>`,
    });
  });
  act('give.plan', v => { const [c, id] = v.split(/\|(.+)/); update({ planned: { campus: c, opt: id } }); });
  act('give.planGo', () => {
    if (!planned()) update({ planned: { campus: S.campus, opt: defaultOpt(visitOptions(S.campus)).id } });
    const p = planned();
    toast(`See you ${p.o.day} at ${CAMPUSES[p.campus].name}, ${p.o.time}`);
  });

  /* ---------- /more ---------- */
  const MORE_ITEMS = {
    streaks: () => feature('streaks') && !S.simple && signedIn() ? row({ icon: 'flame', title: 'Streaks & badges', sub: `${S.streak}-week Sunday streak`, go: '/more/streaks' }) : '',
    invite: () => row({ icon: 'share', title: 'Invite a friend', sub: xmas() ? `Invite someone to ${CHRISTMAS.name}` : 'Send a personal invite to Sunday', go: '/invite' }),
    visit: () => row({ icon: 'pin', title: 'Plan a visit', sub: xmas() ? 'Christmas services, Sundays, what to expect, kids' : 'Times, what to expect, kids', go: '/plan-visit' }),
    prayer: () => row({ icon: 'pray', title: 'Prayer', sub: 'Ask for prayer or pray for others', go: '/prayer' }),
    events: () => row({ icon: 'cal', title: 'Events', sub: `At ${campus().name} and both campuses`, go: '/connect/events' }),
    campuses: () => row({ icon: 'globe', title: 'Campuses', sub: xmas() ? 'Reno and Sparks · Christmas times' : 'Reno and Sparks', go: '/more/campuses' }),
    settings: () => row({ icon: 'settings', title: 'Settings', sub: 'Appearance, text size, notifications', go: '/more/settings' }),
  };
  const MORE_ORDER = {
    parent: ['streaks', 'invite', 'events', 'prayer', 'campuses', 'settings', 'visit'],
    youngadult: ['events', 'invite', 'streaks', 'prayer', 'campuses', 'settings', 'visit'],
    older: ['prayer', 'events', 'campuses', 'settings', 'streaks', 'invite', 'visit'],
    guest: ['visit', 'campuses', 'events', 'prayer', 'invite', 'settings'],
    staff: ['invite', 'events', 'prayer', 'streaks', 'campuses', 'settings', 'visit'],
  };
  const initials = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
  route('/more', () => {
    const p = persona();
    const order = MORE_ORDER[S.persona] || MORE_ORDER.parent;
    return view({
      tab: 'more',
      html: `
      <div class="pad g-more-top">
        <button class="g-prof" data-go="/more/profile">
          <span class="g-av">${S.persona === 'guest' ? icon('users') : esc(initials(p.name))}</span>
          <span class="li-tx"><span class="g-prof-n">${esc(p.name)}</span><span class="li-s">${esc(p.desc)}</span><span class="li-s">${icon('pin', 'g-tiny-ic')} ${esc(campus().full)}</span></span>
          ${icon('chev', 'li-chev')}
        </button>
        <label class="g-search">${icon('search')}<input class="input" type="search" placeholder="Search More" data-input="give.moreSearch" aria-label="Search More"></label>
      </div>
      ${S.simple ? `<div class="px"><button class="card g-call" data-act="ext" data-arg="${attr(LINKS.call)}">${icon('chat')}<span><b>Call the church</b><span class="small muted">(775) 852-3833</span></span></button></div>` : ''}
      <div class="g-more-lists">
      ${section('', `<div class="list">${order.map(k => MORE_ITEMS[k]()).join('')}</div>`)}
      ${section('About LifeChurch', `<div class="list">
        ${row({ icon: 'users', title: 'Meet the staff', sub: 'Pastors and staff at Reno and Sparks', go: '/team' })}
        ${row({ icon: 'info', title: 'Who we are', act: 'ext', arg: LINKS.who, right: icon('link', 'li-chev') })}
        ${row({ icon: 'book', title: 'What we believe', act: 'ext', arg: LINKS.believe, right: icon('link', 'li-chev') })}
        ${row({ icon: 'chat', title: 'Call (775) 852-3833', sub: 'Church office', act: 'ext', arg: LINKS.call, right: '' })}
        ${row({ icon: 'note', title: 'info@lifechurchnv.com', sub: 'Email the church', act: 'ext', arg: LINKS.email, right: '' })}
      </div>`)}
      ${section('More from LifeChurch', `<div class="list">
        ${row({ icon: 'star', title: 'Basecamp', act: 'ext', arg: LINKS.basecamp, right: icon('link', 'li-chev') })}
        ${row({ icon: 'kids', title: 'KidsLife Preschool', act: 'ext', arg: LINKS.kidslife, right: icon('link', 'li-chev') })}
        ${row({ icon: 'book', title: 'Life Christian Academy', act: 'ext', arg: LINKS.lca, right: icon('link', 'li-chev') })}
      </div>`)}
      </div>
      <p class="g-none muted small center" hidden>Nothing in More matches. Try Search on Watch or Connect.</p>
      <p class="tiny muted center g-gap">LifeChurch NV app · prototype</p>`,
    });
  });
  onInput('give.moreSearch', el => {
    const q = el.value.trim().toLowerCase(); let any = false;
    document.querySelectorAll('.g-more-lists .sec').forEach(sec => {
      let n = 0;
      sec.querySelectorAll('.li').forEach(li => { const show = !q || li.textContent.toLowerCase().includes(q); li.hidden = !show; if (show) n++; });
      sec.hidden = n === 0; if (n) any = true;
    });
    const none = document.querySelector('.g-none'); if (none) none.hidden = any;
  });

  /* ---------- /more/settings ---------- */
  const autoLook = () => (matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  // Seasonal looks sit on top of the light/dark choice: turning one off goes back to that choice.
  const SEASONAL = [['christmas', 'Christmas'], ['advent', 'Advent'], ['off', 'Off']];
  const seasonalOn = () => S.look === 'christmas' || S.look === 'advent';
  const baseLook = () => (S.lookAuto ? autoLook() : S.lookBase || 'dark');
  function prefs() {
    if (!S.notifPrefs) S.notifPrefs = Object.fromEntries([...NOTIF_CATS.map(c => [c[0], true]), ['quiet', true]]);
    return S.notifPrefs;
  }
  route('/more/settings', () => {
    const mode = seasonalOn() ? (S.lookAuto ? 'auto' : S.lookBase || 'dark') : (S.lookAuto && S.look === autoLook() ? 'auto' : S.look);
    const season = seasonalOn() ? S.look : 'off';
    const np = prefs(), p = persona();
    const swRow = (title, sub, on, a, arg) => `<div class="li"><span class="li-tx"><span class="li-t">${esc(title)}</span>${sub ? `<span class="li-s">${esc(sub)}</span>` : ''}</span>${toggle(on, a, arg, title)}</div>`;
    return view({
      title: 'Settings', tab: 'more',
      html: `
      ${section('Appearance', `<div class="seg" role="group" aria-label="Appearance">${[['light', 'Light'], ['dark', 'Dark'], ['auto', 'Automatic']].map(([v, l]) => `<button class="${mode === v ? 'on' : ''}" data-act="give.look" data-arg="${v}" aria-pressed="${mode === v}">${l}</button>`).join('')}</div>
        <p class="tiny muted g-note">Automatic follows your phone\u2019s light or dark setting.${seasonalOn() ? ' Choosing one turns the seasonal theme off.' : ''}</p>
        <div class="g-gap"><div class="field"><span>Seasonal theme</span></div>
          <div class="seg" role="group" aria-label="Seasonal theme">${SEASONAL.map(([v, l]) => `<button class="${season === v ? 'on' : ''}" data-act="${v === 'off' ? 'give.seasonOff' : 'setLook'}" data-arg="${v}" aria-pressed="${season === v}">${l}</button>`).join('')}</div></div>
        <p class="tiny muted g-note">Christmas: warm gold and starlight through Jan 5. Advent: deep blue and candlelight through Dec 24. Seasonal themes change the Home header and one tint; buttons stay green.</p>`)}
      ${section('Text and layout', `<div class="list">
        ${swRow('Large text', 'Bigger text on every screen; also follows your phone\u2019s text size', S.large, 'give.large', '')}
        ${swRow('Simple mode', 'Bigger buttons, fewer cards, no streaks', S.simple, 'give.simple', '')}
      </div>`)}
      ${section('Campus', `<div class="list">${row({ icon: 'pin', title: campus().full, sub: 'Sets service times, kids check-in, groups and events', act: 'pickCampus', right: '<span class="tag">Change</span>' })}</div>`)}
      ${section('Personalize', `<div class="card flat"><div class="li-t">${esc(p.label)}: ${esc(p.name)}</div><p class="small muted">${esc(p.desc)}</p>
          <p class="tiny muted">In the prototype, change who you are in the demo panel. In the app you can pin or hide any Home card by pressing and holding it.</p>
          ${more('Reset Home to default', { act: 'give.resetHome' })}</div>`)}
      ${section('Notifications', `<div class="list">${NOTIF_CATS.map(([id, l, sub]) => swRow(l, sub, np[id] !== false, 'give.notif', id)).join('')}</div>
        <div class="list g-gap">${swRow('Quiet hours', '9:00 PM to 7:00 AM. Anything sent then waits until morning.', np.quiet !== false, 'give.notif', 'quiet')}</div>
        <p class="tiny muted g-note">At most one non-urgent notification a day. Safety alerts (a closed campus, a child needing a parent) always come through. Prayer requests and giving amounts stay hidden on the lock screen.</p>`)}
      ${section('Account', `<div class="list">${row({ icon: 'users', title: 'Profile and household', go: '/more/profile' })}${row({ icon: 'info', title: 'Privacy', sub: 'Nothing is shared with advertisers', act: 'ext', arg: 'the privacy policy' })}</div>`)}`,
    });
  });
  act('give.look', v => {
    const wasSeasonal = seasonalOn();
    if (v === 'auto') update({ look: autoLook(), lookAuto: true });
    else update({ look: v, lookAuto: false, lookBase: v });
    toast(v === 'auto' ? `Automatic: following your phone (${autoLook()})${wasSeasonal ? '. Seasonal theme off' : ''}` : wasSeasonal ? 'Seasonal theme off' : `${v === 'light' ? 'Light' : 'Dark'} appearance`);
  });
  act('give.seasonOff', () => update({ look: baseLook() }));
  act('give.large', () => update({ large: !S.large }));
  act('give.simple', () => update({ simple: !S.simple }));
  act('give.notif', id => { const np = prefs(); np[id] = np[id] === false; update({ notifPrefs: np }); });
  act('give.resetHome', () => toast('Home reset to the default for your persona'));

  /* ---------- /more/profile ---------- */
  route('/more/profile', () => {
    const p = persona();
    if (S.persona === 'guest') return view({
      title: 'Profile', tab: 'more',
      html: `<div class="pad"><div class="g-prof g-prof-lg"><span class="g-av">${icon('users')}</span><span class="li-tx"><span class="g-prof-n">Guest</span><span class="li-s">Visiting for the first time</span></span></div>
        <p class="small muted">You can watch, give and plan a visit without an account. An account lets you check in kids, save notes and join a group.</p>
        ${btn('Create an account', { act: 'ext', arg: 'account sign-up', cls: 'block' })}
        <div class="g-gap">${more('Plan your visit', { go: '/plan-visit' })}</div></div>`,
    });
    const h = HOUSEHOLDS[S.persona] || HOUSEHOLDS.youngadult;
    return view({
      title: 'Profile', tab: 'more',
      html: `
      <div class="pad"><div class="g-prof g-prof-lg"><span class="g-av">${esc(initials(p.name))}</span><span class="li-tx"><span class="g-prof-n">${esc(p.name)}</span><span class="li-s">${esc(p.desc)}</span></span></div></div>
      ${section('Household', `<div class="list">${h.adults.map(([n, r]) => `<div class="li"><span class="g-av g-av-sm">${esc(initials(n))}</span><span class="li-tx"><span class="li-t">${esc(n)}</span><span class="li-s">Adult · ${esc(r)}</span></span></div>`).join('')}
        ${h.kids.map(([n, r]) => `<div class="li"><span class="g-av g-av-sm g-av-kid">${esc(initials(n))}</span><span class="li-tx"><span class="li-t">${esc(n)}</span><span class="li-s">Child · ${esc(r)}</span></span>${feature('checkin') ? `<button class="more" data-go="/kids/checkin">Check in →</button>` : ''}</div>`).join('')}
        </div>${h.kids.length ? '<p class="tiny muted g-note">Allergies and pickup codes are visible to kids staff only.</p>' : ''}`)}
      ${section('Campus', `<div class="list">${row({ icon: 'pin', title: campus().full, sub: campus().address, act: 'pickCampus', right: '<span class="tag">Change</span>' })}</div>`)}
      ${section('Your journey', `<div class="list">${row({ icon: 'sparkle', title: 'Next steps', sub: 'Starting Point, groups, serving, baptism', go: '/connect/nextsteps' })}
        ${feature('streaks') && !S.simple ? row({ icon: 'flame', title: 'Streaks & badges', go: '/more/streaks' }) : ''}</div>`)}
      ${feature('giving') ? section('Giving', `<div class="list">${row({ icon: 'give', title: `${year()} giving so far`, sub: fmtMoney(ytdTotal()), go: '/give/impact' })}
        ${row({ icon: 'note', title: `${year() - 1} giving statement`, sub: 'PDF for taxes (sample)', act: 'give.statement' })}
        ${S.recurring ? row({ icon: 'cal', title: 'Recurring gift', sub: `${fmtMoney(S.recurring.amount)} ${freqLabel(S.recurring.freq).toLowerCase()}${S.recurring.paused ? ' · paused' : ''}`, go: '/give/recurring' }) : ''}</div>`) : ''}
      <div class="sec">${more('Settings', { go: '/more/settings' })}</div>`,
    });
  });
  act('give.statement', () => toast(`${year() - 1} giving statement would download (sample)`));

  /* ---------- /more/campuses ---------- */
  route('/more/campuses', () => view({
    title: 'Campuses', tab: 'more',
    html: `<div class="pad"><h1 class="h1">Two campuses, one church</h1><p class="muted small">Same message every Sunday. Kids check-in and some programs are run by each campus.</p>
      ${xmas() ? `<div class="card flat g-xnote">${icon('star', 'g-gold')}<span class="small">${esc(CHRISTMAS.closed)}</span></div>` : ''}</div>
    ${Object.values(CAMPUSES).map(c => `<div class="px"><div class="card g-campus ${c.id === S.campus ? 'accent' : ''}">
      <div class="g-pick-t"><span class="h2">${esc(c.full)}</span>${c.id === S.campus ? '<span class="tag tag-on">My campus</span>' : ''}</div>
      ${staffByName(c.pastor) && window.staffRow ? `<div class="list g-pastor">${staffRow(staffByName(c.pastor), c.pastorTitle)}</div>` : `<p class="small muted">${esc(c.pastor)}, ${esc(c.pastorTitle)}</p>`}
      <div class="g-kv">${icon('pin')}<span>${esc(c.address)}</span></div>
      ${xmas() ? `<div class="g-kv">${icon('star', 'g-gold')}<span><b>${esc(CHRISTMAS.name)}:</b> ${esc(xmasTimes(c))}</span></div>` : ''}
      <div class="g-kv">${icon('clock')}<span>Sundays ${c.services.join(' & ')}${xmas() ? ` (next: ${esc(CHRISTMAS.nextSunday)})` : ''}</span></div>
      <div class="g-kv">${icon('users')}<span>LCYouth: ${c.youth ? c.youth.map(y => `${esc(y.who)}, ${esc(y.when)}`).join('; ') : 'meets at the Reno campus (middle school Tue, high school Wed)'}${xmas() && c.youthBreak ? `<br><span class="muted">${esc(c.youthBreak)}</span>` : ''}</span></div>
      <div class="g-kv">${icon('kids')}<span>LCKids: ${esc(c.kidsLeads.map(k => k.name).join(', '))}</span></div>
      <div class="g-kv">${icon('tv')}<span>${esc(c.online)}</span></div>
      <div class="g-row">${more('Get directions', { act: 'ext', arg: 'directions to ' + c.full })}
        ${c.id === S.campus ? '' : `<button class="btn ghost sm" data-act="setCampus" data-arg="${c.id}">Set as my campus</button>`}</div>
    </div></div>`).join('')}`,
  }));

  /* ---------- /more/streaks ---------- */
  route('/more/streaks', () => {
    if (!feature('streaks')) return view({ title: 'Streaks & badges', tab: 'more', html: `<div class="empty">${icon('flame', 'g-big-ic')}<h2 class="h2">Streaks are turned off</h2><p class="small">Your church has switched streaks and badges off for now.</p></div>` });
    const bumped = !!S.streakBumped;
    const notes = 3 + (bumped ? 1 : 0);
    const sun = S.streak || 0;
    const famVerses = 6 + Object.keys(S.saidIt || {}).length;
    // Christmas week badge: be at Christmas at LifeChurch (on campus once it starts) or watch it live online.
    const xmasBadge = S.when === 'surge' || (isChristmasEve() && (onCampus() ? liveState().status !== 'soon' : !!S.tasks.live));
    const badges = [
      ['Christmas week', 'star', xmasBadge],
      ['First Sunday', 'play', true],
      ['4 Sundays', 'flame', sun >= 4],
      ['Notes: 4 weeks', 'note', notes >= 4],
      ['Notes: 12 weeks', 'note', false],
      ['First verse', 'book', true],
      ['Prayed for 10', 'pray', true],
      ['Read 7 of 7', 'book', false],
      ['First time serving', 'hand', S.persona === 'staff'],
    ];
    const weeks = n => Array.from({ length: 8 }, (_, i) => `<i class="${i >= 8 - n ? 'on' : ''}"></i>`).join('');
    return view({
      title: 'Streaks & badges', tab: 'more',
      html: `
      <div class="pad"><div class="kicker">Your habits</div><h1 class="h1">Keep showing up</h1><p class="muted small">Streaks count weeks, not days, with one free miss a month. Only you see them.</p></div>
      ${bumped ? `<div class="px"><div class="card accent g-bump">${icon('sparkle')}<span><b>Notes streak: ${notes} weeks!</b> Your notes from Sunday counted. You earned the 4-week badge.</span></div></div>` : ''}
      <div class="px g-streaks">
        <div class="card g-streak"><div class="g-st-top">${icon('flame')}<b>${sun}</b><span>week${sun === 1 ? '' : 's'}</span></div><div class="li-t">Sunday streak</div>
          <div class="g-weeks" aria-hidden="true">${weeks(Math.min(sun, 8))}</div><p class="tiny muted">On campus or online: both count the same.${sun ? '' : ' Start a new one this Sunday.'}</p></div>
        <div class="card g-streak ${bumped ? 'g-grew' : ''}"><div class="g-st-top">${icon('note')}<b>${notes}</b><span>weeks</span></div><div class="li-t">Sermon notes</div>
          <div class="g-weeks" aria-hidden="true">${weeks(notes)}</div><p class="tiny muted">${bumped ? '+1 this week' : `Take notes this Sunday to make it ${notes + 1}.`}</p>${bumped ? '' : more('Open notes', { go: '/notes' })}</div>
        <div class="card g-streak"><div class="g-st-top">${icon('book')}<b>5</b><span>of 7</span></div><div class="li-t">Daily reading</div>
          <div class="bar"><i style="width:71%"></i></div><p class="tiny muted">Days read this week · 2-week streak</p></div>
        ${hasKids() ? `<div class="card g-streak"><div class="g-st-top">${icon('users')}<b>${famVerses}</b><span>verses</span></div><div class="li-t">Carter family total</div>
          <p class="tiny muted">Memory verses learned this year by Jordan, Sam, Mia and Eli.</p>${more('Verse challenge', { go: '/kids/challenge' })}</div>` : `<div class="card g-streak"><div class="g-st-top">${icon('star')}<b>3</b><span>verses</span></div><div class="li-t">Memory verses</div><p class="tiny muted">Learned this year.</p></div>`}
      </div>
      ${section('Badges', `<div class="g-badges">${badges.map(([l, ic, on]) => `<div class="g-badge ${on ? 'on' : ''}" aria-label="${attr(l + (on ? ', earned' : ', not yet'))}"><span class="g-badge-ic ${l === 'Christmas week' ? 'g-badge-x' : ''}">${icon(ic)}</span><span class="tiny">${esc(l)}</span></div>`).join('')}</div>
        ${xmas() && !xmasBadge ? `<p class="small g-note">${icon('star', 'g-tiny-ic g-gold')} <b>Christmas week badge:</b> come to ${esc(CHRISTMAS.name)} or watch the Christmas Eve live stream.</p>` : ''}
        <p class="tiny muted g-note">No leaderboards. A missed week shows \u201cStart a new one\u201d, never a guilt message.</p>`)}
      <div class="sec">${more('Notification settings', { go: '/more/settings' })}</div>`,
    });
  });
})();
