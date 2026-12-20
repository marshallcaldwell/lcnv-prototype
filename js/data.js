// Sample data for the LifeChurch NV prototype. The demo is set in Christmas week 2026.
// Real (from lifechurchnv.com, YouTube, Facebook, Dec 2026): campus names, addresses, Sunday service times,
// campus pastors, LCYouth nights, LCKids leads, Women's Bible Study days, event names and dates
// (Cocoa, Cookies, and Christmas Lights; Christmas at LifeChurch Dec 23–24; Family Prayer Room: Advent; January classes),
// the "A Classic Christmas" series and its first two messages, past messages.
// Invented: Christmas Eve service times, the family, part 3 and 4 sermon notes, groups, prayer requests,
// giving numbers, Surge, staff and everything else not listed above.

const LOGO = 'https://lifechurchnv.com/wp-content/uploads/2025/02/LifeChuch_Logo_Horizontal_WhiteGreen-1-4x.png';
const PHOTO = {
  knowGod: 'https://lifechurchnv.com/wp-content/uploads/2025/10/home-know-god.jpg',
  community: 'https://lifechurchnv.com/wp-content/uploads/2025/10/home-community.jpg',
};
const yt = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

const CAMPUSES = {
  reno: {
    id: 'reno', name: 'Reno', full: 'LifeChurch Reno',
    address: '10300 Rio Wrangler Pkwy, Reno, NV 89521',
    pastor: 'Dave Pretlove', pastorTitle: 'Lead Pastor',
    services: ['9:00 AM', '10:45 AM'],
    // Christmas at LifeChurch (website lists Wed Dec 23 and Thu Dec 24; times invented).
    christmas: [
      { day: 'Wed, Dec 23', time: '6:30 PM', when: 'midweek' },
      { day: 'Thu, Dec 24', time: '3:00 PM', when: 'christmaseve' },
      { day: 'Thu, Dec 24', time: '4:30 PM', when: 'christmaseve' },
    ],
    youth: [
      { who: 'Middle school (6th–8th)', when: 'Tuesdays, 6:00–8:00 PM' },
      { who: 'High school (9th–12th)', when: 'Wednesdays, 6:00–8:00 PM' },
    ],
    youthBreak: 'LCYouth is on Christmas break Dec 22 – Jan 5. Back Tuesday, Jan 6.',
    kidsLeads: [
      { name: 'Lauren Meyer', role: 'Elementary Ministries Director' },
      { name: 'Kristie Sump', role: 'Preschool Ministry' },
    ],
    rooms: {
      nursery: 'Nursery · Room 102',
      preschool: 'Preschool · Room 104',
      elementary: 'Elementary · Room 201 (K–5th)',
    },
    checkinDesk: 'Kids welcome desk, main lobby left',
    hub: {
      where: 'Main lobby, across from the café',
      staffed: 'Hub team: Linda and Marcus',
      today: ['Christmas at LifeChurch invite cards: take five for friends', 'Cocoa, Cookies, and Christmas Lights after the 10:45 service', 'Women\u2019s Bible Study sign-up and books ($15)', 'Free gift for first-time guests'],
    },
    wbs: {
      day: 'Tuesday', times: 'Tuesdays 9:30 AM or 6:30 PM', room: 'Room 210', starts: 'Tue, Jan 26',
      week: 1, started: false, nextMeeting: 'Tue, Jan 26', leader: 'Carol Benton',
    },
    surge: {
      dates: 'June 21–25, 2027', nights: 'Mon–Fri, 6:00–8:30 PM', ages: 'Age 4 through 5th grade',
      demoDay: 2, demoDate: 'Tue, June 22',
    },
    online: 'Live stream comes from this campus',
  },
  sparks: {
    id: 'sparks', name: 'Sparks', full: 'LifeChurch Sparks',
    address: '300 Los Altos Pkwy, Sparks, NV 89436',
    pastor: 'Jericho Toilolo', pastorTitle: 'Location Pastor',
    services: ['9:00 AM', '10:45 AM'],
    christmas: [
      { day: 'Thu, Dec 24', time: '3:00 PM', when: 'christmaseve' },
      { day: 'Thu, Dec 24', time: '4:30 PM', when: 'christmaseve' },
    ],
    youth: null, // not listed on the Sparks campus page; LCYouth meets at Reno
    youthBreak: 'LCYouth (at Reno) is on Christmas break Dec 22 – Jan 5.',
    kidsLeads: [
      { name: 'Corinne Killgore', role: 'Elementary Ministry' },
      { name: 'Jessica Simko', role: 'Preschool Ministry' },
    ],
    rooms: {
      nursery: 'Nursery · Room A',
      preschool: 'Preschool · Room B',
      elementary: 'Elementary · The Gym (K–5th)',
    },
    checkinDesk: 'Kids check-in kiosks, by the front doors',
    hub: {
      where: 'Front entrance, right of the doors',
      staffed: 'Hub team: Teresa and Josh',
      today: ['Christmas Eve invite cards for neighbors', 'Women\u2019s Winter Bible Study sign-up (starts Wed, Jan 20)', 'Hot cocoa by the front doors', 'Free gift for first-time guests'],
    },
    wbs: {
      day: 'Wednesday', times: 'Wednesdays 6:30 PM', room: 'Fellowship Room', starts: 'Wed, Jan 20',
      week: 1, started: false, nextMeeting: 'Wed, Jan 20', leader: 'Angela Ruiz',
    },
    surge: {
      dates: 'July 12–16, 2027', nights: 'Mon–Fri, 6:00–8:30 PM', ages: 'Age 4 through 5th grade',
      demoDay: 2, demoDate: 'Tue, July 13',
    },
    online: 'Joins the Reno live stream online',
  },
};

// The demo week. "When" picks a moment in it.
const WHEN = {
  sunday: { label: 'Sunday morning', short: 'Sun 8:41 AM', date: [2026, 11, 20, 8, 41, 30] },
  monday: { label: 'Monday', short: 'Mon 7:15 AM', date: [2026, 11, 21, 7, 15, 0] },
  midweek: { label: 'Midweek', short: 'Wed 5:30 PM', date: [2026, 11, 23, 17, 30, 0] },
  christmaseve: { label: 'Christmas Eve', short: 'Thu 2:41 PM', date: [2026, 11, 24, 14, 41, 30] },
  surge: { label: 'Surge week', short: 'Surge night 2', date: [2027, 5, 22, 20, 35, 0] },
};

// Christmas week details shared by every area.
const CHRISTMAS = {
  name: 'Christmas at LifeChurch',
  blurb: 'A Christmas celebration the whole family will enjoy, with Christmas music, a truth-filled message, and candlelight as we celebrate the birth of Jesus.',
  stream: 'Christmas Eve live stream: Thu, Dec 24 at 3:00 and 4:30 PM, from Reno',
  kids: 'Christmas services are family worship. Nursery and preschool (to age 4) check in as usual; kids 5 and up sit with their families and get a family activity pack at the door.',
  offering: 'Christmas Offering: 100% goes to local partners in Reno and Sparks',
  closed: 'Church offices are closed Dec 24 – Jan 1. Sunday services meet as usual on Dec 27 at 9:00 and 10:45.',
  nextSunday: 'Sun, Dec 27',
};

const PERSONAS = {
  parent: { label: 'Parent', name: 'Jordan Carter', first: 'Jordan', desc: 'Parent of Mia (4) and Eli (8)', kids: true },
  youngadult: { label: 'Young adult', name: 'Alex Rivera', first: 'Alex', desc: 'Age 24, in a LifeGroup, not serving yet' },
  older: { label: 'Older member', name: 'Ruth Hammond', first: 'Ruth', desc: 'Age 71, watches online some weeks' },
  guest: { label: 'Guest', name: 'Guest', first: 'friend', desc: 'Visiting for Christmas' },
  staff: { label: 'Staff', name: 'Dana Brooks', first: 'Dana', desc: 'Campus staff: kids and content' },
};

const KIDS = [
  { id: 'mia', name: 'Mia Carter', first: 'Mia', age: 4, group: 'preschool', grade: 'Preschool', allergy: 'Peanuts (staff only)' },
  { id: 'eli', name: 'Eli Carter', first: 'Eli', age: 8, group: 'elementary', grade: '3rd grade', allergy: null },
];

// The real series "A Classic Christmas": parts 1 and 2 are real messages on YouTube; 3 and 4 are invented.
const SERIES = {
  name: 'A Classic Christmas', art: 'christmas',
  parts: [
    { n: 1, title: 'The Creed', speaker: 'Pastor Dave Pretlove', date: 'Sun, Dec 6', yt: 'Y2jubATM2KE', len: '47:25' },
    { n: 2, title: 'The Council', speaker: 'Pastor Jericho Toilolo', date: 'Sun, Dec 13', yt: 'sxxNVPI5RhY', len: '39:57' },
    { n: 3, title: 'The Carol', speaker: null, date: 'Sun, Dec 20', current: true },
    { n: 4, title: 'The Gift', speaker: null, date: 'Christmas Eve, Dec 24' },
  ],
};

const SERMON = {
  series: 'A Classic Christmas', part: 'Part 3 of 4', title: 'The Carol',
  date: 'Sunday, Dec 20, 2026', main: 'Luke 2:8–14',
  bigIdea: 'The first Christmas carol was sung to ordinary people, and it was good news for all of us.',
  points: [
    {
      id: 'p1', lead: 'The first Christmas news came to ordinary people. It is', blank: 'good news', tail: ' for everyone.',
      body: 'Angels didn\u2019t sing to kings first. They sang to shepherds on the night shift. If it was for them, it\u2019s for you.',
      ref: 'Luke 2:10–11',
    },
    {
      id: 'p2', lead: 'Joy isn\u2019t the absence of fear. It\u2019s the', blank: 'presence', tail: ' of a Savior.',
      body: '\u201cDon\u2019t be afraid\u201d came before anything changed for the shepherds. The reason was a person, not a circumstance.',
      ref: 'Isaiah 9:6',
    },
    {
      id: 'p3', lead: 'Peace on earth starts with peace', blank: 'with God', tail: '.',
      body: 'The carol promises peace on earth. The gospel explains where it starts: Jesus makes peace between us and God.',
      ref: 'Romans 5:1',
    },
    {
      id: 'p4', lead: 'Good news is meant to be', blank: 'shared', tail: '.',
      body: 'The shepherds went and told everyone. Who could you invite to Christmas at LifeChurch this week?',
      ref: 'Luke 2:17',
    },
  ],
  nextSteps: ['Invite someone to Christmas at LifeChurch', 'Read Luke 2 together on Christmas Eve', 'Sign up for Women\u2019s Bible Study or a LifeGroup for January'],
};

// World English Bible (public domain).
const SCRIPTURE = {
  'Luke 2:8–14': 'There were shepherds in the same country staying in the field, and keeping watch by night over their flock. Behold, an angel of the Lord stood by them, and the glory of the Lord shone around them, and they were terrified. The angel said to them, \u201cDon\u2019t be afraid, for behold, I bring you good news of great joy which will be to all the people. For there is born to you today, in David\u2019s city, a Savior, who is Christ the Lord. This is the sign to you: you will find a baby wrapped in strips of cloth, lying in a feeding trough.\u201d Suddenly, there was with the angel a multitude of the heavenly army praising God, and saying, \u201cGlory to God in the highest, on earth peace, good will toward men.\u201d',
  'Luke 2:10–11': 'The angel said to them, \u201cDon\u2019t be afraid, for behold, I bring you good news of great joy which will be to all the people. For there is born to you today, in David\u2019s city, a Savior, who is Christ the Lord.\u201d',
  'Luke 2:11': 'For there is born to you today, in David\u2019s city, a Savior, who is Christ the Lord.',
  'Isaiah 9:6': 'For a child is born to us. A son is given to us; and the government will be on his shoulders. His name will be called Wonderful, Counselor, Mighty God, Everlasting Father, Prince of Peace.',
  'Romans 5:1': 'Being therefore justified by faith, we have peace with God through our Lord Jesus Christ;',
  'Luke 2:17': 'When they saw it, they publicized widely the saying which was spoken to them about this child.',
  'John 3:16': 'For God so loved the world, that he gave his only born Son, that whoever believes in him should not perish, but have eternal life.',
  'Matthew 1:23': '\u201cBehold, the virgin shall be with child, and shall give birth to a son. They shall call his name Immanuel,\u201d which is, being interpreted, \u201cGod with us.\u201d',
  'Isaiah 41:10': 'Don\u2019t you be afraid, for I am with you. Don\u2019t be dismayed, for I am your God. I will strengthen you. Yes, I will help you. Yes, I will uphold you with the right hand of my righteousness.',
  'Mark 4:39': 'He awoke, and rebuked the wind, and said to the sea, \u201cPeace! Be still!\u201d The wind ceased, and there was a great calm.',
  'Ruth 1:16': 'Ruth said, \u201cDon\u2019t urge me to leave you, and to return from following you, for where you go, I will go; and where you stay, I will stay. Your people will be my people, and your God my God.\u201d',
  'Ruth 2:12': 'May Yahweh repay your work, and a full reward be given to you from Yahweh, the God of Israel, under whose wings you have come to take refuge.',
};

const KIDS_LESSON = {
  story: 'The Shepherds Hear Good News', ref: 'Luke 2:8–20',
  preschool: {
    bigIdea: 'Jesus is the best news!', verse: '\u201cA Savior is born.\u201d Luke 2:11',
    did: ['Made shepherd headbands and acted out the angels\u2019 announcement', 'Built a stable out of blocks for baby Jesus'],
    questions: ['Who did the angels tell about baby Jesus?', 'What did the shepherds find in the manger?', 'Why are we happy that Jesus was born?', 'Can you say our verse with motions?', 'Who can you tell that Jesus is born?'],
  },
  elementary: {
    bigIdea: 'Good news is for everyone, so I can share it.', verse: '\u201cFor there is born to you today\u2026 a Savior, who is Christ the Lord.\u201d Luke 2:11',
    did: ['Wrote a \u201cgood news\u201d headline about Jesus\u2019 birth for a class newspaper', 'Made a star ornament to give a neighbor'],
    questions: ['Why do you think God told shepherds first?', 'What\u2019s the best news you\u2019ve ever heard? How is Jesus better news?', 'Who could you give your star ornament to this week?', 'How can our family share good news at Christmas?', 'What does the name \u201cImmanuel\u201d tell us about God?'],
  },
  songs: ['Go Tell It on the Mountain', 'Joy to the World', 'Away in a Manger', 'Angels We Have Heard on High'],
  nextWeek: 'Simeon and Anna meet baby Jesus (Luke 2:22\u201338): waiting is worth it when God keeps his promises.',
};

// Women's Bible Study starts in January at both campuses; Christmas week shows sign-up and the first week.
const WBS = {
  study: 'Ruth: Faithful in the Ordinary', weeks: 8,
  weekly: {
    1: { title: 'Week 1: Where you go, I will go', passage: 'Ruth 1', key: 'Ruth 1:16',
      reading: ['Day 1: Ruth 1:1–5', 'Day 2: Ruth 1:6–14', 'Day 3: Ruth 1:15–18', 'Day 4: Ruth 1:19–22', 'Day 5: Psalm 34:17–19'],
      questions: ['Naomi loses almost everything in five verses. Where do you see God in the losses?', 'What does Ruth\u2019s promise in 1:16 cost her?', 'When has someone stayed with you in a hard season?', 'What would it look like to be a Ruth to someone this year?'],
      video: 'Session 1 video (24 min)' },
    2: { title: 'Week 2: Gleaning in the field of grace', passage: 'Ruth 2', key: 'Ruth 2:12',
      reading: ['Day 1: Ruth 2:1–7', 'Day 2: Ruth 2:8–13', 'Day 3: Ruth 2:14–23', 'Day 4: Leviticus 19:9–10', 'Day 5: Psalm 91:1–4'],
      questions: ['Where do you see God\u2019s provision in the \u201cordinary\u201d details of Ruth 2?', 'Boaz notices Ruth before she asks for anything. Who noticed you when you needed it?', 'What \u201cfield\u201d has God placed you in this season?', 'How can our group be a Boaz to someone this week?'],
      video: 'Session 2 video (22 min)' },
  },
};

const GROUP_GUIDE = {
  title: 'Christmas week guide · A Classic Christmas, part 3',
  note: 'Most LifeGroups take Christmas week off. Use this guide with your group or around your own table.',
  icebreaker: 'What\u2019s one Christmas tradition your family would never skip?',
  passage: 'Luke 2:8–14',
  questions: [
    'Read Luke 2:8–14 aloud. If you were a shepherd that night, what would you have felt?',
    'Why do you think God announced Jesus\u2019 birth to shepherds first?',
    '\u201cJoy isn\u2019t the absence of fear; it\u2019s the presence of a Savior.\u201d Where do you need that this Christmas?',
    'What does \u201cpeace with God\u201d change about how you face the people at your Christmas table?',
    'Who is one person you could invite to Christmas at LifeChurch?',
  ],
  prayer: 'Pray by name for the people you\u2019ll invite, and for anyone in the group facing a hard Christmas.',
  leaderNote: 'Christmas is hard for people who are grieving. GriefShare starts Jan 11; mention it gently if it fits.',
};

const GROUPS = [
  { id: 'g1', name: 'Rio Wrangler Couples', type: 'Co-ed', campus: 'reno', day: 'Tue', time: '6:30 PM', where: 'Home in South Reno', stage: 'Married couples', childcare: true, leader: 'Mike and Jen Ortiz' },
  { id: 'g2', name: 'Young Adults Reno', type: 'Young adults', campus: 'reno', day: 'Thu', time: '7:00 PM', where: 'Reno campus, Room 210', stage: 'Ages 18–30', leader: 'Chris Tan' },
  { id: 'g3', name: 'Men of the Morning', type: 'Men', campus: 'reno', day: 'Sat', time: '7:00 AM', where: 'Reno campus caf\u00e9', stage: 'All men', leader: 'Rick Dawson' },
  { id: 'g4', name: 'Daytime Fellowship', type: 'Co-ed', campus: 'reno', day: 'Wed', time: '10:00 AM', where: 'Reno campus, Room 104', stage: 'Retired and daytime', leader: 'Bob and Ellen Price' },
  { id: 'g5', name: 'Sparks Parents of Littles', type: 'Co-ed', campus: 'sparks', day: 'Sun', time: '4:00 PM', where: 'Home near Wingfield Springs', stage: 'Parents of kids under 10', childcare: true, leader: 'Tony and Mel Ashford' },
  { id: 'g6', name: 'Spanish Springs Women', type: 'Women', campus: 'sparks', day: 'Mon', time: '6:30 PM', where: 'Home in Spanish Springs', stage: 'All women', leader: 'Grace Kim' },
  { id: 'g7', name: 'Sparks Trail Runners', type: 'Activity', campus: 'sparks', day: 'Sat', time: '8:00 AM', where: 'Sparks Marina', stage: 'All adults', leader: 'Devin Shaw' },
  { id: 'g8', name: 'Sparks Young Adults', type: 'Young adults', campus: 'sparks', day: 'Tue', time: '7:00 PM', where: 'Sparks campus, Fellowship Room', stage: 'Ages 18–30', leader: 'Mariah Lopez' },
  { id: 'g12', name: 'Sparks Daytime Bible Study', type: 'Co-ed', campus: 'sparks', day: 'Thu', time: '10:00 AM', where: 'Sparks campus, Fellowship Room', stage: 'Retired and daytime', leader: 'Frank and Donna Mills' },
  { id: 'g9', name: 'Online Night Owls', type: 'Co-ed', campus: 'online', day: 'Thu', time: '8:00 PM', where: 'Online (video call)', stage: 'All adults', leader: 'Sam Whitaker' },
  { id: 'g10', name: 'GriefShare', type: 'Care', campus: 'reno', day: 'Mon', time: '6:30 PM', where: 'Reno campus, Room 106', stage: 'Anyone grieving a loss · starts Jan 11', leader: 'Care team' },
  { id: 'g11', name: 'DivorceCare', type: 'Care', campus: 'sparks', day: 'Mon', time: '6:30 PM', where: 'Sparks campus, Room C', stage: 'Anyone walking through divorce · starts Jan 11', leader: 'Care team' },
];

const MINISTRIES = [
  { id: 'kids', name: 'LCKids', tag: 'Infants to 5th grade', blurb: 'Every weekend, kids have their own encounter with the living God who loves them.' },
  { id: 'youth', name: 'LCYouth', tag: '6th to 12th grade', blurb: 'Relevant, fun programming for middle and high school students.' },
  { id: 'youngadults', name: 'LCYoungAdults', tag: 'Ages 18–30', blurb: 'Gatherings, groups and events for young adults.' },
  { id: 'adults', name: 'LCAdults', tag: 'LifeGroups, Rooted, classes', blurb: 'We believe life is better together. LifeGroups are where real connection happens.' },
  { id: 'womens', name: 'Women\u2019s Bible Study', tag: 'Winter & Spring 2027 · sign up now', blurb: 'Weekly study, discussion and prayer, at each campus on its own night. Starts in January.' },
  { id: 'family', name: 'Family Resources', tag: 'For parents', blurb: 'See what your kids are learning and how to apply it at home.' },
];

// Events from lifechurchnv.com/life-events (Dec 2026). Campus null = both. Christmas service times are invented.
// Event photos are the church's own, from lifechurchnv.com (Christmas, baptism, groups, teams and visit pages), saved in media/.
const EVENTS = [
  { id: 'x1', img: 'media/ev-x1.jpg', name: 'Christmas at LifeChurch', when: 'Wed, Dec 23 · 6:30 PM', campus: 'reno', tags: ['adult', 'family', 'guest', 'senior', 'youngadult', 'youth'], action: 'Save my seat', christmas: true },
  { id: 'x2', img: 'media/ev-x2.jpg', name: 'Christmas at LifeChurch', when: 'Thu, Dec 24 · 3:00 or 4:30 PM', campus: null, tags: ['adult', 'family', 'guest', 'senior', 'youngadult', 'youth'], action: 'Save my seat', christmas: true },
  { id: 'x3', img: 'media/ev-x3.jpg', name: 'Cocoa, Cookies, and Christmas Lights', when: 'Sun, Dec 20 · after the 10:45 service', campus: null, tags: ['family', 'youngadult', 'guest'], action: 'I\u2019m in' },
  { id: 'x4', img: 'media/ev-x4.jpg', name: 'Family Prayer Room: Advent', when: 'Wed, Dec 23 · drop in 4:00\u20137:00 PM', campus: 'reno', tags: ['family', 'adult', 'senior'], action: 'Add to calendar' },
  { id: 'e6', img: 'media/ev-e6.jpg', name: 'GriefShare 2027', when: 'Mondays from Jan 11', campus: 'reno', tags: ['adult', 'senior'], action: 'Sign up' },
  { id: 'e7', img: 'media/ev-e7.jpg', name: 'DivorceCare 2027', when: 'Mondays from Jan 11', campus: 'sparks', tags: ['adult'], action: 'Sign up' },
  { id: 'e3', img: 'media/ev-e3.jpg', name: 'Women\u2019s Winter Bible Study', when: 'Wednesdays · Jan 20 – Mar 10', campus: 'sparks', tags: ['adult', 'senior'], action: 'Open study', go: '/connect/womens' },
  { id: 'e4', img: 'media/ev-e4.jpg', name: 'Women\u2019s Winter & Spring Bible Study', when: 'Tuesdays · from Jan 26', campus: 'reno', tags: ['adult', 'senior'], action: 'Open study', go: '/connect/womens' },
  { id: 'e8', img: 'media/ev-e8.jpg', name: 'Starting Point', when: 'Sun, Jan 24 · 12:15 PM', campus: null, tags: ['guest', 'adult', 'youngadult'], action: 'Sign up' },
  { id: 'e1', img: 'media/ev-e1.jpg', name: 'Baptism Information Class', when: 'Sun, Jan 31 · after each service', campus: null, tags: ['adult', 'family'], action: 'Sign up' },
  { id: 'e5', img: 'media/ev-e5.jpg', name: 'Foundations of Baptism Family Class', when: 'Sun, Jan 31 · 12:15 PM', campus: null, tags: ['family'], action: 'Sign up' },
  { id: 'e2', img: 'media/ev-e2.jpg', name: 'Baptisms Sunday', when: 'Sun, Feb 7 · both services', campus: null, tags: ['adult', 'family', 'youth'], action: 'Sign up' },
];

// Photos are the church's own, from lifechurchnv.com (Christmas page, Give page and home page), saved in media/.
const ANNOUNCEMENTS = [
  { id: 'a1', img: 'media/ann-christmas.jpg', imgPos: '50% 30%', title: 'Christmas at LifeChurch', body: 'Christmas music, a truth-filled message, and candlelight. Invite someone to sit with you.', action: 'Invite a friend', go: '/invite', art: 'christmas', christmasTimes: true },
  { id: 'a2', img: 'media/ann-lights.jpg', imgPos: '50% 40%', title: 'Cocoa, Cookies & Christmas Lights', body: 'Today after the 10:45 service. Bring the kids, bring a friend.', action: 'I\u2019m in', art: 'lights' },
  { id: 'a3', img: 'media/ann-offering.jpg', imgPos: '50% 30%', title: 'Christmas Offering', body: '100% of this year\u2019s Christmas Offering goes to local partners in Reno and Sparks.', action: 'Give', go: '/give', art: 'give' },
  { id: 'a4', img: 'media/ann-women.jpg', imgPos: '62% 40%', title: 'Women\u2019s Bible Study', body: 'Ruth: Faithful in the Ordinary starts in January. Sign up today.', action: 'Open study', go: '/connect/womens', art: 'study', campusText: true },
  { id: 'a5', img: 'media/ann-care.jpg', imgPos: '50% 35%', title: 'Holidays can be hard', body: 'GriefShare (Reno) and DivorceCare (Sparks) start Monday, Jan 11.', action: 'Learn more', art: 'start' },
];

// Real recent messages from youtube.com/@LifeChurchNV (titles, speakers, video IDs). The two current-series
// messages are in SERIES.parts.
const PAST_MESSAGES = [
  { id: '9X53PQrZT70', series: 'The Grip', title: 'What Keeps Us from Living Generously?', speaker: 'Pastor Dave Pretlove', len: '46:09' },
  { id: 'Hf307bM0mQc', series: 'The Grip', title: 'Loosening Our Grip', speaker: 'Pastor Dave Pretlove', len: '39:41' },
  { id: 'g20w4MVvD-g', series: 'This Is Us', title: 'From The First Day Until Now\u2026', speaker: 'Pastor Dave Pretlove', len: '50:46' },
  { id: 'WJAJnMwf7I0', series: 'This Is Us', title: 'The Family', speaker: 'Pastor Tom Chism', len: '42:45' },
  { id: 'MR1JlXcBTlY', series: 'This Is Us', title: 'The Body', speaker: 'Pastor Dave Pretlove', len: '37:34' },
  { id: '7VjrY-42krA', series: 'This Is Us', title: 'The Bride', speaker: 'Pastor Dave Pretlove', len: '44:02' },
  { id: 'feYQ3E2y8HA', series: 'The Harvest', title: 'The Harvest', speaker: 'Pastor Dave Pretlove', len: '48:33' },
  { id: 'H9yM5xUvMwo', series: 'Rewritten', title: 'From Control To Trust', speaker: 'Pastor Jericho Toilolo', len: '45:04' },
  { id: 'AnSyBhAz958', series: 'Rewritten', title: 'Where Is God When Life Hurts?', speaker: 'Pastor Dave Pretlove', len: '42:54' },
  { id: 'xcbcfGq7gJw', series: 'Rewritten', title: 'Healing In Community', speaker: 'Pastor Jericho Toilolo', len: '39:12' },
  { id: 'Jhx8iF2Ledk', series: 'Presence', title: 'Better Together', speaker: 'Pastor Dave Pretlove', len: '41:50' },
  { id: 'pXy-uNTLMGY', series: 'Presence', title: 'Draw Near', speaker: 'Pastor Tom Chism', len: '43:32' },
];

const PRAYER_WALL = [
  { id: 'w1', name: 'Kelly M.', text: 'First Christmas without my mom. Praying for peace for our family this week.', praying: 22, time: '2h' },
  { id: 'w2', name: 'Anonymous', text: 'My brother is coming to the Christmas Eve service with us. He hasn\u2019t been to church in 15 years.', praying: 31, time: '5h' },
  { id: 'w3', name: 'Tyler R.', text: 'Praise report: our adoption was finalized Friday! Home for Christmas. Thank you, church family.', praying: 47, time: '1d', praise: true },
  { id: 'w4', name: 'Anonymous', text: 'For my marriage. We\u2019re going through a hard season and asking God for a fresh start.', praying: 6, time: '1d' },
];

const PRAYER_QUEUE = [
  { id: 'q1', from: 'Member, Reno', campus: 'reno', text: 'Please pray for my daughter, who is struggling with anxiety and dreading the holidays.', type: 'Private to care team', age: '35 min' },
  { id: 'q2', from: 'Live stream chat', campus: 'reno', text: 'First time watching. I don\u2019t know how to pray but I need help with my addiction. Christmas is the hardest time.', type: 'Wants a call back', urgent: true, age: '1h' },
  { id: 'q3', from: 'Member, Sparks', campus: 'sparks', text: 'My husband\u2019s surgery is Wednesday morning, the day before Christmas Eve.', type: 'OK to share on wall', age: '2h' },
  { id: 'q4', from: 'Guest, Sparks', campus: 'sparks', text: 'Pray for our move. We\u2019re new to Sparks and looking for a church home. Coming Christmas Eve.', type: 'Wants a follow-up', age: '3h' },
];

const IMPACT = {
  asOf: 'Budget as of Dec 1, 2026 (sample numbers)',
  total: 2840000,
  areas: [
    { id: 'min', name: 'Ministries', pct: 32, note: 'LCKids, LCYouth, LifeGroups, worship and care at both campuses' },
    { id: 'mis', name: 'Missions & outreach', pct: 12, note: 'Local partners in Reno and Sparks and global missions' },
    { id: 'stf', name: 'Staff', pct: 34, note: 'Pastors and ministry staff at Reno and Sparks' },
    { id: 'fac', name: 'Facilities', pct: 14, note: 'Two campuses: utilities, upkeep, safety and security' },
    { id: 'ops', name: 'Operations', pct: 8, note: 'Tech, live stream, the app and admin' },
  ],
  stories: [
    { title: '186 families got Christmas groceries', body: 'Last week, LifeChurch volunteers delivered groceries with local partners in Reno and Sparks.' },
    { title: '38 people baptized in 2026', body: 'Every one of them has a story. Next Baptisms Sunday is Feb 7.' },
  ],
};

const SURGE = {
  theme: 'Surge 2027: Lighthouse Island', verse: 'Isaiah 41:10',
  days: [
    { day: 1, story: 'God Made the Sea', bigIdea: 'God made me and knows me.', verse: 'Psalm 139:14', highlight: 'Tide-pool crafts and the first Lighthouse Island song', question: 'What\u2019s something God made that amazes you?', word: 'STARFISH' },
    { day: 2, story: 'Jesus Calms the Storm', bigIdea: 'Jesus is bigger than my storm.', verse: 'Mark 4:39', highlight: 'The giant storm-in-a-bottle and a water balloon toss', question: 'What\u2019s one worry you can give to Jesus tonight?', word: 'ANCHOR' },
    { day: 3, story: 'Jonah Runs Away', bigIdea: 'God never stops coming after me.', verse: 'Jonah 2:2', highlight: '', question: '', word: '' },
    { day: 4, story: 'Peter Walks on Water', bigIdea: 'I can keep my eyes on Jesus.', verse: 'Matthew 14:29', highlight: '', question: '', word: '' },
    { day: 5, story: 'Breakfast on the Beach', bigIdea: 'Jesus always welcomes me back.', verse: 'John 21:12', highlight: '', question: '', word: '' },
  ],
  songs: ['Lighthouse (Theme Song)', 'Bigger Than the Storm', 'Anchor Down', 'Walk on Water'],
};

// Christmas week checklist. doneBy: the demo moments by which a task is already done.
const STAFF_TASKS = [
  { id: 't1', day: 'Mon', task: 'Publish kids take-home: recap, verse, weekday questions', owner: 'Kids', doneBy: ['monday', 'midweek', 'christmaseve'] },
  { id: 't2', day: 'Mon', task: 'Load Christmas at LifeChurch times and the Christmas Eve live stream', owner: 'Content', doneBy: ['monday', 'midweek', 'christmaseve'] },
  { id: 'tw', day: 'wbs', task: 'Load Women\u2019s Bible Study sign-up and week 1: passage, reading, questions', owner: 'Women', doneBy: ['midweek', 'christmaseve'] },
  { id: 't3', day: 'Tue', task: 'Confirm candlelight volunteers and family activity packs', owner: 'Ministry leads', doneBy: ['midweek', 'christmaseve'] },
  { id: 't4', day: 'Wed', task: 'Approve AI-drafted Christmas Eve notes', owner: 'Content', doneBy: [], approval: true },
  { id: 't5', day: 'Wed', task: 'Load Christmas Eve announcements and Hub info', owner: 'Content', doneBy: ['christmaseve'] },
  { id: 't6', day: 'Wed', task: 'Confirm Christmas Eve nursery and preschool rooms', owner: 'Kids', doneBy: ['christmaseve'] },
];

const SOCIAL = [
  { day: 'Mon', channel: 'Instagram', post: 'Quote card: \u201cJoy isn\u2019t the absence of fear. It\u2019s the presence of a Savior.\u201d', status: 'Scheduled' },
  { day: 'Tue', channel: 'Facebook', post: 'Christmas at LifeChurch: Reno Wed 6:30 PM, both campuses Thu 3:00 & 4:30 PM', status: 'Scheduled' },
  { day: 'Wed', channel: 'Instagram', post: 'Reel: Cocoa, Cookies, and Christmas Lights (photo consent on file)', status: 'Needs review' },
  { day: 'Thu', channel: 'Facebook', post: 'Christmas Eve live stream link, 3:00 & 4:30 PM', status: 'Draft' },
  { day: 'Fri', channel: 'Instagram', post: 'Merry Christmas from LifeChurch Reno & Sparks', status: 'Draft' },
];

// Staff, from lifechurchnv.com/about-us/our-team (names, titles, teams and both photos are the church's own).
// The site has no written bios, so each "about" line only describes the person's role; staff should replace
// these with a few sentences in their own words. "ask" topics follow from the role. team: lead, reno, sparks, global.
const STAFF = [
  { id: 'dave-pretlove', name: 'Dave Pretlove', title: 'Lead Pastor', teams: ['lead'], campus: null, about: 'Dave is LifeChurch\u2019s Lead Pastor, serving both the Reno and Sparks campuses. You\u2019ll hear him teach on most Sundays.', ask: ['Following Jesus', 'Baptism', 'Starting Point'], speaker: 'Dave Pretlove' },
  { id: 'jericho-toilolo', name: 'Jericho Toilolo', title: 'Sparks Location Pastor', teams: ['lead', 'sparks'], campus: 'sparks', about: 'Jericho leads the Sparks campus and its staff, and teaches on Sundays at both campuses.', ask: ['LifeChurch Sparks', 'Getting connected in Sparks'], speaker: 'Jericho Toilolo' },
  { id: 'rob-hans', name: 'Rob Hans', title: 'Spiritual Formation & Connection Pastor', teams: ['lead'], campus: null, about: 'Rob oversees how people take their next steps at LifeChurch: Starting Point, Rooted, LifeGroups and classes.', ask: ['LifeGroups', 'Rooted', 'Starting Point'], go: '/connect/ministry/adults' },
  { id: 'scott-rhoda', name: 'Scott Rhoda', title: 'Executive Pastor of Operations', teams: ['lead'], campus: null, about: 'Scott leads operations for both campuses: buildings, finance, safety and the teams that keep Sundays running.', ask: ['Facilities', 'Safety team'] },
  { id: 'taylor-negrete', name: 'Taylor Negrete', title: 'Associate Pastor', teams: ['lead'], campus: null, about: 'Taylor serves on the lead team as an Associate Pastor.', ask: ['Prayer', 'Next steps'] },
  { id: 'brett-long', name: 'Brett Long', title: 'Youth Pastor', teams: ['lead', 'reno'], campus: 'reno', about: 'Brett leads LCYouth for middle and high school students.', ask: ['LCYouth', 'Youth nights', 'Camps'], go: '/connect/ministry/youth' },
  { id: 'lauren-meyer', name: 'Lauren Meyer', title: 'Elementary Ministries Director/Pastor', teams: ['lead', 'reno'], campus: 'reno', about: 'Lauren leads LCKids for elementary-age kids and the family ministry that helps parents carry Sunday home.', ask: ['LCKids', 'Surge', 'Family resources'], go: '/connect/ministry/kids' },
  { id: 'cindy-hans', name: 'Cindy Hans', title: 'Executive Assistant', teams: ['lead'], campus: null, about: 'Cindy supports the lead team and is often the first person to answer when you contact the church office.', ask: ['Scheduling a meeting', 'Church office'] },
  { id: 'michelle-fraunfelder', name: 'Michelle Fraunfelder', title: 'Reno Spiritual Formation & Connection', teams: ['reno'], campus: 'reno', about: 'Michelle helps people at Reno find a LifeGroup, a class or a team to serve on.', ask: ['LifeGroups at Reno', 'Women\u2019s Bible Study', 'Serving'], go: '/connect/groups' },
  { id: 'lydia-long', name: 'Lydia Long', title: 'Youth Pastor', teams: ['reno'], campus: 'reno', about: 'Lydia serves on the LCYouth team at Reno.', ask: ['LCYouth', 'Girls\u2019 small groups'], go: '/connect/ministry/youth' },
  { id: 'matt-sigrist', name: 'Matt Sigrist', title: 'Youth Ministry', teams: ['reno'], campus: 'reno', about: 'Matt serves on the LCYouth team at Reno.', ask: ['LCYouth', 'Youth nights'], go: '/connect/ministry/youth' },
  { id: 'kristie-sump', name: 'Kristie Sump', title: 'Preschool Ministries', teams: ['reno'], campus: 'reno', about: 'Kristie leads the nursery and preschool rooms at Reno.', ask: ['Preschool check-in', 'Serving in LCKids'], go: '/connect/ministry/kids' },
  { id: 'emma-menesini', name: 'Emma Menesini', title: 'Spiritual Formation & Connection', teams: ['sparks'], campus: 'sparks', about: 'Emma helps people at Sparks find a LifeGroup, a class or a team to serve on.', ask: ['LifeGroups at Sparks', 'Women\u2019s Bible Study', 'Serving'], go: '/connect/groups' },
  { id: 'corinne-killgore', name: 'Corinne Killgore', title: 'Elementary Ministry', teams: ['sparks'], campus: 'sparks', about: 'Corinne leads LCKids for elementary-age kids at Sparks.', ask: ['LCKids at Sparks', 'Surge'], go: '/connect/ministry/kids' },
  { id: 'jessica-simko', name: 'Jessica Simko', title: 'Preschool Ministry', teams: ['sparks'], campus: 'sparks', about: 'Jessica leads the nursery and preschool rooms at Sparks.', ask: ['Preschool check-in', 'Serving in LCKids'], go: '/connect/ministry/kids' },
  { id: 'tom-chism', name: 'Tom Chism', title: 'Senior Associate Pastor, Care & Prayer', teams: ['global'], campus: null, about: 'Tom leads care and prayer for both campuses: hospital visits, GriefShare, DivorceCare and the prayer team.', ask: ['Prayer', 'GriefShare', 'Pastoral care'], speaker: 'Tom Chism', go: '/prayer' },
  { id: 'nate-teel', name: 'Nate Teel', title: 'Worship Leader', teams: ['global'], campus: null, about: 'Nate leads worship on Sundays and plans the songs we sing, including the ones you request in the app.', ask: ['Song requests', 'Joining the worship team'], go: '/worship' },
  { id: 'ashton-whitley', name: 'Ashton Whitley', title: 'NextGen Worship Director', teams: ['global'], campus: null, about: 'Ashton leads worship for kids and students, from LCKids to LCYouth.', ask: ['Student worship team', 'Surge worship'], go: '/worship' },
  { id: 'kate-konarski', name: 'Kate Konarski', title: 'Communications Director', teams: ['global'], campus: null, about: 'Kate leads communications: the website, social media, the weekly email and this app.', ask: ['The app', 'Sharing your story'] },
  { id: 'lisa-hedaria', name: 'Lisa Hedaria', title: 'Finance Manager', teams: ['global'], campus: null, about: 'Lisa manages LifeChurch\u2019s finances, including giving records and year-end statements.', ask: ['Giving statements', 'Recurring gifts'], go: '/give' },
  { id: 'pam-hock', name: 'Pam Hock', title: 'Finance', teams: ['global'], campus: null, about: 'Pam serves on the finance team.', ask: ['Giving questions'] },
  { id: 'erika-forgette', name: 'Erika Forgette', title: 'Finance', teams: ['global'], campus: null, about: 'Erika serves on the finance team.', ask: ['Giving questions'] },
];
const staffById = id => STAFF.find(p => p.id === id);
const staffByName = name => STAFF.find(p => p.name === name);

// Devotionals: the church's own short reflections, posted on Instagram (@lifechurchnv) between Feb and Dec 2026.
// Text is the post's caption, lightly trimmed of service times; ig is the post id (instagram.com/p/<id>), clip = it's a
// sermon clip video. The app shows one a day and reads it aloud in the car. ask/pray come from the post itself. ref is the
// Bible passage: quoted in the post for Matthew 9:37, Exodus 33:15, Revelation 3:20 and Deuteronomy 6; for the rest it is a
// suggested reading added for the prototype, which the church would choose.
const DEVOTIONALS = [
  { id: 'DhBdEOfTR66', date: 'Dec 16', clip: true, title: 'Look closer', text: 'Wondering if Jesus understands what you\u2019re going through? Look closer.', ref: 'Hebrews 4:15' },
  { id: 'DgtsXJQwctk', date: 'Dec 8', clip: true, title: 'The greatest gift', text: 'The greatest gift this Christmas isn\u2019t under the tree. The Son of God became the Son of Man so that we could become children of God.', ref: 'John 1:12' },
  { id: 'DUverKEj04D', date: 'Feb 14', title: 'He came near', text: 'You are endlessly loved by a Savior who didn\u2019t stay distant, but came near.', ref: 'John 1:14' },
  { id: 'DfBSJosDO5l', date: 'Oct 27', clip: true, title: 'He delights in you', text: 'Have you ever wondered how God really feels about you? He doesn\u2019t simply tolerate you. He delights in you! You are fully known, completely loved, and precious to Him. Be encouraged today: God\u2019s love for you is deeper than you can imagine.', ref: 'Zephaniah 3:17' },
  { id: 'DevWBlklR87', date: 'Oct 20', clip: true, title: 'The way Jesus sees', text: 'Brokenness is real, and Jesus never dismissed it. But where others see overwhelming problems, he sees an opportunity for what God might do. \u201cThe harvest is plentiful, but the laborers are few.\u201d', ref: 'Matthew 9:37', ask: 'What if we looked at our world the way Jesus does?' },
  { id: 'DeftHE2gFoL', date: 'Oct 14', clip: true, title: 'Rest', text: 'What if rest isn\u2019t about having fewer problems, but about letting go of the need to control everything? Come to Jesus, take on his yoke, and let him be Lord of your life.', ref: 'Matthew 11:28\u201330' },
  { id: 'DeLSip-k91-', date: 'Oct 6', clip: true, title: 'A faith worth standing on', text: 'We\u2019re standing on the shoulders of people who prayed, believed, served, and stayed faithful before us. Now it\u2019s our turn to build a faith worth standing on.', ref: 'Hebrews 12:1', ask: 'Who helped build the foundation of faith in your life?' },
  { id: 'Dd6cnLYATjK', date: 'Sep 30', clip: true, title: 'Every tear', text: 'Your tears never go unnoticed by God. Even in our hardest seasons, He sees our pain, walks alongside us, and holds every tear.', ref: 'Psalm 56:8' },
  { id: 'DdDGI5KvLWU', date: 'Sep 8', clip: true, title: 'Don\u2019t forget', text: 'Don\u2019t forget what He\u2019s done. The freedom. The joy. The grace. The mercy. The forgiveness. Don\u2019t forget.', ref: 'Psalm 103:2' },
  { id: 'Dc83H_9v-hy', date: 'Sep 6', title: 'Come expectant', text: 'No matter how you\u2019re coming into this week, know this: the Lord wants to meet you right where you are and speak to you personally. Come expectant. He has something for you.' },
  { id: 'DchpzFRPwmN', date: 'Aug 26', clip: true, title: 'The impossible thing', text: 'What if the impossible thing on your heart is exactly where God wants to meet you?', ref: 'Luke 1:37' },
  { id: 'DbT-2JzvkYi', date: 'Jul 27', series: 'Presence', title: 'If your presence does not go', text: 'What if the greatest thing we could pursue isn\u2019t success, comfort, or more, but the presence of God? Before Israel moved forward, Moses prayed, \u201cIf Your Presence does not go with us, do not send us up from here.\u201d', ref: 'Exodus 33:15' },
  { id: 'Db6_cHEvaT3', date: 'Aug 11', clip: true, series: 'Presence', title: 'Looking back', text: 'God is looking at you. Are you looking back? His presence changes us from the inside out and makes room for more of Him.' },
  { id: 'DWP7IiIFfsn', date: 'Mar 23', title: 'What are you still carrying?', text: 'What is one burden you\u2019re still carrying that Jesus has already carried for you? What thought pattern or behavior are you holding onto instead of surrendering?', pray: 'Jesus, I\u2019ve been holding onto this. I\u2019m ready to trust You with it.' },
  { id: 'DVNDj2akvwg', date: 'Feb 25', clip: true, title: 'Open the door', text: 'When you truly encounter Jesus, your identity changes, and everything else follows. \u201cBehold, I stand at the door and knock.\u201d Open the door.', ref: 'Revelation 3:20' },
  { id: 'DYVIb1nFcJC', date: 'May 14', parents: true, title: 'Faith at home', text: 'Deuteronomy 6 describes faith being formed in everyday life.', ref: 'Deuteronomy 6:6\u20137', ask: 'What rhythms or conversations are currently shaping the spiritual direction of your home?' },
  { id: 'DYTOd2rS0k7', date: 'May 13', clip: true, parents: true, title: 'Shepherding hearts', text: 'Sometimes parenting feels like, \u201cCan you just listen so I don\u2019t look like a bad parent?\u201d But it\u2019s about so much more than behavior. It\u2019s about shepherding our kids\u2019 hearts toward Jesus.' },
];
// Which devotional is "today's" for each demo moment.
const DEVO_TODAY = { sunday: 'DUverKEj04D', monday: 'DhBdEOfTR66', midweek: 'Dd6cnLYATjK', christmaseve: 'DgtsXJQwctk', surge: 'Db6_cHEvaT3' };
// Thanksgiving 18 (Nov 10\u201327, 2025): 18 days of short staff videos on Instagram, each ending "What are you lifting up in prayer today?"
const THANKSGIVING18 = [
  [3, 'Taylor Negrete', 'DQ9lsKBEUeD'], [4, 'Emma Menesini', 'DRAKiPLEWP8'], [5, 'Rob Hans', 'DRCvrQhDYxm'], [6, 'Katie Shiba', 'DRFUS3cDdR4'],
  [8, 'Ashton Whitley', 'DRKeePcDZlU'], [9, 'Zack Peterlin', 'DRNClk2jVRU'], [10, 'Brett Long', 'DRPnM6zkev5'], [11, 'Kathryn Berry', 'DRSMRqGDeOm'],
  [12, 'Jericho Toilolo', 'DRUxNKeESyy'], [13, 'Michelle Fraunfelder', 'DRXWdYckbXe'], [14, 'Matt Sigrist', 'DRZ6zwuEU3T'], [15, 'Elaina Marchegger', 'DRcebh4DREI'],
  [16, 'Tom Chism', 'DRfCvf6jYd3'], [17, 'Megan Ulrich', 'DRhn7qajWhb'], [18, 'Lauren Meyer', 'DRkM-SuiVty'],
].map(([day, name, ig]) => ({ day, name, ig }));
const IG = id => `https://www.instagram.com/lifechurchnv/p/${id}/`;

// Song requests and the Christmas Eve carol vote. Song titles and artists are real and public; vote counts,
// requests, notes and set lists are invented. Sets only use songs in the church's CCLI-licensed catalog.
const SONGS = [
  { id: 'ocome', title: 'O Come, All Ye Faithful', by: 'Traditional carol', kind: 'carol' },
  { id: 'oholy', title: 'O Holy Night', by: 'Adolphe Adam', kind: 'carol' },
  { id: 'joy', title: 'Joy to the World', by: 'Isaac Watts', kind: 'carol' },
  { id: 'hark', title: 'Hark! The Herald Angels Sing', by: 'Charles Wesley', kind: 'carol' },
  { id: 'angels', title: 'Angels We Have Heard on High', by: 'Traditional carol', kind: 'carol' },
  { id: 'gotell', title: 'Go Tell It on the Mountain', by: 'Traditional spiritual', kind: 'carol' },
  { id: 'emmanuel', title: 'O Come, O Come, Emmanuel', by: 'Traditional carol', kind: 'carol' },
  { id: 'silent', title: 'Silent Night', by: 'Franz Gruber', kind: 'carol' },
  { id: 'lightworld', title: 'Light of the World', by: 'Lauren Daigle', kind: 'christmas' },
  { id: 'kingofkings', title: 'King of Kings', by: 'Hillsong Worship', kind: 'worship' },
  { id: 'goodness', title: 'Goodness of God', by: 'Bethel Music', kind: 'worship' },
  { id: 'graves', title: 'Graves into Gardens', by: 'Elevation Worship', kind: 'worship' },
  { id: 'buildmylife', title: 'Build My Life', by: 'Pat Barrett', kind: 'worship' },
  { id: 'waymaker', title: 'Way Maker', by: 'Sinach', kind: 'worship' },
  { id: 'beautiful', title: 'What a Beautiful Name', by: 'Hillsong Worship', kind: 'worship' },
  { id: 'firm', title: 'Firm Foundation (He Won\u2019t)', by: 'Cody Carnes', kind: 'worship' },
  { id: 'gratitude', title: 'Gratitude', by: 'Brandon Lake', kind: 'worship' },
  { id: 'holyforever', title: 'Holy Forever', by: 'Chris Tomlin', kind: 'worship' },
  { id: 'livinghope', title: 'Living Hope', by: 'Phil Wickham', kind: 'worship' },
  { id: 'house', title: 'House of the Lord', by: 'Phil Wickham', kind: 'worship' },
  { id: 'reasons', title: '10,000 Reasons (Bless the Lord)', by: 'Matt Redman', kind: 'worship' },
  { id: 'itiswell', title: 'It Is Well', by: 'Kristene DiMarco', kind: 'worship' },
  { id: 'promises', title: 'Promises', by: 'Maverick City Music', kind: 'worship' },
  { id: 'samegod', title: 'Same God', by: 'Elevation Worship', kind: 'worship' },
  { id: 'whoyousay', title: 'Who You Say I Am', by: 'Hillsong Worship', kind: 'worship' },
  { id: 'chains', title: 'Amazing Grace (My Chains Are Gone)', by: 'Chris Tomlin', kind: 'worship' },
];
const SONG_VOTE = {
  title: 'Pick the carols for Christmas Eve', picks: 3,
  closes: 'Tue, Dec 22 at 12:00 PM', closesAt: [2026, 11, 22, 12, 0], endsAt: [2026, 11, 25, 0, 0],
  shortlist: ['ocome', 'oholy', 'joy', 'hark', 'angels', 'gotell', 'emmanuel'],
  base: { ocome: 412, oholy: 388, joy: 351, hark: 296, angels: 240, gotell: 188, emmanuel: 152 },
  voters: 694,
  // Every Christmas Eve service ends the same way: these two always close the set, after the three the church picks.
  closers: ['lightworld', 'silent'],
};
// This Sunday's set (4th Sunday of Advent, "The Carol"). Request counts are how many people asked for each song.
const SET_TODAY = [
  { song: 'emmanuel', note: 'Opener' }, { song: 'kingofkings', requests: 34 }, { song: 'joy' },
  { song: 'goodness', requests: 41, note: 'Requested by 41 people' }, { song: 'holyforever', note: 'Response after the message' },
];
// Requests from other members. Public ones show in the app with their note; private ones only reach the worship team.
const SONG_REQUESTS = [
  { id: 'r1', song: 'goodness', name: 'Kelly M.', campus: 'reno', note: 'Mom sang this in the hospital. First Christmas without her.', metoo: 41, time: '2h', planned: 'Today' },
  { id: 'r2', song: 'graves', name: 'Marcus T.', campus: 'sparks', note: 'Nine months sober this week. This song got me through.', metoo: 63, time: '5h' },
  { id: 'r3', song: 'oholy', name: 'Anonymous', campus: 'reno', note: 'Please do the big ending on Christmas Eve!', metoo: 27, time: '1d' },
  { id: 'r4', song: 'house', name: 'The Rivera family', campus: 'sparks', note: 'Our kids dance to this in the car every Sunday.', metoo: 19, time: '1d' },
  { id: 'r5', song: 'itiswell', name: 'Member, Reno', campus: 'reno', note: 'For my husband\u2019s memorial week in January, if you can.', private: true, time: '3h' },
  { id: 'r6', song: 'firm', name: 'Member, Sparks', campus: 'sparks', note: 'Our small group has been praying through this one.', private: true, time: '2d' },
];
const SONG_SUNDAYS = ['Sun, Dec 27', 'Sun, Jan 3', 'Sun, Jan 10'];

const FEATURES = [
  { id: 'checkin', name: 'Kids check-in', note: 'Check-in card, pickup pass', perCampus: true },
  { id: 'surge', name: 'Surge hub', note: 'Hub, nightly recaps, guest web page', perCampus: true },
  { id: 'hub', name: 'At the Hub card', note: 'Sunday Hub info on campus', perCampus: true },
  { id: 'prayerwall', name: 'Prayer wall', note: 'Public prayer requests', perCampus: false },
  { id: 'giving', name: 'Giving', note: 'Give tab and giving cards', perCampus: false },
  { id: 'streaks', name: 'Streaks and badges', note: 'Habit tracking on Home and More', perCampus: false },
  { id: 'wbs', name: 'Women\u2019s Bible Study', note: 'Study pages and reminders', perCampus: true },
  { id: 'songs', name: 'Song requests', note: 'Carol vote, song requests, set lists', perCampus: true },
];
