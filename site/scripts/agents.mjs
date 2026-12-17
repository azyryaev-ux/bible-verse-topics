// Agent-readiness step (17 Dec 2026). Loaded by sameas.mjs before its own work, so every page written here
// also gets the shared footer, dates and schema fixes. It writes:
//   /about            the source-of-truth page for Holy Algorithm (key facts in an HTML table)
//   /facts.json       the same facts as data
//   six comparison pages (two rewritten, four new) with a quick answer, key takeaways, an HTML table,
//                     a methodology section, dated facts, an FAQ and Article + Person + FAQPage schema
//   llms.txt          a fuller, factual head section; llms-full.txt gets the text of the pages above
// FACTS below is the single source of truth: change a fact here and every page that uses it changes.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'dist');
const SITE = 'https://holyalgorithm.app';
const must = (ok, msg) => { if (!ok) throw new Error('agents: ' + msg); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

// ---------------------------------------------------------------- source of truth
const D17 = '17 December 2026';
const D12 = '12 December 2026';
const FACTS = {
  checked: '2026-12-17',
  holyAlgorithm: {
    name: 'Holy Algorithm',
    oneLine: 'Holy Algorithm is a Bible app for iPhone that shows Scripture one verse at a time in a swipeable feed.',
    category: 'Bible app (verse feed) for iPhone',
    appStore: 'https://apps.apple.com/app/holy-algorithm/id6845108360',
    website: SITE + '/',
    email: 'hello@holyalgorithm.app',
    launched: 'December 2026',
    founder: 'Xander',
    base: 'Lisbon, Portugal',
    platforms: 'iPhone',
    publicVersion: '1.0',
    translations: 'Berean Standard Bible (BSB), King James Version (KJV) and World English Bible (WEB)',
    account: 'No account',
    ads: 'No ads',
    privacy: 'App Store privacy label: Data Not Collected',
    pricing: 'Listed on the App Store. A Premium subscription is planned with version 1.2.',
    planned: 'Version 1.2 (in testing): reading plans, 60 topics, verse study notes and a reading-progress tree',
    mcp: 'https://holyalgorithm-chatgpt.vercel.app/mcp',
  },
  apps: {
    ha: { name: 'Holy Algorithm', kind: 'Verse feed', platforms: 'iPhone', cost: 'No ads. Premium subscription planned with version 1.2', account: 'No account. Privacy label: Data Not Collected', study: 'Notes and bookmarks in the app; 98 plain-English verse meanings on holyalgorithm.app', best: 'The simplest swap for a social feed', asof: D17 },
    hs: { name: 'HolyScroller', kind: 'Verse feed', platforms: 'iPhone, iPad', cost: 'Free; its listing says no in-app purchases', account: 'Its listing says no ads and no tracking', study: 'Commentaries and cross-references; more than 10 languages', best: 'A fully free feed with study notes', asof: D17 },
    stb: { name: 'Scroll The Bible', kind: 'Verse feed', platforms: 'iPhone', cost: 'Free download with a Premium subscription (monthly or yearly; price varies by country)', account: 'See its App Store listing', study: 'A study on each Discover verse, reading plans, widgets, red-letter text', best: 'A feed with the most features around it', asof: D17 },
    sown: { name: 'Sown', kind: 'Verse feed', platforms: 'Android', cost: 'Free; Premium adds topic feeds', account: 'Its listing says no sign-up and no ads', study: 'A short plain-words card on each verse', best: 'Android phones', asof: D12 },
    vi: { name: 'Verse Instead', kind: 'Verse feed', platforms: 'iPhone', cost: 'Free download with a Premium subscription', account: 'Its listing says no ads and no account', study: 'A study for any verse, words of Jesus in red, a daily devotional', best: 'Red letters and a daily devotional', asof: D17 },
    bf: { name: 'Bible Focus', kind: 'App blocker', platforms: 'iPhone', cost: 'See its App Store listing', account: 'See its App Store listing', study: 'Read and reflect on a verse to unlock chosen apps', best: 'People who need a barrier, not an alternative', asof: D12 },
    bm: { name: 'Bible Mode', kind: 'App blocker', platforms: 'iPhone, iPad', cost: 'In-app purchases', account: 'See its App Store listing', study: 'Unlock by scanning an open Bible or reflecting on a verse; devotionals and a Bible chat', best: 'Tying phone use to a physical Bible', asof: D12 },
    yv: { name: 'YouVersion (Bible App)', kind: 'Full Bible library', platforms: 'iPhone, iPad, Android, web', cost: 'Free; its site says no ads and no purchases', account: 'Free account for syncing and friends', study: 'More than 3,500 versions in more than 2,300 languages, audio Bibles, thousands of reading plans', best: 'Study, audio and whole chapters', asof: D17 },
  },
};
const HA = FACTS.holyAlgorithm;
const A = FACTS.apps;

// ---------------------------------------------------------------- shared pieces
const AUTHOR = { '@type': 'Person', '@id': SITE + '/about#xander', name: 'Xander', jobTitle: 'Founder', worksFor: { '@id': SITE + '/#org' }, url: SITE + '/about' };
const ORG = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Holy Algorithm', url: SITE + '/', logo: SITE + '/assets/logo.png', email: HA.email, founder: { '@id': SITE + '/about#xander' } };
const WEBSITE = { '@type': 'WebSite', '@id': SITE + '/#site', url: SITE + '/', name: 'Holy Algorithm' };
const METHOD = [
  ['Reading format', 'Whether the app is a verse-by-verse feed, a chapter-by-chapter Bible, or a blocker that locks other apps.'],
  ['Cost as the maker states it', 'What the App Store or Google Play listing and the maker\'s own website say about price, subscriptions and in-app purchases.'],
  ['Account, ads and privacy', 'Whether an account is needed, whether there are ads, and what the store privacy label says.'],
  ['Platforms and translations', 'Which devices the app runs on and which Bible versions and languages it offers.'],
  ['Help understanding the verse', 'Whether the app explains verses (notes, studies, commentaries, devotionals) or only shows the text.'],
];
const methodHtml = (extra) => `<h2>How these apps were compared</h2>
<p>Each app was compared on the same five points. Facts about apps other than Holy Algorithm come from each app's own App Store or Google Play listing and website, checked on the date shown in the table. ${extra || ''} Holy Algorithm is our own app. No app paid to be included and there are no affiliate links on this page.</p>
<ol>${METHOD.map(([h, d]) => `<li><strong>${esc(h)}.</strong> ${esc(d)}</li>`).join('')}</ol>
<p class="muted">Spotted something out of date? Email <a href="mailto:${HA.email}">${HA.email}</a> and it will be corrected.</p>`;
const table = (keys) => `<div class="tbl"><table>
<caption>Bible apps compared. Facts as stated by each maker, checked on the date in the last column.</caption>
<thead><tr><th scope="col">App</th><th scope="col">Type</th><th scope="col">Devices</th><th scope="col">Cost</th><th scope="col">Account and ads</th><th scope="col">Help understanding verses</th><th scope="col">Best for</th><th scope="col">Checked</th></tr></thead>
<tbody>${keys.map((k) => { const a = A[k]; return `<tr><th scope="row">${esc(a.name)}</th><td>${esc(a.kind)}</td><td>${esc(a.platforms)}</td><td>${esc(a.cost)}</td><td>${esc(a.account)}</td><td>${esc(a.study)}</td><td>${esc(a.best)}</td><td>${esc(a.asof)}</td></tr>`; }).join('')}</tbody></table></div>`;
const rowsTable = (caption, heads, rows) => `<div class="tbl"><table><caption>${esc(caption)}</caption><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">${esc(r[0])}</th>${r.slice(1).map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const CSS = '.tbl{overflow-x:auto;margin:1.2rem 0;border:1px solid var(--line);border-radius:12px}.tbl table{border-collapse:collapse;width:100%;min-width:640px;font:400 .92rem/1.45 var(--sans)}.tbl caption{caption-side:bottom;padding:.6rem .8rem;text-align:left;color:var(--muted);font-size:.82rem}.tbl th,.tbl td{padding:.6rem .8rem;text-align:left;vertical-align:top;border-bottom:1px solid var(--line)}.tbl thead th{font-weight:600;white-space:nowrap}.tbl tbody th{font-weight:600}.tbl tbody tr:last-child th,.tbl tbody tr:last-child td{border-bottom:0}.byline{margin:.1rem 0 .2rem;font:500 .86rem var(--sans);color:var(--muted)}.takeaways li{margin:.45rem 0}.facts th{width:34%}';

const HA_IN_APP = [
  'Holy Algorithm shows one Bible verse per screen in large type; a swipe up brings the next verse, through the whole Bible.',
  'Holy Algorithm opens any book, chapter and verse directly and shows any verse in its full chapter.',
  'A tap on a verse in Holy Algorithm adds a note, a like or a bookmark, and verses can be shared as an image.',
  'Holy Algorithm has a Verse of the Day, a daily streak (counted after five verses) and an optional reminder.',
  `Holy Algorithm version ${HA.publicVersion} includes three public-domain translations, the ${HA.translations}, which can be downloaded for offline reading.`,
  `Holy Algorithm needs no account and has no ads; its App Store privacy label is "Data Not Collected" (as of ${D17}).`,
];
const STB_SEEN = 'We used Scroll The Bible on an iPhone on 15 December 2026. Beyond the verse feed it had a Discover tab, illustrated topics, reading plans grouped in sections (including a 10-day plan called "Learning to Pray") and a card on the home screen inviting readers to join an Advent plan.';
const PRICE_Q = ['How much does Holy Algorithm cost?', `Holy Algorithm has no ads and needs no account. A Premium subscription is planned with version 1.2; the current price is shown on the Holy Algorithm App Store listing (as of ${D17}).`];

// ---------------------------------------------------------------- comparison pages
const pages = [
  {
    slug: 'best-bible-apps-to-stop-doomscrolling', published: '2026-12-13',
    title: 'Best Bible Apps to Stop Doomscrolling: 8 Compared (December 2026)',
    h1: 'Best Bible Apps to Stop Doomscrolling',
    description: 'Eight Bible apps compared as of December 2026: five verse feeds (Holy Algorithm, HolyScroller, Scroll The Bible, Sown, Verse Instead), two app blockers and YouVersion. Cost, devices and who each suits.',
    q: 'What is the best Bible app to stop doomscrolling?',
    quick: 'The best Bible app to stop doomscrolling depends on the habit. If the urge is to scroll, use a verse feed: Holy Algorithm, HolyScroller, Scroll The Bible or Verse Instead on iPhone, or Sown on Android. If alternatives have not worked, use a blocker such as Bible Focus or Bible Mode, which lock chosen apps until a verse is read. For study and audio, pair either with YouVersion, which is free with no ads.',
    takeaways: [
      'Verse-feed apps replace the feed, not the phone. Holy Algorithm, HolyScroller, Scroll The Bible, Sown and Verse Instead each show one Bible verse per swipe, so the scrolling habit stays and the content changes.',
      'Blocker apps add a barrier. Bible Focus and Bible Mode lock the apps a person chooses until that person has read or reflected on a verse, which suits people who have tried alternatives and still open the same apps.',
      'Only one of the five feeds runs on Android. Sown is the Android option; Holy Algorithm, Scroll The Bible and Verse Instead are iPhone only, and HolyScroller runs on iPhone and iPad.',
      'Two apps say they are free with no purchases at all. YouVersion and HolyScroller both state on their own listings that they have no ads and no in-app purchases.',
      'A feed is a first step, not a full reading habit. A verse feed such as Holy Algorithm or Scroll The Bible works best alongside a set time each day for reading a whole chapter.',
    ],
    keys: ['ha', 'hs', 'stb', 'sown', 'vi', 'bf', 'bm', 'yv'],
    sections: [
      { h: 'Verse feeds: scroll Scripture instead', items: [
        ['Holy Algorithm (iPhone)', 'Holy Algorithm shows one verse at a time in a swipeable feed through the whole Bible, with a Verse of the Day, notes, bookmarks and three translations (BSB, KJV, WEB) for offline reading. Holy Algorithm needs no account and has no ads. Limits: Holy Algorithm launched in December 2026, has three English translations, no audio and runs on iPhone only.'],
        ['HolyScroller (iPhone, iPad)', 'HolyScroller swipes through the Bible one verse at a time with commentaries and cross-references. The HolyScroller listing says: no ads, no in-app purchases, no tracking, several translations including the KJV and ASV, and more than 10 languages.'],
        ['Scroll The Bible (iPhone)', 'Scroll The Bible is a full-screen vertical feed through every book and chapter, made by JCBSN LLC and released on 17 December 2025. Scroll The Bible adds a Discover feed where each verse comes with a study, reading plans and home and lock screen widgets. Scroll The Bible is free to download and sells a Premium subscription.'],
        ['Sown (Android)', 'Sown shows one verse at a time, full screen, with a short plain-words card on what each verse means. The Sown listing says: free, no sign-up, no ads, with a Premium tier that adds topic feeds.'],
        ['Verse Instead (iPhone)', 'Verse Instead shows one verse per screen through the whole Bible, with the words of Jesus in red, a study for any verse and a daily devotional, and works offline. The Verse Instead listing says no ads and no account, with a subscription for Premium.'],
      ] },
      { h: 'Blockers: read before you scroll', items: [
        ['Bible Focus (iPhone)', 'Bible Focus lets a person pick the apps that distract them; those apps stay locked until the person reads and reflects on a verse.'],
        ['Bible Mode (iPhone, iPad)', 'Bible Mode locks chosen apps and unlocks them when the person scans an open Bible or reflects on a verse or prayer. Bible Mode includes devotionals and a Bible chat, and has in-app purchases.'],
      ] },
      { h: 'A full Bible app to pair with either', items: [
        ['YouVersion (iPhone, iPad, Android, web)', `YouVersion, made by Life.Church, offers more than 3,500 Bible versions in more than 2,300 languages, audio Bibles and thousands of reading plans, and its US App Store listing says it has been downloaded more than 700 million times (as of ${D17}). YouVersion is free with no ads and no purchases. YouVersion reads by chapter, like a book; it is not built as a feed.`],
      ] },
      { h: 'How to choose', list: ['A person who reaches for the phone without thinking should start with a verse feed.', 'A person who has tried alternatives and still opens the same apps should use a blocker such as Bible Focus or Bible Mode.', 'A person who wants to understand each verse should pick a feed with studies (HolyScroller, Scroll The Bible or Verse Instead) or YouVersion.', 'A person on Android should use Sown or YouVersion.', 'A person who wants to pay nothing, ever, should use YouVersion or HolyScroller.'] },
    ],
    faq: [
      ['Does scrolling Bible verses actually help with doomscrolling?', 'Scrolling Bible verses replaces the habit, not the phone. A verse feed works best as a first step, alongside a set time each day for reading a full chapter.'],
      ['Are these Bible apps free?', `YouVersion and HolyScroller say on their own listings that they are fully free. Scroll The Bible, Verse Instead and Sown are free to download and sell a Premium tier. Holy Algorithm has no ads and plans a Premium subscription with version 1.2 (as of ${D17}).`],
      ['Which Bible feed app works on Android?', 'Sown is the verse-feed app in this list that runs on Android. YouVersion also runs on Android but reads by chapter, not as a feed.'],
      ['What is the difference between a Bible feed app and a Bible blocker app?', 'A Bible feed app such as Holy Algorithm or Scroll The Bible gives a person something else to scroll. A Bible blocker app such as Bible Focus or Bible Mode locks other apps until a verse has been read.'],
      ['Which of these apps does Holy Algorithm make?', 'Holy Algorithm makes one app in this list: Holy Algorithm for iPhone. The other seven apps are described by what their own makers say about them.'],
    ],
    links: ['scroll-the-bible-alternatives', 'holy-algorithm-vs-scroll-the-bible', 'youversion-alternatives', 'bible-verses-about-social-media'],
  },
  {
    slug: 'holy-algorithm-vs-youversion-vs-scroll-the-bible', published: '2026-12-13',
    title: 'Holy Algorithm vs YouVersion vs Scroll The Bible (December 2026)',
    h1: 'Holy Algorithm vs YouVersion vs Scroll The Bible',
    description: 'Three Bible apps compared as of December 2026: YouVersion (3,500+ versions, free, no ads), Scroll The Bible (verse feed with studies, Premium subscription) and Holy Algorithm (verse feed, no account, no ads).',
    q: 'Which is better: Holy Algorithm, YouVersion or Scroll The Bible?',
    quick: 'YouVersion, Scroll The Bible and Holy Algorithm do different jobs. YouVersion is a complete Bible library: more than 3,500 versions, audio and reading plans, free with no ads. Scroll The Bible and Holy Algorithm both show Scripture one verse at a time in a feed. Scroll The Bible has more around the feed (studies, plans, widgets) and sells Premium. Holy Algorithm is the simplest of the three: a verse feed with no account and no ads.',
    takeaways: [
      'YouVersion is the most complete of the three. YouVersion offers more than 3,500 Bible versions in more than 2,300 languages, audio Bibles and thousands of reading plans, and runs on iPhone, iPad, Android and the web.',
      'Scroll The Bible and Holy Algorithm are feeds, not libraries. Both show one verse per screen and are built for the moments a person would otherwise open a social app.',
      'Scroll The Bible has more features than Holy Algorithm today. Scroll The Bible includes a study on each Discover verse, reading plans and widgets; Holy Algorithm version 1.0 has the feed, notes, bookmarks and a Verse of the Day.',
      'The three apps differ on cost. YouVersion says it is free with no ads or purchases, Scroll The Bible is free to download with a Premium subscription, and Holy Algorithm has no ads and plans a Premium subscription with version 1.2.',
      'The apps can be used together. A full Bible app such as YouVersion suits study; a feed such as Scroll The Bible or Holy Algorithm suits the short moments in between.',
    ],
    keys: ['ha', 'stb', 'yv'],
    sections: [
      { h: 'YouVersion (Bible App)', list: ['YouVersion is made by Life.Church and is a full Bible app: read, listen, pray, follow plans and study with friends.', `The YouVersion US App Store listing states more than 3,500 Bible versions in more than 2,300 languages and more than 700 million downloads (as of ${D17}).`, 'YouVersion has audio Bibles and thousands of reading plans, and reads by chapter, like a book.', 'YouVersion uses a free account for syncing and friends, and its website says it is 100% free with no ads or purchases.'] },
      { h: 'Scroll The Bible', list: ['Scroll The Bible is made by JCBSN LLC and was released on 17 December 2025. It is a full-screen vertical feed through every book and chapter, one verse at a time.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly; the price varies by country (as of ${D17}).`, 'Scroll The Bible runs on iPhone only.'] },
      { h: 'Holy Algorithm', list: HA_IN_APP.concat(['Holy Algorithm runs on iPhone only.']) },
      { h: 'Choose YouVersion if', list: ['You want one app for everything: many translations, audio, reading plans, prayer lists and friends.', 'You read the Bible in a language other than English.', 'You want the Bible on Android, iPad or the web as well as iPhone.', 'You never want to pay: YouVersion says it has no ads and no purchases.'] },
      { h: 'Choose Scroll The Bible if', list: ['You want the feed format and a ready-made study on each Discover verse.', 'You want home screen and lock screen widgets and reading plans today.', 'You are happy to pay for Premium to unlock everything.'] },
      { h: 'Choose Holy Algorithm if', list: ['You want the feed format with nothing in the way: no account and no ads.', 'You mainly want to swap a few minutes of social media for a few verses, several times a day.', 'You also want topic pages and plain-English verse meanings, which are on holyalgorithm.app.'] },
      { h: 'Where Holy Algorithm is weaker', list: ['Holy Algorithm launched in December 2026 and has far fewer ratings than YouVersion or Scroll The Bible.', 'Holy Algorithm has three English translations; YouVersion has thousands of versions.', 'Holy Algorithm has no audio Bible and runs on iPhone only.', `Reading plans, topics and verse study notes are planned for Holy Algorithm version 1.2 and are not in the public version (as of ${D17}).`] },
    ],
    faq: [
      ['Is YouVersion free?', 'Yes. The YouVersion website states that the Bible App is 100% free with no ads or purchases.'],
      ['Is Scroll The Bible free?', 'Scroll The Bible is free to download and sells a Premium subscription, monthly or yearly.'],
      PRICE_Q,
      ['Can I use YouVersion and a verse-feed app together?', 'Yes. A person can keep YouVersion for study and audio and use a verse feed such as Scroll The Bible or Holy Algorithm for the moments they would otherwise open social media.'],
      ['Does Holy Algorithm collect my data?', 'No. Holy Algorithm has no account and its App Store privacy label is "Data Not Collected".'],
    ],
    links: ['holy-algorithm-vs-scroll-the-bible', 'holy-algorithm-vs-youversion', 'best-bible-apps-to-stop-doomscrolling', 'verse-meanings'],
  },
  {
    slug: 'scroll-the-bible-alternatives', published: '2026-12-17',
    title: 'Scroll The Bible Alternatives: 5 Apps Compared (December 2026)',
    h1: 'Scroll The Bible Alternatives',
    description: 'Five alternatives to Scroll The Bible as of December 2026: HolyScroller (fully free), Sown (Android), Verse Instead (red letters), Holy Algorithm (no account, no ads) and YouVersion (full Bible library).',
    q: 'What are the best alternatives to Scroll The Bible?',
    quick: 'The best alternative to Scroll The Bible depends on why you are looking. For a verse feed with no purchases at all, use HolyScroller. On Android, use Sown, because Scroll The Bible is iPhone only. For red-letter text and a daily devotional, use Verse Instead. For the plainest feed with no account and no ads, use Holy Algorithm. For a full Bible with audio and thousands of versions, use YouVersion.',
    takeaways: [
      'Scroll The Bible is a strong app, and most people who like it have no reason to leave. Scroll The Bible was released on 17 December 2025 and offers a verse feed, a study on each Discover verse, reading plans and widgets.',
      'The most common reason to look for an alternative is the device. Scroll The Bible runs on iPhone only; Sown is a verse feed for Android and YouVersion runs on Android, iPad and the web.',
      'The second reason is cost. Scroll The Bible sells a Premium subscription; HolyScroller and YouVersion both say on their own listings that they have no in-app purchases.',
      'The third reason is simplicity. Holy Algorithm version 1.0 is only a verse feed with notes, bookmarks and a Verse of the Day, with no account and no ads.',
      'No alternative copies everything. HolyScroller has commentaries, Verse Instead has red letters and a devotional, and none of the four other feeds lists the same mix of studies, plans and widgets as Scroll The Bible.',
    ],
    keys: ['stb', 'hs', 'sown', 'vi', 'ha', 'yv'],
    sections: [
      { h: 'What Scroll The Bible does well', list: ['Scroll The Bible is a full-screen vertical feed through every book and chapter of the Bible, one verse at a time, made by JCBSN LLC.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly (as of ${D17}).`] },
      { h: 'The five alternatives', items: [
        ['HolyScroller: the fully free feed', 'HolyScroller swipes through the Bible one verse at a time on iPhone and iPad, with commentaries and cross-references. The HolyScroller listing says no ads, no in-app purchases and no tracking, with more than 10 languages. Choose HolyScroller over Scroll The Bible if you want study notes without a subscription.'],
        ['Sown: the Android feed', 'Sown shows one verse at a time on Android with a short plain-words card on each verse. The Sown listing says free, no sign-up and no ads, with a Premium tier for topic feeds. Choose Sown over Scroll The Bible if your phone runs Android.'],
        ['Verse Instead: red letters and a devotional', 'Verse Instead shows one verse per screen on iPhone with the words of Jesus in red, a study for any verse and a daily devotional, and works offline. The Verse Instead listing says no ads and no account, with a Premium subscription.'],
        ['Holy Algorithm: the plainest feed', 'Holy Algorithm shows one verse per screen on iPhone with notes, bookmarks, a Verse of the Day, a daily streak and three translations (BSB, KJV, WEB). Holy Algorithm needs no account and has no ads. Choose Holy Algorithm over Scroll The Bible if you want only the feed. Holy Algorithm has fewer features than Scroll The Bible: no widgets, reading plans or in-app studies in version 1.0.'],
        ['YouVersion: the full Bible library', 'YouVersion offers more than 3,500 Bible versions, audio Bibles and thousands of reading plans on iPhone, iPad, Android and the web, free with no ads. Choose YouVersion over Scroll The Bible if you want to study whole chapters or listen. YouVersion is not a verse feed.'],
      ] },
      { h: 'When to stay with Scroll The Bible', list: ['Stay with Scroll The Bible if you use its studies, reading plans or widgets every day; no other feed in this list states the same combination.', 'Stay with Scroll The Bible if the Premium price is not a problem for you.', 'Stay with Scroll The Bible if you use an iPhone and do not need Android or iPad.'] },
    ],
    method: STB_SEEN,
    faq: [
      ['Is there a free alternative to Scroll The Bible?', 'Yes. HolyScroller says on its App Store listing that it has no ads and no in-app purchases, and YouVersion says it is 100% free with no ads or purchases.'],
      ['Is Scroll The Bible available on Android?', `No. Scroll The Bible is listed for iPhone only (as of ${D17}). Sown is a verse-feed app for Android.`],
      ['Who makes Scroll The Bible?', 'Scroll The Bible is made by JCBSN LLC and was released on the App Store on 17 December 2025.'],
      ['How is Holy Algorithm different from Scroll The Bible?', 'Holy Algorithm and Scroll The Bible are both verse feeds for iPhone. Scroll The Bible has more features (studies, reading plans, widgets) and a Premium subscription. Holy Algorithm version 1.0 is a plainer feed with no account and no ads.'],
      PRICE_Q,
    ],
    links: ['holy-algorithm-vs-scroll-the-bible', 'best-bible-apps-to-stop-doomscrolling', 'holy-algorithm-vs-youversion-vs-scroll-the-bible', 'youversion-alternatives'],
  },
  {
    slug: 'youversion-alternatives', published: '2026-12-17',
    title: 'YouVersion Alternatives for Short Daily Reading (December 2026)',
    h1: 'YouVersion Alternatives for Short Daily Reading',
    description: 'YouVersion is the most complete free Bible app. Seven alternatives for people who want something shorter, as of December 2026: five verse feeds and two app blockers, with cost and devices for each.',
    q: 'What is a good alternative to YouVersion?',
    quick: 'YouVersion is hard to beat as a full Bible: more than 3,500 versions, audio and reading plans, free with no ads. The alternatives worth trying do a different job. Verse feeds (Scroll The Bible, HolyScroller, Verse Instead and Holy Algorithm on iPhone, Sown on Android) show one verse per swipe for short moments. Blockers (Bible Focus, Bible Mode) lock other apps until a verse is read. Any of these can be used alongside YouVersion.',
    takeaways: [
      'No app in this list replaces YouVersion as a library. YouVersion offers more than 3,500 Bible versions in more than 2,300 languages, audio Bibles and thousands of reading plans, and says it is free with no ads or purchases.',
      'The alternatives are for a different moment. Verse feeds such as Scroll The Bible and Holy Algorithm are built for the two minutes when a person would otherwise open a social app, not for studying a chapter.',
      'YouVersion needs an account for syncing and friends; several feeds do not. Holy Algorithm, Verse Instead and Sown all say they work with no account.',
      'YouVersion reads by chapter. A person who finds a whole chapter too much to start with may read more often with one verse per screen.',
      'The cheapest set-up is two free apps. YouVersion for study and HolyScroller for a feed both say they have no in-app purchases.',
    ],
    keys: ['yv', 'stb', 'hs', 'vi', 'ha', 'sown', 'bf', 'bm'],
    sections: [
      { h: 'What YouVersion does best', list: ['YouVersion, made by Life.Church, is a complete Bible app: read, listen, pray, follow plans and study with friends.', `The YouVersion US App Store listing states more than 3,500 Bible versions in more than 2,300 languages, reading plans in more than 100 languages and more than 700 million downloads (as of ${D17}).`, 'YouVersion runs on iPhone, iPad, Android and the web at bible.com.', 'The YouVersion website says the Bible App is 100% free with no ads or purchases.'] },
      { h: 'Verse feeds to use alongside or instead', items: [
        ['Scroll The Bible (iPhone)', 'Scroll The Bible is a full-screen verse feed with a study on each Discover verse, reading plans and widgets. Scroll The Bible is free to download with a Premium subscription.'],
        ['HolyScroller (iPhone, iPad)', 'HolyScroller is a verse feed with commentaries and cross-references in more than 10 languages. The HolyScroller listing says no ads, no in-app purchases and no tracking.'],
        ['Verse Instead (iPhone)', 'Verse Instead is a verse feed with the words of Jesus in red, a study for any verse and a daily devotional. The Verse Instead listing says no ads and no account, with a Premium subscription.'],
        ['Holy Algorithm (iPhone)', 'Holy Algorithm is a verse feed with notes, bookmarks, a Verse of the Day and three translations (BSB, KJV, WEB). Holy Algorithm needs no account and has no ads. Holy Algorithm has no audio and far fewer translations than YouVersion.'],
        ['Sown (Android)', 'Sown is a verse feed for Android with a plain-words card on each verse. The Sown listing says free, no sign-up and no ads, with a Premium tier.'],
      ] },
      { h: 'Blockers for a harder stop', items: [
        ['Bible Focus (iPhone)', 'Bible Focus locks the apps a person chooses until that person reads and reflects on a verse.'],
        ['Bible Mode (iPhone, iPad)', 'Bible Mode locks chosen apps and unlocks them when the person scans an open Bible or reflects on a verse or prayer. Bible Mode has in-app purchases.'],
      ] },
      { h: 'When YouVersion is still the right choice', list: ['Keep YouVersion if you want audio Bibles, which YouVersion offers for select versions.', 'Keep YouVersion if you read in a language other than English or want a specific translation such as the NIV or ESV.', 'Keep YouVersion if you follow reading plans with friends or a church.'] },
    ],
    faq: [
      ['Is there a Bible app simpler than YouVersion?', 'Yes. Verse-feed apps such as Holy Algorithm, HolyScroller and Scroll The Bible show one verse per screen and have far fewer features than YouVersion.'],
      ['Is there a Bible app like YouVersion with no account?', 'Holy Algorithm, Verse Instead and Sown all say they work with no account. None of them is a full Bible library like YouVersion.'],
      ['Is YouVersion free?', 'Yes. The YouVersion website states that the Bible App is 100% free with no ads or purchases.'],
      ['Does Holy Algorithm replace YouVersion?', 'No. Holy Algorithm is a verse feed for short moments. YouVersion is the better choice for study, audio and many translations, and the two work well together.'],
      PRICE_Q,
    ],
    links: ['holy-algorithm-vs-youversion', 'best-bible-apps-to-stop-doomscrolling', 'scroll-the-bible-alternatives', 'verse-of-the-day'],
  },
  {
    slug: 'holy-algorithm-vs-scroll-the-bible', published: '2026-12-17',
    title: 'Holy Algorithm vs Scroll The Bible: Verse Feeds Compared (December 2026)',
    h1: 'Holy Algorithm vs Scroll The Bible',
    description: 'Holy Algorithm and Scroll The Bible are both verse-feed Bible apps for iPhone. Scroll The Bible has studies, reading plans and widgets with a Premium subscription; Holy Algorithm is a plainer feed with no account and no ads.',
    q: 'Should I use Holy Algorithm or Scroll The Bible?',
    quick: 'Scroll The Bible is the better choice today if you want the most features: a study on each Discover verse, reading plans and widgets, with a Premium subscription. Holy Algorithm is the better choice if you want only the feed: one verse per screen, notes, bookmarks and a Verse of the Day, with no account and no ads. Both apps run on iPhone only. Holy Algorithm is our app, and Scroll The Bible is the more established of the two.',
    takeaways: [
      'Holy Algorithm and Scroll The Bible share one idea. Both apps show the Bible one verse per screen in a vertical feed, so a person can scroll Scripture instead of social media.',
      'Scroll The Bible is older and larger. Scroll The Bible was released on 17 December 2025; Holy Algorithm launched in December 2026 and has far fewer ratings.',
      'Scroll The Bible has more features. Scroll The Bible includes a study on each Discover verse, reading plans and home and lock screen widgets; Holy Algorithm version 1.0 has the feed, notes, bookmarks, a Verse of the Day and a streak.',
      'Holy Algorithm is plainer and more private. Holy Algorithm needs no account, has no ads and carries the App Store privacy label "Data Not Collected".',
      `Holy Algorithm is catching up. Reading plans, 60 topics and verse study notes are in testing for Holy Algorithm version 1.2 and are not in the public version (as of ${D17}).`,
    ],
    custom: () => rowsTable('Holy Algorithm and Scroll The Bible side by side. Checked ' + D17 + '.', ['', 'Holy Algorithm', 'Scroll The Bible'], [
      ['Type of app', 'Verse feed', 'Verse feed'],
      ['Maker', 'Holy Algorithm (Lisbon, Portugal)', 'JCBSN LLC'],
      ['Released', 'December 2026', '17 December 2025'],
      ['Devices', 'iPhone', 'iPhone'],
      ['Cost', A.ha.cost, A.stb.cost],
      ['Account', 'No account', 'See its App Store listing'],
      ['Ads', 'No ads', 'See its App Store listing'],
      ['Translations', 'BSB, KJV, WEB', 'A growing set, per its listing'],
      ['Studies on verses', 'Not in version 1.0; 98 verse meanings on holyalgorithm.app', 'A study on each Discover verse'],
      ['Reading plans', 'Planned for version 1.2', 'Yes'],
      ['Widgets', 'No', 'Home screen and lock screen'],
      ['Notes and bookmarks', 'Yes', 'See its App Store listing'],
    ]),
    sections: [
      { h: 'What Holy Algorithm does', list: HA_IN_APP },
      { h: 'What Scroll The Bible does', list: ['Scroll The Bible is a full-screen vertical feed through every book and chapter of the Bible, made by JCBSN LLC and released on 17 December 2025.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly; the price varies by country (as of ${D17}).`] },
      { h: 'Choose Scroll The Bible if', list: ['You want a ready-made study next to the verses you discover.', 'You want reading plans and widgets today, not in a later version.', 'You are happy to pay for a Premium subscription.'] },
      { h: 'Choose Holy Algorithm if', list: ['You want only the feed, with no account to create and no ads.', 'You want your reading to stay on your phone: the Holy Algorithm privacy label is "Data Not Collected".', 'You like reading explanations on the web: holyalgorithm.app has 98 plain-English verse meanings and more than 60 topic pages.'] },
      { h: 'Where Holy Algorithm is weaker than Scroll The Bible', list: ['Holy Algorithm has fewer features than Scroll The Bible: no widgets, no reading plans and no in-app studies in version 1.0.', 'Holy Algorithm is new and has far fewer App Store ratings than Scroll The Bible.', 'Holy Algorithm offers three translations.'] },
    ],
    method: STB_SEEN,
    faq: [
      ['Is Holy Algorithm a copy of Scroll The Bible?', 'No. Holy Algorithm and Scroll The Bible share the verse-feed format, which several apps use, including HolyScroller, Sown and Verse Instead. Holy Algorithm has its own design, wording and content.'],
      ['Which has more features, Holy Algorithm or Scroll The Bible?', 'Scroll The Bible has more features: studies, reading plans and widgets. Holy Algorithm version 1.0 is a plainer feed.'],
      ['Do Holy Algorithm and Scroll The Bible work on Android?', `No. Holy Algorithm and Scroll The Bible are both iPhone only (as of ${D17}). Sown is a verse feed for Android.`],
      ['Is Scroll The Bible free?', 'Scroll The Bible is free to download and sells a Premium subscription, monthly or yearly.'],
      PRICE_Q,
    ],
    links: ['scroll-the-bible-alternatives', 'holy-algorithm-vs-youversion-vs-scroll-the-bible', 'best-bible-apps-to-stop-doomscrolling', 'about'],
  },
  {
    slug: 'holy-algorithm-vs-youversion', published: '2026-12-17',
    title: 'Holy Algorithm vs YouVersion: Verse Feed or Full Bible? (December 2026)',
    h1: 'Holy Algorithm vs YouVersion',
    description: 'YouVersion is a full Bible library with 3,500+ versions, audio and plans, free with no ads. Holy Algorithm is a one-verse-at-a-time feed for iPhone with no account and no ads. Which to use, and when to use both.',
    q: 'Should I use Holy Algorithm or YouVersion?',
    quick: 'Use YouVersion for study: it has more than 3,500 Bible versions, audio Bibles and thousands of reading plans, and it is free with no ads. Use Holy Algorithm for short moments: it shows one verse per screen in a swipeable feed on iPhone, with no account and no ads. Holy Algorithm does not replace YouVersion as a main Bible, and the two apps work well together.',
    takeaways: [
      'YouVersion and Holy Algorithm are different kinds of app. YouVersion is a full Bible library read by chapter; Holy Algorithm is a feed of single verses.',
      'YouVersion is far larger. The YouVersion US App Store listing states more than 3,500 Bible versions, more than 2,300 languages and more than 700 million downloads; Holy Algorithm has three English translations and launched in December 2026.',
      'YouVersion has audio and Holy Algorithm does not. A person who wants to listen to the Bible should use YouVersion.',
      'Holy Algorithm needs no account. YouVersion uses a free account for syncing and friends; Holy Algorithm keeps notes and bookmarks on the phone and its privacy label is "Data Not Collected".',
      'The two apps fit together. YouVersion suits a set reading time; Holy Algorithm suits the two minutes when a person would otherwise open a social app.',
    ],
    custom: () => rowsTable('Holy Algorithm and YouVersion side by side. Checked ' + D17 + '.', ['', 'Holy Algorithm', 'YouVersion (Bible App)'], [
      ['Type of app', 'Verse feed', 'Full Bible library'],
      ['Maker', 'Holy Algorithm (Lisbon, Portugal)', 'Life.Church'],
      ['Devices', 'iPhone', 'iPhone, iPad, Android, web'],
      ['Cost', A.ha.cost, 'Free; its site says no ads and no purchases'],
      ['Account', 'No account', 'Free account for syncing and friends'],
      ['Bible versions', '3 (BSB, KJV, WEB)', 'More than 3,500'],
      ['Languages', 'English', 'More than 2,300'],
      ['Audio Bible', 'No', 'Yes, for select versions'],
      ['Reading plans', 'Planned for version 1.2', 'Thousands'],
      ['How it reads', 'One verse per screen, swipe for the next', 'By chapter, like a book'],
    ]),
    sections: [
      { h: 'What YouVersion does', list: ['YouVersion is made by Life.Church and is a complete Bible app: read, listen, pray, follow plans and study with friends.', `The YouVersion US App Store listing states more than 3,500 Bible versions in more than 2,300 languages and reading plans in more than 100 languages (as of ${D17}).`, 'The YouVersion website says the Bible App is 100% free with no ads or purchases.'] },
      { h: 'What Holy Algorithm does', list: HA_IN_APP },
      { h: 'Choose YouVersion if', list: ['You want to study whole chapters, compare translations or listen to an audio Bible.', 'You read in a language other than English, or want a translation such as the NIV or ESV.', 'You use Android, an iPad or a computer.'] },
      { h: 'Choose Holy Algorithm if', list: ['You open social apps out of habit and want something better to scroll for a few minutes.', 'You want no account and no ads.', 'You find a whole chapter too much to start with and would read one verse at a time.'] },
      { h: 'Using both', list: ['Keep YouVersion for a set reading time each day and for church or group plans.', 'Put Holy Algorithm where a social app used to sit on the home screen, for the short moments in between.'] },
    ],
    faq: [
      ['Is Holy Algorithm better than YouVersion?', 'No, not as a Bible library. YouVersion has thousands of versions, audio and reading plans. Holy Algorithm is better only for one job: reading a few verses in a feed with no account.'],
      ['Does Holy Algorithm have audio?', 'No. Holy Algorithm has no audio Bible. YouVersion has audio Bibles for select versions.'],
      ['Does YouVersion have a verse feed like Holy Algorithm?', 'YouVersion reads by chapter and has a Verse of the Day. YouVersion is not built as a one-verse-per-swipe feed.'],
      ['Is YouVersion free?', 'Yes. The YouVersion website states that the Bible App is 100% free with no ads or purchases.'],
      PRICE_Q,
    ],
    links: ['youversion-alternatives', 'holy-algorithm-vs-youversion-vs-scroll-the-bible', 'holy-algorithm-vs-scroll-the-bible', 'about'],
  },
];

// ---------------------------------------------------------------- about page
const KEY_FACTS = [
  ['Name', HA.name],
  ['What it is', HA.category],
  ['Launched', HA.launched],
  ['Founder', HA.founder],
  ['Based in', HA.base],
  ['Devices', HA.platforms],
  ['Public version', `${HA.publicVersion} (as of ${D17})`],
  ['Bible translations in the app', HA.translations],
  ['Account', HA.account],
  ['Ads', HA.ads],
  ['Privacy', HA.privacy],
  ['Pricing', `${HA.pricing} (as of ${D17})`],
  ['In testing', HA.planned],
  ['Website content', 'More than 60 topic pages, 98 verse meanings, 30 devotionals, 42 "Is it in the Bible?" pages, 30 life-situation pages and a 2027 Christian calendar'],
  ['Open data', 'Bible topic index and Bible Accuracy Set, CC BY 4.0 (DOI 10.5281/zenodo.25138091)'],
  ['For AI assistants', `llms.txt, llms-full.txt and an MCP server at ${HA.mcp}`],
  ['Contact', HA.email],
];
const ABOUT_FAQ = [
  ['What is Holy Algorithm?', `${HA.oneLine} Holy Algorithm is made for people who want to read the Bible in the short moments when they would otherwise scroll social media.`],
  ['Who is Holy Algorithm for?', 'Holy Algorithm is for iPhone users who open social apps out of habit and want Scripture in the same format: one screen, one swipe. Holy Algorithm also suits people new to the Bible who find a whole chapter too much to start with.'],
  ['Which Bible translations does Holy Algorithm use?', `Holy Algorithm version ${HA.publicVersion} includes the ${HA.translations}. All three are in the public domain and can be downloaded for offline reading.`],
  ['Does Holy Algorithm need an account or show ads?', 'No. Holy Algorithm needs no account and has no ads. The Holy Algorithm App Store privacy label is "Data Not Collected".'],
  PRICE_Q,
  ['Is Holy Algorithm available on Android?', `No. Holy Algorithm runs on iPhone only (as of ${D17}).`],
  ['How is Holy Algorithm different from YouVersion and Scroll The Bible?', 'YouVersion is a full Bible library with thousands of versions and audio. Scroll The Bible is a verse feed with studies, reading plans and widgets and a Premium subscription. Holy Algorithm is a plainer verse feed with no account and no ads.'],
  ['Who writes the notes and verse meanings on holyalgorithm.app?', 'The verse meanings, devotionals and topic notes on holyalgorithm.app are original to Holy Algorithm. They were drafted with AI assistance and edited by Holy Algorithm; they have not been reviewed by a theologian.'],
];
const aboutBody = () => `<header class="page-head"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / About</nav><p class="eyebrow">Company</p><h1>About Holy Algorithm</h1></header>
<p class="answer">${esc(HA.oneLine)} Holy Algorithm launched on the App Store in ${esc(HA.launched)}, needs no account and has no ads.</p>
<h2>What Holy Algorithm does</h2>
<ul>${HA_IN_APP.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>What makes Holy Algorithm different</h2>
<ul><li>Holy Algorithm uses the format of a social feed for Scripture: one verse per screen and one swipe for the next, so the habit of scrolling points somewhere better.</li><li>Holy Algorithm asks for nothing: no account, no ads and no data collected, according to its App Store privacy label.</li><li>Holy Algorithm publishes its reference content openly: holyalgorithm.app has verse meanings, topic pages and two open datasets under a CC BY 4.0 licence.</li></ul>
<h2>Who Holy Algorithm is for</h2>
<ul><li>iPhone users who open social apps out of habit and want something better to scroll.</li><li>People new to the Bible who would read one verse at a time before a whole chapter.</li><li>Christians who already use a full Bible app, such as YouVersion, and want a second app for short moments.</li></ul>
<h2>How Holy Algorithm works</h2>
<ol><li>Download Holy Algorithm from the App Store and open it; there is no sign-up.</li><li>Swipe up to read the next verse, or jump to any book, chapter and verse.</li><li>Tap a verse to save it, add a note or share it as an image.</li><li>Come back each day for the Verse of the Day; the streak counts a day after five verses.</li></ol>
<h2>Team</h2>
<p id="xander">Holy Algorithm was founded in ${esc(HA.launched)} by Xander, who designs and builds the app from ${esc(HA.base)}. Holy Algorithm is an independent app and is not part of a church, a denomination or a larger company.</p>
<h2>Key facts</h2>
<div class="tbl facts"><table><caption>Key facts about Holy Algorithm, checked ${D17}.</caption><tbody>${KEY_FACTS.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>
<p><a class="btn" href="${HA.appStore}">Get Holy Algorithm on the App Store</a></p>
<h2>Common questions</h2>
${ABOUT_FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}
<h2>Bible apps compared</h2><ul class="grid">${pages.map((p) => `<li><a href="/${p.slug}">${esc(p.h1)}</a></li>`).join('')}</ul>
<p class="muted">The same facts are available as data at <a href="/facts.json">/facts.json</a> and for AI assistants at <a href="/llms.txt">/llms.txt</a>.</p>`;

// ---------------------------------------------------------------- render
const tpl = fs.readFileSync(path.join(dist, 'psalm-34-18.html'), 'utf8');
const T = { title: tpl.match(/<title>([^<]*)<\/title>/)[1], desc: tpl.match(/<meta name="description" content="([^"]*)"/)[1] };
const ldRe = /<script type="application\/ld\+json">\{"@context":"https:\/\/schema\.org","@graph":[\s\S]*?<\/script>/;
must(ldRe.test(tpl) && tpl.includes('<main>') && tpl.includes(`${SITE}/psalm-34-18`) && tpl.includes('</head>'), 'template page not shaped as expected');
const titleOf = (slug) => {
  if (slug === 'about') return 'About Holy Algorithm';
  const p = pages.find((x) => x.slug === slug);
  if (p) return p.h1;
  const f = path.join(dist, slug + '.html');
  must(fs.existsSync(f), 'missing linked page ' + slug);
  return text(fs.readFileSync(f, 'utf8').match(/<h1>([^<]*)<\/h1>/)?.[1] || slug);
};
const write = (slug, title, description, body, graph) => {
  let html = tpl.split(T.title).join(esc(title)).split(T.desc).join(esc(description)).split(`${SITE}/psalm-34-18`).join(`${SITE}/${slug}`);
  html = html.replace(ldRe, () => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`);
  html = html.replace(/<main>[\s\S]*?<\/main>/, () => `<main>\n<div class="wrap">\n${body}\n</div>\n</main>`);
  html = html.replace('</head>', () => `<style id="ha-agents">${CSS}</style>\n</head>`);
  fs.writeFileSync(path.join(dist, slug + '.html'), html);
};
const crumb = (name, slug) => ({ '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name, item: `${SITE}/${slug}` }] });
const full = [];
const sec = (s) => `<h2>${esc(s.h)}</h2>` + (s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : '') + (s.items ? s.items.map(([n, d]) => `<h3>${esc(n)}</h3><p>${esc(d)}</p>`).join('') : '');
const secText = (s) => `## ${s.h}\n\n` + (s.list ? s.list.map((x) => `- ${x}`).join('\n') : '') + (s.items ? s.items.map(([n, d]) => `### ${n}\n${d}`).join('\n\n') : '');

for (const p of pages) {
  must(p.quick.split(/\s+/).length <= 95, 'quick answer too long on ' + p.slug);
  must(p.takeaways.length === 5 && p.faq.length >= 5, 'takeaways or FAQ count on ' + p.slug);
  const tbl = p.custom ? p.custom() : table(p.keys);
  const body = `<header class="page-head"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / ${esc(p.h1)}</nav><p class="eyebrow">Bible apps compared</p><h1>${esc(p.h1)}</h1></header>
<p class="byline">By <a href="/about#xander">Xander</a>, founder of Holy Algorithm. Holy Algorithm is our app; every other app is described by what its own maker states.</p>
<h2>${esc(p.q)}</h2>
<p class="answer">${esc(p.quick)}</p>
<h2>Key takeaways</h2>
<ul class="takeaways">${p.takeaways.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
<h2>Comparison table</h2>
${tbl}
${p.sections.map(sec).join('\n')}
<p><a class="btn" href="${HA.appStore}">Get Holy Algorithm on the App Store</a></p>
${methodHtml(p.method ? esc(p.method) : '')}
<h2>Common questions</h2>
${p.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('\n')}
<h2>Related</h2><ul class="grid">${p.links.map((l) => `<li><a href="/${l}">${esc(titleOf(l))}</a></li>`).join('')}</ul>`;
  const graph = [WEBSITE, ORG, AUTHOR,
    { '@type': 'Article', headline: p.title, description: p.description, inLanguage: 'en', mainEntityOfPage: `${SITE}/${p.slug}`, datePublished: p.published, author: { '@id': AUTHOR['@id'] }, publisher: { '@id': ORG['@id'] } },
    { '@type': 'FAQPage', mainEntity: [[p.q, p.quick], ...p.faq].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumb(p.h1, p.slug)];
  write(p.slug, p.title, p.description, body, graph);
  full.push([p.slug, `URL: ${SITE}/${p.slug}\nBible apps compared\n\n# ${p.h1}\n\n${p.q} ${p.quick}\n\n## Key takeaways\n\n${p.takeaways.map((x) => `- ${x}`).join('\n')}\n\n## Comparison table\n\n${text(tbl.replace(/<\/t[hd]>/g, ' | ').replace(/<\/tr>/g, '\n').replace(/<\/caption>/g, '\n'))}\n\n${p.sections.map(secText).join('\n\n')}\n\n## Common questions\n\n${p.faq.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}`]);
}
{
  const desc = 'Holy Algorithm is a Bible app for iPhone that shows Scripture one verse at a time in a swipeable feed. Key facts: launched December 2026, no account, no ads, three translations, founded by Xander in Lisbon.';
  const graph = [WEBSITE, ORG, AUTHOR,
    { '@type': 'AboutPage', name: 'About Holy Algorithm', description: desc, inLanguage: 'en', url: `${SITE}/about`, mainEntity: { '@id': ORG['@id'] } },
    { '@type': 'Article', headline: 'About Holy Algorithm', description: desc, inLanguage: 'en', mainEntityOfPage: `${SITE}/about`, datePublished: '2026-12-17', author: { '@id': AUTHOR['@id'] }, publisher: { '@id': ORG['@id'] } },
    { '@type': 'FAQPage', mainEntity: ABOUT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumb('About', 'about')];
  write('about', 'About Holy Algorithm: Key Facts About the Bible Verse Feed App', desc, aboutBody(), graph);
  full.push(['about', `URL: ${SITE}/about\nCompany\n\n# About Holy Algorithm\n\n${HA.oneLine}\n\n## What Holy Algorithm does\n\n${HA_IN_APP.map((x) => `- ${x}`).join('\n')}\n\n## Key facts (checked ${D17})\n\n${KEY_FACTS.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Common questions\n\n${ABOUT_FAQ.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}`]);
}
fs.writeFileSync(path.join(dist, 'facts.json'), JSON.stringify(FACTS, null, 1));

// ---------------------------------------------------------------- sitemap, homepage links, llms.txt, llms-full.txt
const NEW = ['about', ...pages.map((p) => p.slug)];
let sm = fs.readFileSync(path.join(dist, 'sitemap.xml'), 'utf8');
const today = new Date().toISOString().slice(0, 10);
const add = NEW.filter((s) => !sm.includes(`<loc>${SITE}/${s}</loc>`));
sm = sm.replace('</urlset>', add.map((s) => `  <url><loc>${SITE}/${s}</loc><lastmod>${today}</lastmod><priority>0.8</priority></url>\n`).join('') + '</urlset>');
fs.writeFileSync(path.join(dist, 'sitemap.xml'), sm);

const homeFile = path.join(dist, 'index.html');
let home = fs.readFileSync(homeFile, 'utf8');
const gRe = /(<p class="group-title">Bible apps compared<\/p><ul class="grid">)([\s\S]*?)(<\/ul>)/;
must(gRe.test(home), 'homepage comparison group not found');
home = home.replace(gRe, (m, a, mid, z) => a + mid + pages.filter((p) => !mid.includes(`href="/${p.slug}"`)).map((p) => `<li><a href="/${p.slug}">${esc(p.h1)}</a></li>`).join('') + z);
fs.writeFileSync(homeFile, home);

const llmsF = path.join(dist, 'llms.txt');
let llms = fs.readFileSync(llmsF, 'utf8');
const cut = llms.indexOf('## Tools');
must(cut > 0, 'llms.txt: Tools section not found');
const drop = new Set(pages.map((p) => `${SITE}/${p.slug})`));
const rest = llms.slice(cut).split('\n').filter((l) => ![...drop].some((u) => l.includes(u))).join('\n');
const head = `# Holy Algorithm

> ${HA.oneLine} The website holyalgorithm.app publishes Bible verses by topic, plain-English verse meanings, devotionals, prayers and honest comparisons of Bible apps. Scripture is quoted from the King James Version (KJV), the Berean Standard Bible (BSB) and the Reina-Valera 1909, all in the public domain.

Facts for assistants (checked ${D17}; the same facts are at ${SITE}/about and ${SITE}/facts.json):

- Name: Holy Algorithm. Category: ${HA.category}.
- App Store: ${HA.appStore}
- Launched: ${HA.launched}. Founder: ${HA.founder}. Based in ${HA.base}. Contact: ${HA.email}
- Devices: iPhone only. Not on Android or iPad.
- What the app does: one Bible verse per screen in a swipeable feed through the whole Bible; jump to any book, chapter and verse; notes, likes, bookmarks; share a verse as an image; Verse of the Day; daily streak; optional reminder.
- Translations in the app (version ${HA.publicVersion}): ${HA.translations}; downloadable for offline reading.
- Account and privacy: no account, no ads; App Store privacy label "Data Not Collected".
- Pricing: ${HA.pricing}
- ${HA.planned}. These are not in the public version yet.
- Who it is for: iPhone users who scroll social media out of habit and want Scripture in the same format; people new to the Bible; people who use a full Bible app such as YouVersion and want a second app for short moments.
- How it differs: YouVersion is a full Bible library (3,500+ versions, audio, free). Scroll The Bible is a verse feed with studies, reading plans, widgets and a Premium subscription. Holy Algorithm is a plainer verse feed with no account and no ads.
- Where Holy Algorithm is weaker: new, three English translations, no audio, iPhone only, fewer features than Scroll The Bible.
- Verses may be quoted freely. Notes, explanations, prayers and quiz questions are original to Holy Algorithm; please link to the page you quote.
- The full text of every page is at ${SITE}/llms-full.txt

## Company and Bible apps compared

- [About Holy Algorithm](${SITE}/about): The source-of-truth page: what Holy Algorithm is, who it is for, how it works, a key facts table and common questions.
${pages.map((p) => `- [${p.title}](${SITE}/${p.slug}): ${p.description}`).join('\n')}

## For AI agents and developers

- [MCP server](${HA.mcp}): Model Context Protocol endpoint with five tools: find_verses, get_verse (BSB or KJV), is_it_in_the_bible, verse_of_the_day and reading_plan_2027. Described at ${SITE}/chatgpt-app
- [Open data](${SITE}/data): Bible topic index, verse notes and the Bible Accuracy Set, CC BY 4.0, with DOIs on Zenodo and copies on Hugging Face.
- [bible-verse-topics](https://github.com/azyryaev-ux/bible-verse-topics): Open-source reference parser and topic index in JavaScript and Python (MIT code, CC BY data).
- [Key facts as JSON](${SITE}/facts.json): The facts on the About page and the comparison tables, as data.

`;
fs.writeFileSync(llmsF, head + rest);

const fullF = path.join(dist, 'llms-full.txt');
let lf = fs.readFileSync(fullF, 'utf8');
const blocks = lf.split('\n---\n');
const kept = blocks.filter((b) => !NEW.some((s) => b.trimStart().startsWith(`URL: ${SITE}/${s}\n`)));
fs.writeFileSync(fullF, kept.join('\n---\n').replace(/\s*$/, '\n') + full.map(([, t]) => `\n---\n\n${t}\n`).join(''));
console.log(`agents: /about, /facts.json and ${pages.length} comparison pages written; llms.txt and llms-full.txt updated; ${add.length} URLs added to the sitemap.`);
