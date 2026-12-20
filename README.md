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

Real, from lifechurchnv.com, YouTube and Facebook (December 2026): campus names, addresses, Sunday service times, campus pastors, LCYouth nights, LCKids leads, Women's Bible Study days, events and their dates (Cocoa, Cookies, and Christmas Lights; Christmas at LifeChurch on Dec 23–24; Family Prayer Room: Advent; the January classes), ministry names, the "A Classic Christmas" series with its first two messages, past message titles and thumbnails, and the brand (lime #89C540, near-black #151515, Montserrat 800 uppercase headlines, the logo).

Invented: Christmas service times, the Carter family, the notes for "The Carol" (part 3) and "The Gift" (part 4, Christmas Eve), the kids lesson, the Women's Bible Study content, groups, prayer requests, giving numbers and the Christmas Offering goal, Surge 2027, the staff, the checklist and the social calendar. The demo week is Christmas week 2026: Sunday Dec 20 to Christmas Eve, Thursday Dec 24. Scripture is the World English Bible (public domain).

## Code layout

No build step, no libraries. Plain scripts loaded in order by `index.html`.

| File | What it holds |
| --- | --- |
| `js/data.js` | All sample data (campuses, personas, sermon, kids lesson, groups, events, giving, Surge, staff) |
| `js/core.js` | State, simulated clock, router, actions, shared UI helpers, demo panel |
| `css/app.css` | Design system: theme tokens, type, cards, buttons, lists, sheets, demo panel |
| `media/hero-*.mp4`, `media/hero-*.jpg` | Home header loops (worship, arrive, kids, people), about 1 MB each, cut from the header film on lifechurchnv.com, with still frames |
| `media/ann-*.jpg` | Announcement photos, the church's own from lifechurchnv.com (Christmas, Give and home pages), about 30–130 KB each |
| `js/screens/home.js` | Home, inbox, Watch, join live, sermon notes, announcements, Hub, Sunday prayer, clip sharing |
| `js/screens/kids.js` | Kids check-in and pickup pass, take-home recap, verse challenge, pre-register, Surge hub and guest page |
| `js/screens/connect.js` | Connect, ministries, groups, Women's Bible Study, group guide, prayer wall, events, next steps, serve |
| `js/screens/give.js` | Give, impact, recurring gifts, invite a friend, Plan your visit, More, settings, streaks |
| `js/screens/staff.js` | Staff home and checklist, AI import review, prayer queue, feature controls, social calendar |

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
