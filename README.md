# LifeChurch NV app prototype

Phase 0 of the LifeChurch NV app build plan: a clickable, phone-sized web prototype with sample data. No sign-in, no server, no real giving or check-in.

## Run it

```bash
python3 -m http.server 8123 --bind 127.0.0.1 --directory prototype
```

Then open http://localhost:8123. On a laptop the demo panel sits beside the phone; on a phone, tap **Demo** at the bottom right.

The demo panel has the build plan's switches: **who** (parent, young adult, older member, guest, staff), **when** (Sunday morning, Monday, midweek, Christmas Eve, Surge week), **campus** (Reno or Sparks), **Sunday or Christmas Eve** (on campus or at home) and **look** (light, dark, Christmas, Advent, large text, simple mode). It also tracks the five tester tasks and the three staff tasks. Progress is kept in the browser's local storage; **Reset demo** clears it.

## Two campuses

LifeChurch NV meets at Reno and Sparks. The campus chip in the header (and the demo panel) switches campus, and these follow it:

| Follows the campus | Reno | Sparks |
| --- | --- | --- |
| Pastor | Dave Pretlove, Lead Pastor | Jericho Toilolo, Location Pastor |
| Kids check-in rooms, desk and LCKids leads | Reno rooms | Sparks rooms |
| LCYouth | Middle school Tue, high school Wed | Not listed at Sparks; points to Reno |
| Christmas at LifeChurch (times invented) | Wed Dec 23 6:30 PM; Thu Dec 24 3:00 and 4:30 PM | Thu Dec 24 3:00 and 4:30 PM |
| Women's Bible Study (sign-up now) | Tuesdays, from Jan 26 | Wednesdays, Jan 20 – Mar 10 |
| At the Hub card | Reno lobby | Sparks entrance |
| Surge (dates invented) | June 21–25, 2027 | July 12–16, 2027 |
| Groups, events, prayer queue, staff checklist | Filtered to the campus, with "both" and online items | Same |
| Feature controls | Kids check-in, Surge, Hub and Women's Bible Study can be switched off per campus | Same |

## What's real and what's invented

Real, from lifechurchnv.com, YouTube and Facebook (December 2026): campus names, addresses, Sunday service times, campus pastors, LCYouth nights, LCKids leads, Women's Bible Study days, Moms Connect (from the church's Instagram), the staff team with their titles and photos (lifechurchnv.com/about-us/our-team), the devotionals (the church's own Instagram posts) and the Thanksgiving 18 staff videos, events and their dates (Cocoa, Cookies, and Christmas Lights; Christmas at LifeChurch on Dec 23–24; Family Prayer Room: Advent; the January classes), ministry names, the "A Classic Christmas" series with its first two messages, past message titles and thumbnails, and the brand (lime #89C540, near-black #151515, Montserrat 800 uppercase headlines, the logo).

Invented: Christmas service times, the Carter family, the notes for "The Carol" (part 3) and "The Gift" (part 4, Christmas Eve), the kids lesson, the Women's Bible Study content, groups, prayer requests, giving numbers and the Christmas Offering goal, Surge 2027, the staff "About" lines and "Ask about" topics (written from each title), Bible references on 13 of the 17 devotionals, the playlists and their sing-at-home ideas, the car questions, the next Moms Connect date, the staff checklist and the social calendar. [docs/content-review.md](../docs/content-review.md) lists what a pastor should check. The demo week is Christmas week 2026: Sunday Dec 20 to Christmas Eve, Thursday Dec 24. Scripture is the World English Bible (public domain).

## Code layout

No build step, no libraries. Plain scripts loaded in order by `index.html`.

| File | What it holds |
| --- | --- |
| `js/data.js` | All sample data (campuses, personas, sermon, kids lesson, groups, events, giving, Surge, staff) |
| `js/core.js` | State, simulated clock, router, actions, shared UI helpers, demo panel |
| `css/app.css` | Design system: theme tokens, type, cards, buttons, lists, sheets, demo panel |
| `media/hero-*.mp4`, `media/hero-*.jpg` | Home header loops (worship, arrive, kids, people), about 1 MB each, cut from the header film on lifechurchnv.com, with still frames |
| `media/ann-*.jpg` | Announcement photos, the church's own from lifechurchnv.com (Christmas, Give and home pages), about 30–130 KB each |
| `media/ev-*.jpg`, `min-*.jpg`, `grp-*.jpg`, other photos | Event, ministry, group, Surge, kids and impact photos, the church's own from lifechurchnv.com (Christmas, baptism, LC Adults, LC Students, LC Young Adults, LC Kids, Join a Team and Plan a Visit pages). `series.jpg` is the real "A Classic Christmas" series graphic. Every placeholder colour block (`.art-*` in `css/app.css`) now shows one of these |
| `media/icon-*.png`, `manifest.json` | App icon from the church's leaf mark. On a phone, Share → Add to Home Screen opens the prototype full screen like an installed app |
| `js/screens/home.js` | Home, inbox, Watch, join live, sermon notes, announcements, Hub, Sunday prayer, clip sharing |
| `js/screens/kids.js` | Kids check-in and pickup pass, take-home recap, verse challenge, pre-register, Surge hub and guest page |
| `js/screens/connect.js` | Connect, ministries, groups, Women's Bible Study, group guide, prayer wall, events, next steps, serve |
| `js/screens/give.js` | Give, impact, recurring gifts, invite a friend, Plan your visit, More, settings, streaks |
| `js/screens/staff.js` | Staff home and checklist, AI import review, prayer queue, feature controls, social calendar |
| Next steps (`/connect/nextsteps` in `js/screens/connect.js`) | Personalized: each persona has sample facts (Starting Point, baptized, Rooted, serving, kids at home, and woman or man from the profile) that the person can change under “About you”. Shows only steps that apply and aren’t done: Starting Point, baptism, the family baptism class, Women’s Bible Study and Moms Connect (women only; Moms Connect details are from the church’s Instagram, its next date is sample), a LifeGroup that fits, Rooted, and serving teams in order of fit with matching open spots. Home’s “Your next steps” card shows the top two. For people with kids at home, steps with free childcare and food (Moms Connect, Starting Point, Women’s Bible Study, a childcare LifeGroup) move to the top and show a childcare and food strip; the childcare and food details for Moms Connect, WBS and groups are invented |
| Devotionals (`/devotional`, `/devotionals`, `js/screens/devo.js`) | 17 short reflections from the church's own Instagram posts (Feb–Dec 2026), one a day by moment, as quote cards over church photos, with read-aloud. Scripture references are from the post for four of them and suggested for the rest. The Thanksgiving 18 staff videos (Nov 2025) link to Instagram from Devotionals and from each staff profile. Home shows today's devotional on weekdays; the car reads it aloud |
| Playlists (`/playlists`, `/playlists/:id` in `js/screens/worship.js`) | Worship playlists for adults (Sundays at LifeChurch, Christmas at LifeChurch, For quiet mornings) and, for parents, LCKids: sing it at home, which is Sunday's class songs with a "try this" idea for each to follow up the lesson, plus LCKids favorites. On Watch, Worship, the kids recap and the car screen ("Sing along with Mia and Eli", "Worship for the drive"). Song titles and artists are real; the playlists and the prompts are sample content |
| `js/screens/car.js`, `css/car.css` | In the car (`/car`): a mock of the app on a CarPlay or Android Auto screen, opened from Watch, the Demo panel ("Plug into a car") and a Home card for parents on weekdays. Tabs: For the drive (today's devotional, questions for each checked-in child read aloud with pauses to answer, Surge recap in Surge week, live audio on service days), Sunday, Messages and Playlists. Devotionals and questions are read aloud with the browser's voice; songs hand off to the music app. The devotionals are invented |
| `js/analytics.js` | Tester tracking with PostHog: who opened the prototype and what they did (screens, taps, Demo switches, tester tasks, and a session replay with text fields masked). **Off until `ANALYTICS.key` is set**, and only runs on the live site, never locally. Testers see a notice first, can give a name or opt out. Give each tester a personal link with `?t=TheirName` so their sessions are named |
| `js/screens/team.js`, `css/team.css` | Meet the staff (`/team`, `/team/:id`): the church's real staff from lifechurchnv.com/about-us/our-team, with both of their photos (`media/staff-*.jpg`), title, campus, "Ask me about" topics, a Message button, and their YouTube messages for those who preach. The site has no bios, so each "About" line only describes the role: **staff should replace these in their own words**. Ministry leader lists, the staff checklist owners and campus pastors now use and link to real staff |
| `js/screens/worship.js`, `css/worship.css` | Song requests and the Christmas Eve carol vote (`/worship`): vote for up to 3 carols with live results, request a song with a "why" note (private or shared), say "Me too" to others' requests, see today's songs. Worship team view at `/staff/songs`: tally, Christmas Eve set, every request including private notes, and "Plan for a Sunday", which sends the member a notification. Home cards: `songSet`, `songVote`, `songResult`, `songEve`. Feature switch `songs` per campus. Song titles and artists are real; votes, requests and set lists are invented |

Each `js/screens/*.js` has a matching `css/*.css`.

## Contract between screen files

- **Wrap each screen file in an IIFE** `(() => { ... })();`: all scripts share one global scope.
- **Routes:** `route('/path/:param', params => ({ title, html, tab, back, after, chrome, url }))`. `title` shows in the sub-screen bar, `tab` sets the active tab, `after(el)` runs after render, `chrome: 'web'` renders a browser frame with no tabs for guest web pages (`url` is its address).
- **Actions:** `act('area.name', (arg, el, event) => {})` handles clicks on `data-act="area.name" data-arg="..."`. `onInput('area.name', (el, e) => {})` handles input and change on `data-input`. Prefix every action with the area (`home.`, `kids.`, `connect.`, `give.`, `staff.`).
- **Navigation:** `data-go="/path"` on any element, or `go(path)`, `back()`, `goTab(tab)`.
- **State:** read and write `S`; call `set(patch)` to save and re-render, or change `S` then `save()` when no re-render is wanted. Shapes are documented at the top of `core.js`.
- **Shared helpers:** `btn`, `more`, `photoCard`, `row`, `section`, `campusTag`, `toggle`, `icon`, `fakeQR`, `toast`, `sheet`, `closeSheet`, `esc`, `onTick`, `now`, `liveState`, `fmtCountdown`, `fmtTime`, `fmtMoney`, `campus()`, `otherCampus()`, `persona()`, `feature(id)`, `isStaff()`, `isSunday()`, `onCampus()`, `hasKids()`, `markTask(key)`.
- **Classes:** prefix area classes (`h-`, `k-`, `c-`, `g-`, `s-`) and use the shared ones in `app.css`. Size text in `em` so large text and simple mode scale it. Use theme tokens (`--bg`, `--surface`, `--surface2`, `--text`, `--muted`, `--line`, `--accent`, `--link`), never hard-coded colors, except on photo cards.
- **One green button per screen.** Secondary actions use `more()` links or `.btn.ghost`.
- **Features:** hide anything whose `feature(id)` is off: `checkin`, `surge`, `hub`, `prayerwall`, `giving`, `streaks`, `wbs`.

## Routes by area

| Area | Routes |
| --- | --- |
| Home and Sundays | `/home`, `/inbox`, `/watch`, `/watch/message/:id`, `/live`, `/notes`, `/announcements`, `/hub`, `/prayer`, `/clip` |
| Kids and Surge | `/kids/checkin`, `/kids/pass`, `/kids/recap`, `/kids/challenge`, `/kids/preregister`, `/surge`, `/surge/day/:n`, `/web/surge` |
| Connect | `/connect`, `/connect/ministries`, `/connect/ministry/:id`, `/connect/groups`, `/connect/group/:id`, `/connect/womens`, `/connect/guide`, `/connect/prayerwall`, `/connect/events`, `/connect/event/:id`, `/connect/nextsteps`, `/connect/serve` |
| Give, invite and More | `/give`, `/give/thanks`, `/give/impact`, `/give/recurring`, `/invite`, `/plan-visit`, `/web/visit`, `/more`, `/more/settings`, `/more/profile`, `/more/campuses`, `/more/streaks` |
| Staff | `/staff`, `/staff/import`, `/staff/prayer`, `/staff/features`, `/staff/social` |

## Test-task markers

`markTask(key)` ticks the demo panel. Keys and the screens that set them: `live` (join live), `notes` and `highlight` (sermon notes), `checkin` (two kids checked in) and `recap` (kids recap opened), `wbs` (Women's Bible Study with its first week's reading), `give` and `impact` (Give), `approve`, `tick` and `featureOff` (Staff).

## Checked so far

On Dec 19, 2026, after moving the demo to Christmas week: 57 routes across every persona, moment, campus, on campus or at home, and the Christmas and light looks (7,980 renders, 184 distinct screens) showed no errors, missing values or "not built" screens, and no January content left over. The tester tasks pass on Sunday and on Christmas Eve, at Reno and Sparks.

Script and style links carry a version (`?v=2`); bump it when files change so browsers don't use cached copies.
