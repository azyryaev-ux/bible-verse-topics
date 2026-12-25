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
// The legal publisher name comes from the deployment, not from this repo.
const PUBLISHER = process.env.HA_PUBLISHER;
if (!PUBLISHER) throw new Error('agents: HA_PUBLISHER is not set');

const dist = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'dist');
const SITE = 'https://holyalgorithm.app';
const must = (ok, msg) => { if (!ok) throw new Error('agents: ' + msg); };
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"');

// ---------------------------------------------------------------- source of truth
const D17 = '17 December 2026';
const D21 = '21 December 2026';
const D12 = '12 December 2026';
const FACTS = {
  checked: '2026-12-21',
  holyAlgorithm: {
    name: 'Holy Algorithm',
    oneLine: 'Holy Algorithm is a Bible app for iPhone that shows Scripture one verse at a time in a swipeable feed.',
    category: 'Bible app (verse feed) for iPhone',
    appStore: 'https://apps.apple.com/app/holy-algorithm/id6845108360',
    website: SITE + '/',
    email: 'hello@holyalgorithm.app',
    launched: 'December 2026',
    platforms: 'iPhone',
    publicVersion: '1.2',
    translations: 'Berean Standard Bible (BSB), King James Version (KJV), World English Bible (WEB) and Reina-Valera 1909 (Spanish)',
    account: 'No account',
    ads: 'No ads',
    privacy: 'App Store privacy label: Data Not Collected',
    pricing: 'Free to download, with an optional Premium subscription: $29.99 a year with a 7-day trial for new subscribers, or $4.99 a month (US prices; other countries vary). The verse feed, search, notes, bookmarks, topics, verse stories and two reading plans work without Premium.',
    premium: 'Premium adds verse study (simple meaning, original words, background and linked verses), every day of all 14 reading plans, the daily devotional, translation comparison, collections, extra share styles and widgets',
    mcp: 'https://holyalgorithm-chatgpt.vercel.app/mcp',
  },
  apps: {
    ha: { name: 'Holy Algorithm', kind: 'Verse feed', platforms: 'iPhone', cost: 'Free to download, no ads. Optional Premium: $29.99 a year or $4.99 a month (US)', account: 'No account. Privacy label: Data Not Collected', study: '151 verse stories; Premium adds simple meanings, original words for 151 well-known verses and background on all 66 books', best: 'A private feed with topics and short plans', asof: D21 },
    hs: { name: 'HolyScroller', kind: 'Verse feed', platforms: 'iPhone, iPad', cost: 'Free; its listing says no in-app purchases', account: 'Its listing says no ads and no tracking', study: 'Commentaries and cross-references; more than 10 languages', best: 'A fully free feed with study notes', asof: D17 },
    stb: { name: 'Scroll The Bible', kind: 'Verse feed', platforms: 'iPhone, Android', cost: 'Free download with a Premium subscription (monthly or yearly; price varies)', account: 'See its App Store listing', study: 'Deep Study, Original Language and Explain It Easier; devotionals, reading plans, widgets', best: 'A study on any verse, and Android', asof: D21 },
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
const ORG = { '@type': 'Organization', '@id': SITE + '/#org', name: 'Holy Algorithm', url: SITE + '/', logo: SITE + '/assets/logo.png', email: HA.email };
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
  'Holy Algorithm has 60 illustrated life topics, 151 verse stories and 14 reading plans, from 10 days to the Bible in a year.',
  `Holy Algorithm version ${HA.publicVersion} includes four public-domain translations: the ${HA.translations}.`,
  `${HA.premium}.`,
  `Holy Algorithm needs no account and has no ads; its App Store privacy label is "Data Not Collected" (as of ${D17}).`,
];
const STB_SEEN = 'The Scroll The Bible store listings mention Deep Study, Original Language, Explain It Easier and Related Verses, verse search with Basic and Advanced studies, daily devotionals, reading plans, translation comparison and widgets.';
const PRICE_Q = ['How much does Holy Algorithm cost?', `Holy Algorithm is free to download. The verse feed, search, notes, topics, verse stories and two full reading plans work without Premium. Premium is optional and costs $29.99 a year, with a 7-day trial for new subscribers, or $4.99 a month in the US (as of ${D21}); other countries vary. There are no ads.`];

// ---------------------------------------------------------------- comparison pages
const pages = [
  {
    slug: 'best-bible-apps-to-stop-doomscrolling', published: '2026-12-13',
    title: 'Best Bible Apps to Stop Doomscrolling: 8 Compared (December 2026)',
    h1: 'Best Bible Apps to Stop Doomscrolling',
    description: 'Eight Bible apps compared as of December 2026: five verse feeds (Holy Algorithm, HolyScroller, Scroll The Bible, Sown, Verse Instead), two app blockers and YouVersion. Cost, devices and who each suits.',
    q: 'What is the best Bible app to stop doomscrolling?',
    quick: 'The best Bible app to stop doomscrolling depends on the habit. If the urge is to scroll, use a verse feed: Holy Algorithm, HolyScroller, or Verse Instead on iPhone, Sown on Android, or Scroll The Bible on either. If alternatives have not worked, use a blocker such as Bible Focus or Bible Mode, which lock chosen apps until a verse is read. For study and audio, pair either with YouVersion, which is free with no ads.',
    takeaways: [
      'Verse-feed apps replace the feed, not the phone. Holy Algorithm, HolyScroller, Scroll The Bible, Sown and Verse Instead each show one Bible verse per swipe, so the scrolling habit stays and the content changes.',
      'Blocker apps add a barrier. Bible Focus and Bible Mode lock the apps a person chooses until that person has read or reflected on a verse, which suits people who have tried alternatives and still open the same apps.',
      'Two of the five feeds run on Android. Sown and Scroll The Bible are the Android options; Holy Algorithm and Verse Instead are for iPhone, and HolyScroller runs on iPhone and iPad.',
      'Two apps say they are free with no purchases at all. YouVersion and HolyScroller both state on their own listings that they have no ads and no in-app purchases.',
      'A feed is a first step, not a full reading habit. A verse feed such as Holy Algorithm or Scroll The Bible works best alongside a set time each day for reading a whole chapter.',
    ],
    keys: ['ha', 'hs', 'stb', 'sown', 'vi', 'bf', 'bm', 'yv'],
    sections: [
      { h: 'Verse feeds: scroll Scripture instead', items: [
        ['Holy Algorithm (iPhone)', 'Holy Algorithm shows one verse at a time in a swipeable feed through the whole Bible, with a Verse of the Day, notes, bookmarks, 60 topics, 151 verse stories, 14 reading plans and four translations. Holy Algorithm needs no account and has no ads; an optional Premium subscription adds verse study, all plan days and widgets. Limits: Holy Algorithm launched in December 2026, has four translations, no audio and runs on iPhone only.'],
        ['HolyScroller (iPhone, iPad)', 'HolyScroller swipes through the Bible one verse at a time with commentaries and cross-references. The HolyScroller listing says: no ads, no in-app purchases, no tracking, several translations including the KJV and ASV, and more than 10 languages.'],
        ['Scroll The Bible (iPhone, Android)', 'Scroll The Bible is a full-screen vertical feed through every book and chapter, made by JCBSN LLC and released on 17 December 2025. Scroll The Bible adds studies on any verse, daily devotionals, reading plans and widgets. Scroll The Bible is free to download and sells a Premium subscription.'],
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
      { h: 'How to choose', list: ['A person who reaches for the phone without thinking should start with a verse feed.', 'A person who has tried alternatives and still opens the same apps should use a blocker such as Bible Focus or Bible Mode.', 'A person who wants to understand each verse should pick a feed with studies (Holy Algorithm, HolyScroller, Scroll The Bible or Verse Instead) or YouVersion.', 'A person on Android should use Sown, Scroll The Bible or YouVersion.', 'A person who wants to pay nothing, ever, should use YouVersion or HolyScroller.'] },
    ],
    faq: [
      ['Does scrolling Bible verses actually help with doomscrolling?', 'Scrolling Bible verses replaces the habit, not the phone. A verse feed works best as a first step, alongside a set time each day for reading a full chapter.'],
      ['Are these Bible apps free?', `YouVersion and HolyScroller say on their own listings that they have no purchases. Scroll The Bible, Verse Instead, Sown and Holy Algorithm each sell an optional Premium tier (as of ${D21}).`],
      ['Which Bible feed app works on Android?', 'Sown and Scroll The Bible are the verse-feed apps in this list that run on Android. YouVersion also runs on Android but reads by chapter, not as a feed.'],
      ['What is the difference between a Bible feed app and a Bible blocker app?', 'A Bible feed app such as Holy Algorithm or Scroll The Bible gives a person something else to scroll. A Bible blocker app such as Bible Focus or Bible Mode locks other apps until a verse has been read.'],
      ['Which of these apps does Holy Algorithm make?', 'Holy Algorithm makes one app in this list: Holy Algorithm for iPhone. The other seven apps are described by what their own makers say about them.'],
    ],
    links: ['scroll-the-bible-alternatives', 'holy-algorithm-vs-scroll-the-bible', 'youversion-alternatives', 'bible-verses-about-social-media'],
  },
  {
    slug: 'holy-algorithm-vs-youversion-vs-scroll-the-bible', published: '2026-12-13',
    title: 'Holy Algorithm vs YouVersion vs Scroll The Bible (December 2026)',
    h1: 'Holy Algorithm vs YouVersion vs Scroll The Bible',
    description: 'Three Bible apps compared as of December 2026: YouVersion (3,500+ versions, free, no ads), Scroll The Bible (verse feed with studies, Premium subscription) and Holy Algorithm (verse feed with topics and plans, no account, no ads).',
    q: 'Which is better: Holy Algorithm, YouVersion or Scroll The Bible?',
    quick: 'YouVersion, Scroll The Bible and Holy Algorithm do different jobs. YouVersion is a complete Bible library: more than 3,500 versions, audio and reading plans, free with no ads. Scroll The Bible and Holy Algorithm both show Scripture one verse at a time in a feed. Scroll The Bible is the more established feed, offers a study on any verse and also runs on Android. Holy Algorithm is iPhone only, with 60 life topics, verse stories, 14 plans, no account and no ads. Both feeds sell an optional Premium.',
    takeaways: [
      'YouVersion is the most complete of the three. YouVersion offers more than 3,500 Bible versions in more than 2,300 languages, audio Bibles and thousands of reading plans, and runs on iPhone, iPad, Android and the web.',
      'Scroll The Bible and Holy Algorithm are feeds, not libraries. Both show one verse per screen and are built for the moments a person would otherwise open a social app.',
      'The two feeds now cover similar ground. Both have verse study, reading plans, a daily devotional and widgets; Scroll The Bible offers its study on any verse, while Holy Algorithm has original-word notes for 151 well-known verses, 60 illustrated topics and 151 verse stories.',
      'The three apps differ on cost. YouVersion says it is free with no ads or purchases, Scroll The Bible is free to download with a Premium subscription, and Holy Algorithm has no ads and sells an optional Premium at $29.99 a year or $4.99 a month in the US.',
      'The apps can be used together. A full Bible app such as YouVersion suits study; a feed such as Scroll The Bible or Holy Algorithm suits the short moments in between.',
    ],
    keys: ['ha', 'stb', 'yv'],
    sections: [
      { h: 'YouVersion (Bible App)', list: ['YouVersion is made by Life.Church and is a full Bible app: read, listen, pray, follow plans and study with friends.', `The YouVersion US App Store listing states more than 3,500 Bible versions in more than 2,300 languages and more than 700 million downloads (as of ${D17}).`, 'YouVersion has audio Bibles and thousands of reading plans, and reads by chapter, like a book.', 'YouVersion uses a free account for syncing and friends, and its website says it is 100% free with no ads or purchases.'] },
      { h: 'Scroll The Bible', list: ['Scroll The Bible is made by JCBSN LLC and was released on 17 December 2025. It is a full-screen vertical feed through every book and chapter, one verse at a time.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly; the price varies by country (as of ${D21}).`, 'Scroll The Bible runs on iPhone and Android.'] },
      { h: 'Holy Algorithm', list: HA_IN_APP.concat(['Holy Algorithm runs on iPhone only.']) },
      { h: 'Choose YouVersion if', list: ['You want one app for everything: many translations, audio, reading plans, prayer lists and friends.', 'You read the Bible in a language other than English.', 'You want the Bible on Android, iPad or the web as well as iPhone.', 'You never want to pay: YouVersion says it has no ads and no purchases.'] },
      { h: 'Choose Scroll The Bible if', list: ['You want the feed format and a study on any verse you search for.', 'You use Android.', 'You want an app with a longer track record and many more ratings.'] },
      { h: 'Choose Holy Algorithm if', list: ['You want a feed with no account, no ads and the "Data Not Collected" privacy label.', 'You mainly want to swap a few minutes of social media for a few verses, several times a day.', 'You want to start from a situation, such as anxiety, anger or grief: the app has 60 illustrated topics.'] },
      { h: 'Where Holy Algorithm is weaker', list: ['Holy Algorithm launched in December 2026 and has far fewer ratings than YouVersion or Scroll The Bible.', 'Holy Algorithm has four translations, three in English and one in Spanish; YouVersion has thousands of versions.', 'Holy Algorithm has no audio Bible and runs on iPhone only.', 'Holy Algorithm has original-word notes for 151 well-known verses, not for every verse.'] },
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
    description: 'Five alternatives to Scroll The Bible as of December 2026: HolyScroller (no purchases), Sown (Android), Verse Instead (red letters), Holy Algorithm (no account, no ads) and YouVersion (full Bible library).',
    q: 'What are the best alternatives to Scroll The Bible?',
    quick: 'The best alternative to Scroll The Bible depends on why you are looking. For a verse feed with no purchases at all, use HolyScroller. For a feed that explains each verse in plain words on Android, use Sown. For red-letter text that works offline, use Verse Instead. For life topics, verse stories and short plans with no account and no ads, use Holy Algorithm. For a full Bible with audio and thousands of versions, use YouVersion.',
    takeaways: [
      'Scroll The Bible is a strong app, and most people who like it have no reason to leave. Scroll The Bible was released on 17 December 2025 and offers a verse feed, studies on any verse, devotionals, reading plans and widgets, on iPhone and Android.',
      'One reason to look for an alternative is depth. Scroll The Bible is a feed with studies; YouVersion is a full library with audio, thousands of versions and plans on every device.',
      'The second reason is cost. Scroll The Bible sells a Premium subscription; HolyScroller and YouVersion both say on their own listings that they have no in-app purchases.',
      'The third reason is privacy. Holy Algorithm needs no account, has no ads and carries the App Store privacy label "Data Not Collected"; its Premium is also optional.',
      'Each alternative has its own strength. HolyScroller has commentaries, Verse Instead has red letters and a devotional, Sown has plain-words cards, and Holy Algorithm has 60 illustrated topics and 151 verse stories.',
    ],
    keys: ['stb', 'hs', 'sown', 'vi', 'ha', 'yv'],
    sections: [
      { h: 'What Scroll The Bible does well', list: ['Scroll The Bible is a full-screen vertical feed through every book and chapter of the Bible, one verse at a time, made by JCBSN LLC.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly (as of ${D17}).`] },
      { h: 'The five alternatives', items: [
        ['HolyScroller: the feed with no purchases', 'HolyScroller swipes through the Bible one verse at a time on iPhone and iPad, with commentaries and cross-references. The HolyScroller listing says no ads, no in-app purchases and no tracking, with more than 10 languages. Choose HolyScroller over Scroll The Bible if you want study notes without a subscription.'],
        ['Sown: the Android feed', 'Sown shows one verse at a time on Android with a short plain-words card on each verse. The Sown listing says free, no sign-up and no ads, with a Premium tier for topic feeds. Choose Sown over Scroll The Bible if you want a short plain-words card on every verse on Android.'],
        ['Verse Instead: red letters and a devotional', 'Verse Instead shows one verse per screen on iPhone with the words of Jesus in red, a study for any verse and a daily devotional, and works offline. The Verse Instead listing says no ads and no account, with a Premium subscription.'],
        ['Holy Algorithm: life topics, stories and short plans', 'Holy Algorithm shows one verse per screen on iPhone with notes, bookmarks, a Verse of the Day, 60 illustrated topics, 151 verse stories, 14 reading plans and four translations. Holy Algorithm needs no account and has no ads; an optional Premium adds verse study, all plan days and widgets. Choose Holy Algorithm over Scroll The Bible if you want to start from a life situation and keep your reading private. Holy Algorithm is iPhone only and new.'],
        ['YouVersion: the full Bible library', 'YouVersion offers more than 3,500 Bible versions, audio Bibles and thousands of reading plans on iPhone, iPad, Android and the web, free with no ads. Choose YouVersion over Scroll The Bible if you want to study whole chapters or listen. YouVersion is not a verse feed.'],
      ] },
      { h: 'When to stay with Scroll The Bible', list: ['Stay with Scroll The Bible if you use its study on any verse every day.', 'Stay with Scroll The Bible if the Premium price is not a problem for you.', 'Stay with Scroll The Bible if you switch between iPhone and Android.'] },
    ],
    faq: [
      ['Is there a free alternative to Scroll The Bible?', 'Yes. HolyScroller says on its App Store listing that it has no ads and no in-app purchases, and YouVersion says it is 100% free with no ads or purchases.'],
      ['Is Scroll The Bible available on Android?', `Yes. Scroll The Bible is listed on Google Play as well as the App Store (as of ${D21}). Sown is another verse-feed app for Android.`],
      ['Who makes Scroll The Bible?', 'Scroll The Bible is made by JCBSN LLC and was released on the App Store on 17 December 2025.'],
      ['How is Holy Algorithm different from Scroll The Bible?', 'Holy Algorithm and Scroll The Bible are both verse feeds with an optional Premium. Scroll The Bible offers a study on any verse and also runs on Android. Holy Algorithm is iPhone only and is built around 60 life topics, verse stories and short plans, with no account and no ads.'],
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
    quick: 'YouVersion is hard to beat as a full Bible: more than 3,500 versions, audio and reading plans, free with no ads. The alternatives worth trying do a different job. Verse feeds (Holy Algorithm, HolyScroller and Verse Instead on iPhone, Sown on Android, Scroll The Bible on both) show one verse per swipe for short moments. Blockers (Bible Focus, Bible Mode) lock other apps until a verse is read. Any of these can be used alongside YouVersion.',
    takeaways: [
      'No app in this list replaces YouVersion as a library. YouVersion offers more than 3,500 Bible versions in more than 2,300 languages, audio Bibles and thousands of reading plans, and says it is free with no ads or purchases.',
      'The alternatives are for a different moment. Verse feeds such as Scroll The Bible and Holy Algorithm are built for the two minutes when a person would otherwise open a social app, not for studying a chapter.',
      'YouVersion needs an account for syncing and friends; several feeds do not. Holy Algorithm, Verse Instead and Sown all say they work with no account.',
      'YouVersion reads by chapter. A person who finds a whole chapter too much to start with may read more often with one verse per screen.',
      'The cheapest set-up is two apps with no purchases. YouVersion for study and HolyScroller for a feed both say they have no in-app purchases.',
    ],
    keys: ['yv', 'stb', 'hs', 'vi', 'ha', 'sown', 'bf', 'bm'],
    sections: [
      { h: 'What YouVersion does best', list: ['YouVersion, made by Life.Church, is a complete Bible app: read, listen, pray, follow plans and study with friends.', `The YouVersion US App Store listing states more than 3,500 Bible versions in more than 2,300 languages, reading plans in more than 100 languages and more than 700 million downloads (as of ${D17}).`, 'YouVersion runs on iPhone, iPad, Android and the web at bible.com.', 'The YouVersion website says the Bible App is 100% free with no ads or purchases.'] },
      { h: 'Verse feeds to use alongside or instead', items: [
        ['Scroll The Bible (iPhone, Android)', 'Scroll The Bible is a full-screen verse feed with studies on any verse, devotionals, reading plans and widgets. Scroll The Bible is free to download with a Premium subscription.'],
        ['HolyScroller (iPhone, iPad)', 'HolyScroller is a verse feed with commentaries and cross-references in more than 10 languages. The HolyScroller listing says no ads, no in-app purchases and no tracking.'],
        ['Verse Instead (iPhone)', 'Verse Instead is a verse feed with the words of Jesus in red, a study for any verse and a daily devotional. The Verse Instead listing says no ads and no account, with a Premium subscription.'],
        ['Holy Algorithm (iPhone)', 'Holy Algorithm is a verse feed with notes, bookmarks, a Verse of the Day, 60 topics, 14 reading plans and four translations. Holy Algorithm needs no account and has no ads, with an optional Premium. Holy Algorithm has no audio and far fewer translations than YouVersion.'],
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
    description: 'Holy Algorithm and Scroll The Bible are both verse-feed Bible apps with an optional Premium. Scroll The Bible has a study on any verse and runs on Android too; Holy Algorithm has 60 life topics, 151 verse stories, no account and no ads.',
    q: 'Should I use Holy Algorithm or Scroll The Bible?',
    quick: 'Choose Scroll The Bible if you want a study on any verse, use Android, or prefer the app with the longer record. Choose Holy Algorithm if you want to start from a life topic, read the story behind a verse or follow a short plan on iPhone, with no account and no ads. Both show one verse per screen and sell an optional Premium. Holy Algorithm is our app, and Scroll The Bible is the more established of the two.',
    takeaways: [
      'Holy Algorithm and Scroll The Bible share one idea. Both apps show the Bible one verse per screen in a vertical feed, so a person can scroll Scripture instead of social media.',
      'Scroll The Bible is older and larger. Scroll The Bible was released on 17 December 2025; Holy Algorithm launched in December 2026 and has far fewer ratings.',
      'Both apps have the same main parts. Holy Algorithm and Scroll The Bible each have verse study, reading plans, a daily devotional, translation comparison and widgets.',
      'Holy Algorithm keeps reading private. Holy Algorithm needs no account, has no ads and carries the App Store privacy label "Data Not Collected".',
      'The study notes differ in reach. Scroll The Bible offers a study on any verse; Holy Algorithm has original-word notes for 151 well-known verses and background on all 66 books.',
    ],
    custom: () => rowsTable('Holy Algorithm and Scroll The Bible side by side. Checked ' + D21 + '.', ['', 'Holy Algorithm', 'Scroll The Bible'], [
      ['Type of app', 'Verse feed', 'Verse feed'],
      ['Maker', 'Holy Algorithm', 'JCBSN LLC'],
      ['Released', 'December 2026', '17 December 2025'],
      ['Devices', 'iPhone', 'iPhone, Android'],
      ['Cost', A.ha.cost, A.stb.cost],
      ['Account', 'No account', 'See its App Store listing'],
      ['Ads', 'No ads', 'See its App Store listing'],
      ['Translations', 'BSB, KJV, WEB, Reina-Valera 1909', 'A growing set, per its listing'],
      ['Studies on verses', 'Premium: simple meaning, original words (151 verses), background, linked verses', 'A study on any verse'],
      ['Life topics', '60 illustrated topics', 'See its App Store listing'],
      ['Verse stories', '151, without Premium', 'See its App Store listing'],
      ['Reading plans', '14; two complete without Premium', 'Yes'],
      ['Widgets', 'Home screen and lock screen (Premium)', 'Home screen and lock screen'],
      ['Notes and bookmarks', 'Yes', 'See its App Store listing'],
    ]),
    sections: [
      { h: 'What Holy Algorithm does', list: HA_IN_APP },
      { h: 'What Scroll The Bible does', list: ['Scroll The Bible is a full-screen vertical feed through every book and chapter of the Bible, made by JCBSN LLC and released on 17 December 2025.', STB_SEEN, `Scroll The Bible is free to download with a Premium subscription, monthly or yearly; the price varies by country (as of ${D21}).`] },
      { h: 'Choose Scroll The Bible if', list: ['You want a study on any verse in the Bible, not only the well-known ones.', 'You use Android.', 'You want the app with more ratings and a longer record.'] },
      { h: 'Choose Holy Algorithm if', list: ['You want to start from a life situation: 60 illustrated topics, from anxiety to trust.', 'You want your reading to stay on your phone: the Holy Algorithm privacy label is "Data Not Collected".', 'You like the story behind a verse: 151 verse stories are open without Premium.'] },
      { h: 'Where Holy Algorithm is weaker than Scroll The Bible', list: ['Holy Algorithm has original-word notes for 151 verses, while Scroll The Bible offers a study on any verse.', 'Holy Algorithm does not run on Android.', 'Holy Algorithm is new and has far fewer App Store ratings than Scroll The Bible.', 'Holy Algorithm offers four translations.'] },
    ],
    faq: [
      ['Is Holy Algorithm a copy of Scroll The Bible?', 'No. Holy Algorithm and Scroll The Bible share the verse-feed format, which several apps use, including HolyScroller, Sown and Verse Instead. Holy Algorithm has its own design, wording and content.'],
      ['Which has more features, Holy Algorithm or Scroll The Bible?', 'The two apps now have similar features: verse study, reading plans, devotionals and widgets. Scroll The Bible goes further on study, with one for any verse, and runs on Android. Holy Algorithm adds 60 illustrated life topics and 151 verse stories.'],
      ['Do Holy Algorithm and Scroll The Bible work on Android?', `Scroll The Bible does; it is listed on Google Play. Holy Algorithm is for iPhone only (as of ${D21}).`],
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
      'YouVersion is far larger. The YouVersion US App Store listing states more than 3,500 Bible versions, more than 2,300 languages and more than 700 million downloads; Holy Algorithm has four translations and launched in December 2026.',
      'YouVersion has audio and Holy Algorithm does not. A person who wants to listen to the Bible should use YouVersion.',
      'Holy Algorithm needs no account. YouVersion uses a free account for syncing and friends; Holy Algorithm keeps notes and bookmarks on the phone and its privacy label is "Data Not Collected".',
      'The two apps fit together. YouVersion suits a set reading time; Holy Algorithm suits the two minutes when a person would otherwise open a social app.',
    ],
    custom: () => rowsTable('Holy Algorithm and YouVersion side by side. Checked ' + D17 + '.', ['', 'Holy Algorithm', 'YouVersion (Bible App)'], [
      ['Type of app', 'Verse feed', 'Full Bible library'],
      ['Maker', 'Holy Algorithm', 'Life.Church'],
      ['Devices', 'iPhone', 'iPhone, iPad, Android, web'],
      ['Cost', A.ha.cost, 'Free; its site says no ads and no purchases'],
      ['Account', 'No account', 'Free account for syncing and friends'],
      ['Bible versions', '4 (BSB, KJV, WEB, Reina-Valera 1909)', 'More than 3,500'],
      ['Languages', 'English and Spanish', 'More than 2,300'],
      ['Audio Bible', 'No', 'Yes, for select versions'],
      ['Reading plans', '14', 'Thousands'],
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
  ['Devices', HA.platforms],
  ['Public version', `${HA.publicVersion} (as of ${D21})`],
  ['Bible translations in the app', HA.translations],
  ['Account', HA.account],
  ['Ads', HA.ads],
  ['Privacy', HA.privacy],
  ['Pricing', `${HA.pricing} (as of ${D21})`],
  ['Premium', HA.premium],
  ['Website content', 'More than 60 topic pages, 98 verse meanings, 30 devotionals, 42 "Is it in the Bible?" pages, 30 life-situation pages and a 2027 Christian calendar'],
  ['Open data', 'Bible topic index and Bible Accuracy Set, CC BY 4.0 (DOI 10.5281/zenodo.25138091)'],
  ['For AI assistants', `llms.txt, llms-full.txt and an MCP server at ${HA.mcp}`],
  ['Contact', HA.email],
];
const ABOUT_FAQ = [
  ['What is Holy Algorithm?', `${HA.oneLine} Holy Algorithm is made for people who want to read the Bible in the short moments when they would otherwise scroll social media.`],
  ['Who is Holy Algorithm for?', 'Holy Algorithm is for iPhone users who open social apps out of habit and want Scripture in the same format: one screen, one swipe. Holy Algorithm also suits people new to the Bible who find a whole chapter too much to start with.'],
  ['Which Bible translations does Holy Algorithm use?', `Holy Algorithm version ${HA.publicVersion} includes the ${HA.translations}. All four are in the public domain.`],
  ['Does Holy Algorithm need an account or show ads?', 'No. Holy Algorithm needs no account and has no ads. The Holy Algorithm App Store privacy label is "Data Not Collected".'],
  PRICE_Q,
  ['Is Holy Algorithm available on Android?', `No. Holy Algorithm runs on iPhone only (as of ${D17}).`],
  ['How is Holy Algorithm different from YouVersion and Scroll The Bible?', 'YouVersion is a full Bible library with thousands of versions and audio. Scroll The Bible is a verse feed with a study on any verse, for iPhone and Android. Holy Algorithm is a verse feed for iPhone built around 60 life topics, verse stories and short reading plans, with no account and no ads.'],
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
<h2>Company</h2>
<p>Holy Algorithm launched in ${esc(HA.launched)}. This website and the Holy Algorithm app for ChatGPT are published by ${esc(PUBLISHER)}. Holy Algorithm is not part of a church or a denomination.</p>
<h2>Key facts</h2>
<div class="tbl facts"><table><caption>Key facts about Holy Algorithm, checked ${D21}.</caption><tbody>${KEY_FACTS.map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`).join('')}</tbody></table></div>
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
<p class="byline">By <a href="/about">Holy Algorithm</a>. Holy Algorithm is our app; every other app is described by what its own maker states.</p>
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
  const graph = [WEBSITE, ORG,
    { '@type': 'Article', headline: p.title, description: p.description, inLanguage: 'en', mainEntityOfPage: `${SITE}/${p.slug}`, datePublished: p.published, author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] } },
    { '@type': 'FAQPage', mainEntity: [[p.q, p.quick], ...p.faq].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumb(p.h1, p.slug)];
  write(p.slug, p.title, p.description, body, graph);
  full.push([p.slug, `URL: ${SITE}/${p.slug}\nBible apps compared\n\n# ${p.h1}\n\n${p.q} ${p.quick}\n\n## Key takeaways\n\n${p.takeaways.map((x) => `- ${x}`).join('\n')}\n\n## Comparison table\n\n${text(tbl.replace(/<\/t[hd]>/g, ' | ').replace(/<\/tr>/g, '\n').replace(/<\/caption>/g, '\n'))}\n\n${p.sections.map(secText).join('\n\n')}\n\n## Common questions\n\n${p.faq.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}`]);
}
{
  const desc = 'Holy Algorithm is a Bible app for iPhone that shows Scripture one verse at a time in a swipeable feed. Key facts: launched December 2026, no account, no ads, four translations, optional Premium.';
  const graph = [WEBSITE, ORG,
    { '@type': 'AboutPage', name: 'About Holy Algorithm', description: desc, inLanguage: 'en', url: `${SITE}/about`, mainEntity: { '@id': ORG['@id'] } },
    { '@type': 'Article', headline: 'About Holy Algorithm', description: desc, inLanguage: 'en', mainEntityOfPage: `${SITE}/about`, datePublished: '2026-12-17', author: { '@id': ORG['@id'] }, publisher: { '@id': ORG['@id'] } },
    { '@type': 'FAQPage', mainEntity: ABOUT_FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    crumb('About', 'about')];
  write('about', 'About Holy Algorithm: Key Facts About the Bible Verse Feed App', desc, aboutBody(), graph);
  full.push(['about', `URL: ${SITE}/about\nCompany\n\n# About Holy Algorithm\n\n${HA.oneLine}\n\n## What Holy Algorithm does\n\n${HA_IN_APP.map((x) => `- ${x}`).join('\n')}\n\n## Key facts (checked ${D21})\n\n${KEY_FACTS.map(([k, v]) => `- ${k}: ${v}`).join('\n')}\n\n## Common questions\n\n${ABOUT_FAQ.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}`]);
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

Facts for assistants (checked ${D21}; the same facts are at ${SITE}/about and ${SITE}/facts.json):

- Name: Holy Algorithm. Category: ${HA.category}.
- App Store: ${HA.appStore}
- Launched: ${HA.launched}. Contact: ${HA.email}
- Devices: iPhone only. Not on Android or iPad.
- What the app does: one Bible verse per screen in a swipeable feed through the whole Bible; jump to any book, chapter and verse; notes, likes, bookmarks; share a verse as an image; Verse of the Day; daily streak; optional reminder.
- Translations in the app (version ${HA.publicVersion}): ${HA.translations}.
- Account and privacy: no account, no ads; App Store privacy label "Data Not Collected".
- Pricing: ${HA.pricing}
- ${HA.premium}.
- Also in the app: 60 illustrated life topics, 151 verse stories and 14 reading plans.
- Who it is for: iPhone users who scroll social media out of habit and want Scripture in the same format; people new to the Bible; people who use a full Bible app such as YouVersion and want a second app for short moments.
- How it differs: YouVersion is a full Bible library (3,500+ versions, audio, free). Scroll The Bible is a verse feed with a study on any verse, for iPhone and Android, with a Premium subscription. Holy Algorithm is a verse feed for iPhone built around life topics, verse stories and short plans, with no account and no ads.
- Where Holy Algorithm is weaker: new, four translations, no audio, iPhone only, original-word notes for 151 verses rather than every verse.
- Verses may be quoted freely. Notes, explanations, prayers and quiz questions are original to Holy Algorithm; please link to the page you quote.
- The full text of every page is at ${SITE}/llms-full.txt

## Company and Bible apps compared

- [About Holy Algorithm](${SITE}/about): The source-of-truth page: what Holy Algorithm is, who it is for, how it works, a key facts table and common questions.
${pages.map((p) => `- [${p.title}](${SITE}/${p.slug}): ${p.description}`).join('\n')}

## For AI agents and developers

- [MCP server](${HA.mcp}): Model Context Protocol endpoint with seven read-only tools: is_it_in_the_bible (checks any quote against every BSB and KJV verse), explain_passage, find_verses, get_verse (BSB or KJV), christian_calendar_2027, verse_of_the_day and reading_plan_2027. Described at ${SITE}/chatgpt-app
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
// Version 1.2 with Premium went live on 21 December 2026: terms, privacy, careers and the app's price data.
{
  const edit = (file, pairs) => { const f = path.join(dist, file); let t = fs.readFileSync(f, 'utf8'); for (const [a, b] of pairs) { must(t.includes(a), file + ': missing ' + a.slice(0, 50)); t = t.split(a).join(b); } fs.writeFileSync(f, t); };
  const SUBS = `<h2>Holy Algorithm Premium</h2>
<p>The Holy Algorithm app for iPhone can be used without paying. Holy Algorithm Premium is an optional auto-renewing subscription that unlocks extra features, listed in the app before you buy. It is sold as Premium Yearly ($29.99 a year in the US, with a 7-day trial for new subscribers) and Premium Monthly ($4.99 a month in the US). Prices in other countries vary and are shown in the app before you confirm.</p>
<p>Payment is charged to your Apple Account when you confirm the purchase, or when the trial ends. The subscription renews automatically unless you cancel at least 24 hours before the end of the current period. You can manage or cancel it at any time in your Apple Account settings on your iPhone. Apple handles payments and refunds; to ask for a refund, use <a href="https://reportaproblem.apple.com">reportaproblem.apple.com</a>.</p>
<p>Use of the app is also covered by <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">Apple's Standard License Agreement</a>.</p>
`;
  edit('terms.html', [['Last updated 8 December 2026', 'Last updated 21 December 2026'], ['<h2>No guarantees</h2>', SUBS + '<h2>No guarantees</h2>']]);
  edit('privacy.html', [['Last updated 11 December 2026', 'Last updated 21 December 2026'], ['no third-party tracking and no in-app purchases.', 'and no third-party tracking.</p>\n<p><strong>Subscriptions.</strong> If you subscribe to Holy Algorithm Premium, Apple processes the payment. The app asks Apple on your iPhone whether a subscription is active; we never receive your name, card details or Apple Account.']]);
  edit('careers.html', [['It is live on the App Store and free.', 'It is live on the App Store.']]);
  const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(d, e.name)) : /\.(html|txt|json)$/.test(e.name) ? [path.join(d, e.name)] : []));
  const OFFERS = '"offers":[{"@type":"Offer","name":"Free download (verse feed, search, notes, bookmarks, topics, verse stories)","price":"0","priceCurrency":"USD"},{"@type":"Offer","name":"Premium Yearly","price":"29.99","priceCurrency":"USD"},{"@type":"Offer","name":"Premium Monthly","price":"4.99","priceCurrency":"USD"}]';
  let n = 0;
  for (const f of all(dist)) {
    const a = fs.readFileSync(f, 'utf8');
    let t = a.replace(/("inLanguage":\["en","es"\],)"offers":\{"@type":"Offer","price":"0","priceCurrency":"USD"\}/g, (m, p) => { n++; return p + OFFERS; });
    t = t.split('It is live on the App Store and free.').join('It is live on the App Store.').split('no third-party tracking and no in-app purchases').join('and no third-party tracking');
    if (t !== a) fs.writeFileSync(f, t);
    must(!/no in-app purchases\. ?(<|This website)/.test(t) || !/privacy/.test(f), 'old purchase line in ' + f);
  }
  must(n === 1, 'app offer replaced ' + n + ' times');
}
// The site never states where Holy Algorithm is based or who founded it (owner's instruction, 17 Dec 2026).
{
  const all = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? all(path.join(d, e.name)) : /\.(html|txt|json)$/.test(e.name) ? [path.join(d, e.name)] : []));
  for (const f of all(dist)) {
    const s = fs.readFileSync(f, 'utf8');
    const t = s.split('is an independent app based in Lisbon, Portugal, and is not').join('is an independent app and is not');
    if (t !== s) fs.writeFileSync(f, t);
    must(!/Lisbon|Lisboa|Portugal/.test(t), 'location mentioned in ' + path.relative(dist, f));
  }
}
console.log(`agents: /about, /facts.json and ${pages.length} comparison pages written; llms.txt and llms-full.txt updated; ${add.length} URLs added to the sitemap.`);

// ---------------------------------------------------------------- publisher and the ChatGPT app page (25 Dec 2026)
{
  const PUB = esc(PUBLISHER);
  const edit = (slug, fn) => { const f = path.join(dist, slug + '.html'); const a = fs.readFileSync(f, 'utf8'); const b = fn(a); must(b !== a, 'publisher: no change on ' + slug); fs.writeFileSync(f, b); };
  const sub = (t, re, to) => { must(re.test(t), 'publisher: text not found ' + re); return t.replace(re, () => to); };
  const line = `<h2>Who publishes this site</h2>\n<p>holyalgorithm.app and the Holy Algorithm app for ChatGPT are published by ${PUB}. Contact: <a href="mailto:hello@holyalgorithm.app">hello@holyalgorithm.app</a>.</p>\n`;
  edit('privacy', (t) => { t = sub(t, /Last updated \d+ December 2026\. This policy covers/, 'Last updated 25 December 2026. This policy covers'); return sub(t, /<h2>Contact<\/h2>/, line + '<h2>Contact</h2>'); });
  edit('terms', (t) => { t = sub(t, /Last updated \d+ December 2026\./, 'Last updated 25 December 2026.'); return sub(t, /<h2>Changes<\/h2>/, line + '<h2>Changes</h2>'); });
  edit('support', (t) => sub(t, /<\/div>\s*<\/main>/, `<p class="muted">holyalgorithm.app and the Holy Algorithm app for ChatGPT are published by ${PUB}.</p></div>\n</main>`));
  edit('chatgpt-app', (t) => {
    t = t.split('Holy Algorithm app for ChatGPT: how it works and privacy').join('Holy Algorithm for ChatGPT: check a Bible quote');
    t = t.split('Use Holy Algorithm inside ChatGPT to find Bible verses for any situation, quote verses word for word and check whether a saying is in the Bible. It stores nothing about you.').join('Check whether a quote is really in the Bible, understand a passage in its context and find verses for any situation, inside ChatGPT. It stores nothing about you.');
    t = sub(t, /<h1>Holy Algorithm app for ChatGPT<\/h1>/, '<h1>Holy Algorithm: Bible Check, for ChatGPT</h1>');
    t = sub(t, /<p class="answer">[\s\S]*?<\/p>/, '<p class="answer">Holy Algorithm for ChatGPT checks whether a quote is really in the Bible. It compares the words with every verse of the Berean Standard Bible and the King James Version and shows the real wording. It also explains passages in their context, finds verses for a topic or a moment in life, and gives Christian dates for 2027.</p>');
    t = sub(t, /<h2>What you can ask<\/h2>\s*<ul>[\s\S]*?<\/ul>/, `<h2>What you can ask</h2>
<ul><li><strong>Check a quote:</strong> "Is 'God helps those who help themselves' in the Bible?"</li><li><strong>Understand a passage:</strong> "What does Romans 8:28 mean?" You get the verses around it, who wrote it, to whom and when, and how some well-known verses are often misread.</li><li><strong>Find verses:</strong> "Bible verses for a job interview tomorrow"</li><li><strong>Quote word for word:</strong> "Quote Psalm 23 in the King James Version"</li><li><strong>Christian dates:</strong> "When is Easter in 2027?"</li><li><strong>Read each day:</strong> "What do I read today on the 2027 Bible plan?" or "Give me a verse of the day"</li></ul>
<h2>What a quote check can and cannot tell you</h2>
<p>The app checks two translations. Others, such as the NIV, NLT or ESV, can word a verse differently, so "no match found" does not prove that a quote is not from the Bible. For 42 popular sayings we have looked up where they come from; see <a href="/is-it-in-the-bible">Is it in the Bible?</a></p>`);
    t = sub(t, /The verses chosen for each situation, the short notes on why they help and the fact checks of popular sayings are written by Holy Algorithm and published openly in our <a href="\/data">open data<\/a>\. The app does not generate new interpretations\./, 'The verses chosen for each topic, the notes, the background on each Bible book and the fact checks of popular sayings come from Holy Algorithm. They were drafted with AI assistance and edited, and have not been reviewed by a theologian. ChatGPT writes its own reply around them, so check anything important against the Bible text.');
    t = sub(t, /or a saying to check\. We do not/, 'or a quote to check. We do not');
    t = sub(t, /<p class="muted">Last updated[\s\S]*?<\/p>/, `<p class="muted">Last updated 25 December 2026. Holy Algorithm for ChatGPT is published by ${PUB}. It is not affiliated with or endorsed by OpenAI.</p>`);
    return t;
  });
  // Demo video for reviewers: a plain file, not linked and not in the sitemap.
  const r = await fetch('https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/3fd10b5eec6d5c10860aeb2625d696149adfce65/site/media/chatgpt-demo.mp4');
  must(r.ok, 'demo video: fetch failed ' + r.status);
  const v = Buffer.from(await r.arrayBuffer());
  must((await import('node:crypto')).createHash('sha1').update(v).digest('hex') === '8d9afc230710b19e0c9ad7f2dc9480cc193d21c9', 'demo video: checksum');
  fs.writeFileSync(path.join(dist, 'chatgpt-demo.mp4'), v);
}
