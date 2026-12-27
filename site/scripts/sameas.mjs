// Runs last. 1) Adds Holy Algorithm's profiles on other sites to the organisation's sameAs on the home page.
// 2) AEO/SEO audit fixes (13 Dec 2026) on every page: Article author and datePublished, one BreadcrumbList,
//    shorter titles, and extra internal links to the least-linked topic pages.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
const dist = path.join(path.dirname(path.dirname(fileURLToPath(import.meta.url))), 'dist');
// Agent-readiness step (17 Dec 2026): /about, key facts, comparison pages, llms.txt. Pinned and checksum-checked.
{
  const r = await fetch('https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/8936b5ddc65a1ceb127717a32ad8fc40e3f25d68/site/scripts/agents.mjs');
  if (!r.ok) throw new Error('agents: fetch failed ' + r.status);
  const buf = Buffer.from(await r.arrayBuffer());
  const h = createHash('sha1').update(buf).digest('hex');
  if (h !== '946574cfd2e32c56d0b19d35514ee94e0c11cf3a') throw new Error('agents: checksum is ' + h);
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), 'agents-impl.mjs');
  fs.writeFileSync(f, buf);
  await import('./agents-impl.mjs');
}
const file = path.join(dist, 'index.html');
const OLD = '"sameAs":["https://apps.apple.com/app/holy-algorithm/id6845108360"]';
const NEW = '"sameAs":["https://apps.apple.com/app/holy-algorithm/id6845108360","https://www.producthunt.com/products/holy-algorithm","https://www.crunchbase.com/organization/holy-algorithm","https://github.com/azyryaev-ux/bible-verse-topics","https://doi.org/10.5281/zenodo.25138091","https://huggingface.co/datasets/alexanderselavy40/holy-algorithm-bible-topics","https://www.pinterest.com/holyalgorithm/","https://www.wikidata.org/wiki/Q142572445"]';
const s0 = fs.readFileSync(file, 'utf8');
if (s0.split(OLD).length !== 2) throw new Error('sameas: expected exactly one sameAs on the home page');
fs.writeFileSync(file, s0.replace(OLD, NEW));
// All-topics hub at /topics; the homepage keeps 12 popular topics and links to it (14 Dec 2026).
{
  const root = path.dirname(dist); const SITE = 'https://holyalgorithm.app'; const org = { '@type': 'Organization', name: 'Holy Algorithm', url: SITE + '/' };
  const idxF = path.join(root, 'dist', 'index.html');
  let home = fs.readFileSync(idxF, 'utf8');
  const start = home.indexOf('<section class="section" id="topics">');
  const stop = start < 0 ? -1 : home.indexOf('</section>', start);
  if (start < 0 || stop < 0) throw new Error('topics: homepage section not found');
  const sec = home.slice(start, stop);
  const groups = [...sec.matchAll(/<p class="group-title">([^<]*)<\/p><ul class="grid">([\s\S]*?)<\/ul>/g)].map((m) => ({ title: m[1], items: [...m[2].matchAll(/<li><a href="([^"]+)">([^<]*)<\/a><\/li>/g)].map((x) => ({ href: x[1], label: x[2] })) }));
  const topicGroup = groups.find((g) => g.title === 'Verses by topic');
  if (!topicGroup || topicGroup.items.length < 40) throw new Error('topics: topic group missing');
  const T = Object.fromEntries(topicGroup.items.map((x) => [x.href.replace('/bible-verses-about-', ''), x]));
  const SUB = [
    ['Feelings and hard days', ['anxiety', 'fear', 'stress', 'overthinking', 'depression', 'loneliness', 'anger', 'grief', 'comfort', 'heartbreak', 'rejection', 'doubt', 'feeling-lost', 'jealousy', 'joy', 'peace', 'hope', 'encouragement', 'strength', 'courage']],
    ['Who you are', ['confidence', 'self-worth', 'identity', 'body-image', 'comparison', 'purpose']],
    ['Love and relationships', ['love', 'marriage', 'family', 'parents', 'friendship', 'dating', 'being-single', 'finding-love', 'lust', 'kindness', 'forgiveness', 'judging-others']],
    ['Faith and character', ['faith', 'prayer', 'grace', 'trusting-god', 'wisdom', 'humility', 'patience', 'thankfulness', 'temptation', 'lying', 'healing']],
    ['Everyday life', ['money', 'school', 'future', 'social-media', 'peer-pressure', 'bullying', 'drinking-alcohol', 'tattoos', 'pets', 'dreams']],
    ['Seasons', ['christmas', 'new-year']],
  ];
  const used = new Set(SUB.flatMap(([, k]) => k));
  const rest = Object.keys(T).filter((k) => !used.has(k));
  if (rest.length) SUB.push(['More topics', rest]);
  const li = (x) => `<li><a href="${x.href}">${x.label}</a></li>`;
  const block = (title, items, id) => `<h2${id ? ` id="${id}"` : ''}>${title}</h2><ul class="grid">${items.map(li).join('')}</ul>`;
  const topicHtml = SUB.map(([t, keys]) => `<p class="group-title">${t}</p><ul class="grid">${keys.filter((k) => T[k]).map((k) => li(T[k])).join('')}</ul>`).join('\n');
  const others = groups.filter((g) => g !== topicGroup);
  const ids = { 'Tools': 'tools', 'Is it in the Bible?': 'is-it-in-the-bible', "Bible verses for life's moments": 'life-moments', 'Christian calendar 2027': 'calendar-2027', 'Verses and chapters': 'verses-and-chapters', 'Prayers': 'prayers', 'Bible apps compared': 'compared', 'En español': 'espanol' };
  const order = ["Bible verses for life's moments", 'Is it in the Bible?', 'Verses and chapters', 'Prayers', 'Christian calendar 2027', 'Tools', 'Bible apps compared', 'En español'];
  others.sort((a, b) => (order.indexOf(a.title) + 99) % 99 - (order.indexOf(b.title) + 99) % 99);
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  // Build /topics from the privacy page shell.
  let t = fs.readFileSync(path.join(root, 'dist', 'privacy.html'), 'utf8');
  const oldTitle = t.match(/<title>([^<]*)<\/title>/)[1];
  const oldDesc = t.match(/<meta name="description" content="([^"]*)"/)[1];
  const title = 'All Bible topics: verses for every feeling and situation';
  const desc = `Every Bible topic on Holy Algorithm in one place: verses about ${topicGroup.items.length} topics, verses for life's moments, "Is it in the Bible?" fact checks, chapters and prayers.`;
  t = t.split(oldTitle).join(title).split(oldDesc).join(desc).split(SITE + '/privacy').join(SITE + '/topics');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'CollectionPage', name: title, description: desc, url: SITE + '/topics', publisher: org, datePublished: '2026-12-14', hasPart: topicGroup.items.map((x) => ({ '@type': 'WebPage', name: x.label.replace(/^Verses/, 'Bible verses'), url: SITE + x.href })) },
    { '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: SITE + '/' }, { '@type': 'ListItem', position: 2, name: 'All topics', item: SITE + '/topics' }] } ] };
  t = t.replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, () => `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  t = t.replace(/<main>[\s\S]*?<\/main>/, () => `<main>
<div class="wrap wide">
<header class="page-head"><nav class="crumbs" aria-label="Breadcrumb"><a href="/">Home</a> / All topics</nav><p class="eyebrow">Start reading</p><h1>All Bible topics</h1></header>
<p class="answer">Every page on Holy Algorithm in one place: Bible verses for ${topicGroup.items.length} topics, verses for ${(groups.find((g) => g.title === "Bible verses for life's moments") || { items: [] }).items.length} of life's moments, fact checks of popular sayings, chapters, prayers and more. Pick what you are going through and start reading.</p>
<h2 id="verses-by-topic">Bible verses by topic</h2>
${topicHtml}
${others.map((g) => block(g.title, g.items, ids[g.title])).join('\n')}
</div>
</main>`);
  fs.writeFileSync(path.join(root, 'dist', 'topics.html'), t);
  // Homepage: a few items per group, each with a link to its full list, plus a button to /topics.
  const POP = ['anxiety', 'strength', 'hope', 'fear', 'grief', 'love', 'peace', 'faith'].filter((k) => T[k]);
  const HUB = { 'Is it in the Bible?': ['/is-it-in-the-bible', 'See all 42 sayings checked'], "Bible verses for life's moments": ['/bible-verses-for-every-situation', "See all of life's moments"], 'Christian calendar 2027': ['/christian-calendar-2027', 'See the full Christian calendar 2027'] };
  const homeGroups = [];
  const cap = (x) => x.charAt(0).toUpperCase() + x.slice(1);
  const short = (title, label) => {
    let l = label.replace(/&quot;/g, '"');
    if (title === 'Popular topics') l = cap(l.replace(/^Verses about (the )?/, ''));
    else if (title === "Bible verses for life's moments") l = cap(l.replace(/^Bible Verses for (a |an |the )?/i, '').toLowerCase());
    else if (title === 'Is it in the Bible?') { const m = l.match(/"([^"]+)"/); if (m) l = `“${m[1]}”`; }
    return l.replace(/"([^"]*)"/g, '“$1”');
  };
  const row = (title, items, more) => `<p class="group-title">${title}</p><ul class="grid">${items.map((x) => li({ href: x.href, label: short(title, x.label) })).join('')}</ul>${more ? `<p class="see-all"><a href="${more.href}">${more.label} <span aria-hidden="true">→</span></a></p>` : ''}`;
  homeGroups.push(row('Popular topics', POP.map((k) => T[k]), { href: '/topics#verses-by-topic', label: `See all ${topicGroup.items.length} topics` }));
  for (const title of ["Bible verses for life's moments", 'Is it in the Bible?', 'Christian calendar 2027', 'Tools']) {
    const g = groups.find((x) => x.title === title); if (!g) continue;
    const hub = HUB[title] && fs.existsSync(path.join(root, 'dist', HUB[title][0].slice(1) + '.html')) ? { href: HUB[title][0], label: HUB[title][1] } : null;
    const PICK = { 'Christian calendar 2027': ['/when-is-easter-2027', '/lent-2027', '/bible-reading-plan-2027'], "Bible verses for life's moments": ['/bible-verses-for-job-interview', '/bible-verses-for-surgery', '/bible-verses-for-exams', '/bible-verses-for-wedding-day'] };
    const rest = g.items.filter((x) => !hub || x.href !== hub.href);
    let items = PICK[title] ? PICK[title].map((h) => rest.find((x) => x.href === h)).filter(Boolean) : rest.slice(0, 4);
    if (items.length < 3) items = rest.slice(0, 4);
    if (title === 'Tools') items = rest.slice(0, 3);
    const more = hub || (title === 'Tools' ? null : { href: '/topics#' + ids[title], label: 'See all' });
    homeGroups.push(row(title, items, more));
  }
  const newSec = `<section class="section" id="topics"><div class="wrap wide">
  <p class="eyebrow">Start reading</p>
  <h2 style="margin-top:0">Browse by topic</h2>
  ${homeGroups.join('\n  ')}
  <p><a class="btn" href="/topics">See all ${total} topics and pages</a></p>
</div>`;
  home = home.slice(0, start) + newSec + home.slice(stop);
  // Hero: Apple-style badge, trust line; closing: no price wording (14 Dec 2026).
  const APP = 'https://apps.apple.com/app/holy-algorithm/id6845108360';
  const APPLE = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.9-.8-3.1-.8c-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.4 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.1.8c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.7-1-2.7-4.1zM14.1 5.9c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z"/></svg>';
  const badge = `<a class="appstore" href="${APP}" aria-label="Download Holy Algorithm on the App Store">${APPLE}<span><small>Download on the</small>App Store</span></a>`;
  const btnRe = /<a class="btn" href="https:\/\/apps\.apple\.com\/app\/holy-algorithm\/id6845108360">[\s\S]*?Download on the App Store<\/a>/g;
  const nBtn = (home.match(btnRe) || []).length;
  if (nBtn < 1) throw new Error('ui: App Store buttons not found');
  home = home.replace(btnRe, () => badge);
  const trust = '<ul class="trust"><li>No ads</li><li>No account</li><li>Works offline</li><li>BSB, KJV and WEB</li></ul>';
  home = home.replace(/(<div class="cta-row" id="app">[\s\S]*?<\/div>)/, (m) => m + '\n    ' + trust);
  home = home.split('<p class="lede">Free to read here. Free on your iPhone.</p>').join('<p class="lede">One verse at a time, in the feed you already open.</p>');
  // Design pass 2 (14 Dec 2026): verse-card gallery, topic icons, moving hero phone.
  const PINS = [{"img": "pin-01.webp", "title": "Bible Verses About Christmas: Isaiah 9:6", "link": "https://holyalgorithm.app/bible-verses-about-christmas", "alt": "Isaiah 9:6: For unto us a child is born, unto us a son is given, and the government will be upon His shoulders. And He will be called Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace."}, {"img": "pin-02.webp", "title": "Is \"God helps those who help themselves\" in the Bible?", "link": "https://holyalgorithm.app/is-god-helps-those-who-help-themselves-in-the-bible", "alt": "Is \"God helps those who help themselves\" in the Bible? No. Closest verse: Romans 5:6."}, {"img": "pin-04.webp", "title": "6 Bible verses for anxiety", "link": "https://holyalgorithm.app/bible-verses-about-anxiety", "alt": "6 Bible verses for anxiety: Philippians 4:6-7, 1 Peter 5:7, Matthew 6:25-27, Matthew 6:34, Psalm 94:19, Isaiah 41:10"}, {"img": "pin-08.webp", "title": "Bible Verses About Loneliness: Deuteronomy 31:6", "link": "https://holyalgorithm.app/bible-verses-about-loneliness", "alt": "Deuteronomy 31:6: Be strong and courageous; do not be afraid or terrified of them, for it is the LORD your God who goes with you; He will never leave you nor forsake you.”"}, {"img": "pin-13.webp", "title": "Bible Verses About the New Year: Revelation 21:5", "link": "https://holyalgorithm.app/bible-verses-about-new-year", "alt": "Revelation 21:5: And the One seated on the throne said, “Behold, I make all things new.” Then He said, “Write this down, for these words are faithful and true.”"}, {"img": "pin-20.webp", "title": "Bible Verses About Overthinking: Philippians 4:8", "link": "https://holyalgorithm.app/bible-verses-about-overthinking", "alt": "Philippians 4:8: Finally, brothers, whatever is true, whatever is honorable, whatever is right, whatever is pure, whatever is lovely, whatever is admirable—if anything is excellent or praiseworthy—think on these things."}, {"img": "pin-22.webp", "title": "Bible Verses About Depression: Psalm 34:17-18", "link": "https://holyalgorithm.app/bible-verses-about-depression", "alt": "Psalm 34:17-18: The righteous cry out, and the LORD hears; He delivers them from all their troubles. The LORD is near to the brokenhearted; He saves the contrite in spirit."}, {"img": "pin-23.webp", "title": "Bible Verses About Self-Worth: Psalm 139:14", "link": "https://holyalgorithm.app/bible-verses-about-self-worth", "alt": "Psalm 139:14: I praise You, for I am fearfully and wonderfully made. Marvelous are Your works, and I know this very well."}, {"img": "pin-26.webp", "title": "6 Bible verses for stress", "link": "https://holyalgorithm.app/bible-verses-about-stress", "alt": "6 Bible verses for stress: Matthew 11:28-30, Psalm 55:22, 1 Peter 5:7, Philippians 4:6-7, John 14:27, Isaiah 26:3"}, {"img": "pin-27.webp", "title": "Bible Verses About Identity: 2 Corinthians 5:17", "link": "https://holyalgorithm.app/bible-verses-about-identity", "alt": "2 Corinthians 5:17: Therefore if anyone is in Christ, he is a new creation. The old has passed away. Behold, the new has come!"}, {"img": "pin-28.webp", "title": "Bible Verses About Fear: Isaiah 41:10", "link": "https://holyalgorithm.app/bible-verses-about-fear", "alt": "Isaiah 41:10: Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My right hand of righteousness."}, {"img": "pin-30.webp", "title": "Bible Verses About Hope: Romans 15:13", "link": "https://holyalgorithm.app/bible-verses-about-hope", "alt": "Romans 15:13: Now may the God of hope fill you with all joy and peace as you believe in Him, so that you may overflow with hope by the power of the Holy Spirit."}];
  const CDN = 'https://cdn.jsdelivr.net/gh/azyryaev-ux/bible-verse-topics@a3cd6b87af6362dbbcf62ce9a42b13a99135e015/pins/thumbs/';
  const esc = (x) => x.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const gallery = `<section class="section band" id="shared"><div class="wrap wide">
  <p class="eyebrow">Verse cards</p>
  <h2 style="margin-top:0">Verses people are sharing</h2>
  <p class="band-lede">Every verse in Holy Algorithm can be shared as an image like these. Tap one to read more verses on the topic.</p>
  <ul class="pins" role="list">${PINS.map((p) => `<li><a href="${p.link.replace('https://holyalgorithm.app', '')}"><img src="${CDN}${p.img}" width="360" height="540" loading="lazy" decoding="async" alt="${esc(p.alt)}"><span>${esc(p.title)}</span></a></li>`).join('')}</ul>
</div></section>
`;
  if (!home.includes('<section class="section" id="topics">')) throw new Error('ui: topics section missing for gallery');
  home = home.replace('<section class="section" id="topics">', () => gallery + '<section class="section" id="topics">');
  const ICON = {
    anxiety: '<path d="M4 9c3-3 6 3 9 0s5-3 7 0M4 15c3-3 6 3 9 0s5-3 7 0"/>',
    strength: '<path d="M3 19l6-10 4 6 3-4 5 8z"/>',
    hope: '<path d="M4 17h16M7 17a5 5 0 0 1 10 0M12 7V4M5.6 10.6 3.5 8.5M18.4 10.6l2.1-2.1"/>',
    fear: '<path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/>',
    grief: '<path d="M9 21h6M10 21V11h4v10M12 8c-1.5-1.5-1.5-3 0-5 1.5 2 1.5 3.5 0 5z"/>',
    love: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
    peace: '<path d="M5 19c0-8 6-13 14-14-1 8-6 14-14 14zM5 19l7-7"/>',
    faith: '<path d="M12 3v18M7 8h10"/>',
  };
  {
    const ts = home.indexOf('<section class="section" id="topics">');
    let sec2 = home.slice(ts);
    for (const [k, p] of Object.entries(ICON)) {
      sec2 = sec2.replace(`<li><a href="/bible-verses-about-${k}">`, () => `<li><a class="has-icon" href="/bible-verses-about-${k}"><svg class="ti" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`);
    }
    home = home.slice(0, ts) + sec2;
  }
  // Reading tree preview (14 Dec 2026): coming-soon section before the verse-card gallery. Video loads only when scrolled into view.
  {
    const TM = 'https://cdn.jsdelivr.net/gh/azyryaev-ux/bible-verse-topics@8cc4c5f32684ad245e3b4d0a7f370ac5a0f46971/site/media/';
    const tree = `<section class="section tree" id="tree"><div class="wrap wide tree-grid">
  <div class="tree-copy">
    <p class="eyebrow"><span class="soon">Coming soon</span></p>
    <h2>Watch your reading progress grow.</h2>
    <p class="tree-lede">Your reading becomes a living tree. Each of the 66 books is a branch, every chapter you read grows its leaves, and a finished book bears gold fruit.</p>
    <ul class="tree-facts" role="list">
      <li><b>66</b><span>branches, one for each book</span></li>
      <li><b>1,189</b><span>chapters, each one a leaf</span></li>
      <li><b>Gold</b><span>fruit when you finish a book</span></li>
    </ul>
    <p class="tree-note">Coming in a future update to Holy Algorithm for iPhone.</p>
    <div class="tree-cta">${badge}</div>
  </div>
  <figure class="tree-media">
    <video class="tree-video" muted loop playsinline preload="none" width="720" height="900" poster="${TM}tree-poster.webp" aria-label="A bare tree grows leaves and gold fruit as all 66 books of the Bible are read" data-src="${TM}tree-grow.mp4"></video>
    <figcaption>Preview of the reading tree, still in development.</figcaption>
  </figure>
</div></section>
`;
    const gAnchor = '<section class="section band" id="shared">';
    if (!home.includes(gAnchor)) throw new Error('ui: gallery anchor missing for tree section');
    home = home.replace(gAnchor, () => tree + gAnchor);
    const treeJs = `<script>(function(){var v=document.querySelector('.tree-video');if(!v)return;var rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;if(rm||!('IntersectionObserver' in window))return;var on=false;new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){if(!on){v.src=v.dataset.src;on=true}var p=v.play();if(p&&p.catch)p.catch(function(){})}else if(on){v.pause()}})},{rootMargin:'200px 0px'}).observe(v)})()</script>`;
    home = home.replace('</body>', () => treeJs + '\n</body>');
  }
  const phoneJs = `<script>(function(){var f=document.querySelector('.phone .feed');if(!f||!window.matchMedia||matchMedia('(prefers-reduced-motion: reduce)').matches)return;var stop=false,vis=true;['pointerdown','wheel','touchstart','keydown','focus'].forEach(function(e){f.addEventListener(e,function(){stop=true},{passive:true})});if('IntersectionObserver' in window)new IntersectionObserver(function(x){vis=x[0].isIntersecting}).observe(f);setInterval(function(){if(stop||!vis||document.hidden)return;var h=f.clientHeight,n=Math.round(f.scrollTop/h)+1;if(n*h>=f.scrollHeight-2)n=0;f.scrollTo({top:n*h,behavior:'smooth'})},3800)})()</script>`;
  home = home.replace('</body>', () => phoneJs + '\n</body>');
  fs.writeFileSync(idxF, home);
  // Sitemap and footer.
  const smf = path.join(root, 'dist', 'sitemap.xml');
  const sm = fs.readFileSync(smf, 'utf8');
  if (!sm.includes('/topics<')) fs.writeFileSync(smf, sm.replace('</urlset>', `  <url><loc>${SITE}/topics</loc><lastmod>2026-12-14</lastmod><priority>0.9</priority></url>\n</urlset>`));
  console.log(`topics: /topics lists ${total} links; homepage section trimmed.`);
}

const UI_CSS = [
  '.updated{margin:.15rem 0 1.4rem;font:500 .82rem var(--sans);color:var(--muted)}',
  '.tree{overflow:hidden}',
  '.tree-grid{display:grid;gap:2.5rem;align-items:center}',
  '@media (min-width:860px){.tree-grid{grid-template-columns:minmax(0,1.05fr) minmax(0,.95fr);gap:4rem}}',
  '.tree .soon{display:inline-block;border:1px solid var(--accent);color:var(--accent-text);border-radius:999px;padding:.28rem .8rem;font-size:.72rem;letter-spacing:.14em;text-transform:uppercase}',
  '.tree h2{font-size:clamp(2.2rem,4.6vw,3.6rem);line-height:1.04;margin:.6rem 0 1rem;letter-spacing:-.01em}',
  '.tree-lede{font-size:1.15rem;line-height:1.55;color:var(--muted);max-width:32rem;margin:0 0 1.75rem}',
  '.tree-facts{list-style:none;padding:0;margin:0 0 1.5rem;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:.75rem;max-width:32rem}',
  '.tree-facts li{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:1rem .9rem}',
  '.tree-facts b{display:block;font:600 1.5rem/1.1 var(--serif);color:var(--accent-text)}',
  '.tree-facts span{display:block;margin-top:.35rem;font-size:.82rem;line-height:1.35;color:var(--muted)}',
  '.tree-note{font-size:.9rem;color:var(--muted);margin:0 0 1.25rem}',
  '.tree-media{margin:0;justify-self:center;width:100%;max-width:30rem}',
  '.tree-video{display:block;width:100%;height:auto;aspect-ratio:4/5;object-fit:cover;border-radius:28px;background:#cfe0ea;box-shadow:0 2px 6px rgba(43,38,32,.08),0 30px 60px -20px rgba(43,38,32,.35)}',
  '.tree-media figcaption{margin-top:.75rem;text-align:center;font-size:.8rem;color:var(--muted)}',
  '@media (max-width:520px){.tree-facts{grid-template-columns:1fr}.tree-facts li{display:flex;align-items:baseline;gap:.6rem;padding:.75rem 1rem}.tree-facts span{margin:0}}',
  '.nav-cta{background:var(--ink);color:var(--bg)!important;padding:.4rem .9rem;border-radius:999px;font-weight:600;font-size:.9rem;white-space:nowrap}',
  '.nav-cta:hover{filter:brightness(1.15)}',
  '.appstore{display:inline-flex;align-items:center;gap:.6rem;min-height:3.1rem;padding:.45rem 1.25rem .45rem 1rem;border-radius:12px;background:#000;color:#fff;text-decoration:none;font:600 1.3rem/1 var(--sans);letter-spacing:-.01em;border:1px solid #000;flex:none}',
  '.appstore svg{width:1.7rem;height:1.7rem}',
  '.appstore span{display:flex;flex-direction:column;gap:.15rem}',
  '.appstore small{font-size:.68rem;font-weight:500;letter-spacing:.01em}',
  '.appstore:hover{filter:brightness(1.3)}',
  '@media (prefers-color-scheme:dark){.appstore{border-color:#a6a6a6}.nav-cta{background:var(--accent);color:#2B2620!important}}',
  '.trust{display:flex;flex-wrap:wrap;gap:.4rem 1.1rem;list-style:none;padding:0;margin:1.1rem 0 0;color:var(--muted);font-size:.9rem}',
  '.trust li::before{content:"\\2713";color:var(--accent-text);margin-right:.4rem;font-weight:700}',
  '.see-all{margin:-.4rem 0 1.6rem}',
  '.see-all a{color:var(--accent-text);font-weight:600;text-decoration:none}',
  '.see-all a:hover{text-decoration:underline}',
  '#ck{left:0!important;right:0!important;bottom:0!important;max-width:none!important;border-radius:0!important;padding:8px 16px!important;font-size:13px!important;justify-content:center;gap:8px 12px!important;box-shadow:0 -4px 16px rgba(0,0,0,.18)!important}',
  '#ck span{flex:0 1 auto!important}',
  '.wordmark span{white-space:nowrap}',
  '@media (max-width:40rem){.nav a:not(.nav-cta){display:none}#ck{font-size:12.5px!important;padding:8px 12px!important}#ck span{flex:1 1 60%!important}}',
  '#ck button{min-height:34px!important;padding:0 12px!important}',
  'html,body{overflow-x:clip}',
  '.wrap.wide{width:min(100% - 3rem,80rem)}',
  '@media (min-width:90rem){.hero{gap:4rem}}',
  '.hero{position:relative;isolation:isolate}',
  '.hero::before{content:"";position:absolute;z-index:-1;right:-6%;top:8%;width:min(620px,90vw);aspect-ratio:1;background:radial-gradient(circle,color-mix(in srgb,var(--accent) 32%,transparent),transparent 62%);filter:blur(6px);pointer-events:none}',
  '@media (max-width:56rem){.hero::before{right:-30%;top:45%}}',
  'body{background-image:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27160%27 height=%27160%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%27.9%27 numOctaves=%272%27 stitchTiles=%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%27.035%27/%3E%3C/svg%3E")}',
  '.eyebrow{color:var(--muted)}',
  '.hero .eyebrow{color:var(--accent-text)}',
  '.grid a::after{color:var(--muted);transition:transform .15s ease,color .15s ease}',
  '.grid a{transition:transform .15s ease,box-shadow .15s ease,border-color .15s ease}',
  '.grid a:hover{transform:translateY(-2px);box-shadow:var(--shadow)}',
  '.grid a:hover::after{color:var(--accent-text);transform:translateX(3px)}',
  '.grid a.has-icon{justify-content:flex-start}',
  '.grid a.has-icon::after{margin-left:auto}',
  '.ti{width:1.3rem;height:1.3rem;flex:none;color:var(--accent-text)}',
  '.steps li{transition:transform .15s ease,box-shadow .15s ease}',
  '.steps li:hover{transform:translateY(-2px);box-shadow:var(--shadow)}',
  '@media (min-width:56rem){.section{padding:4.5rem 0}.closing{padding:6rem 0}}',
  '.lede{max-width:34rem}',
  '.band{background:#211C16;color:#F3ECDD}',
  '.band .eyebrow{color:#C9BBA3}',
  '.band h2{color:#F6F1E7}',
  '.band-lede{color:#C9BBA3;max-width:36rem;margin:.25rem 0 1.5rem}',
  '.pins{-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent);display:flex;gap:1rem;overflow-x:auto;scroll-snap-type:x mandatory;padding:0 0 1rem;margin:0;list-style:none;scrollbar-width:thin}',
  '.pins li{flex:0 0 auto;width:min(46vw,13.5rem);scroll-snap-align:start}',
  '.pins a{display:block;text-decoration:none;color:#E8DFCE}',
  '.pins img{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:transform .2s ease}',
  '.pins a:hover img{transform:translateY(-4px) rotate(-.5deg)}',
  '.pins span{display:block;font-size:.85rem;line-height:1.35;margin-top:.6rem}',
  '.reveal{opacity:0;transform:translateY(14px);transition:opacity .6s ease,transform .6s ease}',
  '.reveal.in{opacity:1;transform:none}',
  '@media (prefers-reduced-motion:reduce){.reveal{opacity:1;transform:none;transition:none}.grid a,.steps li,.pins img{transition:none}}',
  '.mcta{position:fixed;left:0;right:0;bottom:0;z-index:55;display:none;align-items:center;justify-content:space-between;gap:.75rem;padding:.6rem 1rem calc(.6rem + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top:1px solid var(--line);font-size:.9rem;transform:translateY(100%);transition:transform .25s ease}',
  '.mcta.on{transform:none}',
  '.mcta strong{font-family:var(--serif);font-size:1.05rem;font-weight:600}',
  '.mcta .appstore{min-height:2.6rem;font-size:1.05rem;padding:.35rem .9rem .35rem .75rem}',
  '.mcta .appstore svg{width:1.35rem;height:1.35rem}',
  '@media (max-width:40rem){.mcta{display:flex}}',
  '.site-footer{background:#1C1813;color:#B9AD99;border-top:0;margin-top:0;padding:3.5rem 0 7rem}',
  '.site-footer a{color:#E8DFCE;text-decoration:none}',
  '.site-footer a:hover{color:#E0BC6E}',
  '.foot-grid{display:grid;gap:2rem;grid-template-columns:repeat(auto-fit,minmax(11rem,1fr));margin-bottom:2rem}',
  '.foot-brand .wordmark{color:#F6F1E7;display:inline-flex;align-items:center;gap:.5rem;font-family:var(--serif);font-size:1.25rem}',
  '.foot-brand .wordmark svg{width:2rem;height:2rem}',
  '.foot-brand p{margin:.75rem 0 1rem;max-width:17rem}',
  '.foot-col h3{font:600 .75rem var(--sans);letter-spacing:.12em;text-transform:uppercase;color:#8F8471;margin:0 0 .8rem}',
  '.foot-col ul{list-style:none;padding:0;margin:0;display:grid;gap:.5rem}',
  '.foot-legal{border-top:1px solid rgba(243,236,221,.12);padding-top:1.25rem;font-size:.82rem}',
  '.foot-legal p{margin:.3rem 0}',
].join('');
const APPURL = 'https://apps.apple.com/app/holy-algorithm/id6845108360';
const APPLE_SVG = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.4 12.7c0-2.3 1.9-3.4 2-3.5-1.1-1.6-2.8-1.8-3.4-1.8-1.4-.1-2.8.9-3.5.9s-1.9-.8-3.1-.8c-1.6 0-3.1.9-3.9 2.4-1.7 2.9-.4 7.2 1.2 9.5.8 1.2 1.7 2.4 3 2.4 1.2 0 1.7-.8 3.1-.8s1.9.8 3.1.8c1.3 0 2.1-1.2 2.9-2.3.9-1.3 1.3-2.6 1.3-2.7-.1 0-2.7-1-2.7-4.1zM14.1 5.9c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.4-.6.7-1.1 1.8-1 2.9 1.1.1 2.1-.5 2.8-1.3z"/></svg>';
const BADGE = `<a class="appstore" href="${APPURL}" aria-label="Download Holy Algorithm on the App Store">${APPLE_SVG}<span><small>Download on the</small>App Store</span></a>`;
const LOGO = '<svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="#F6F1E7"/><ellipse cx="16" cy="9.5" rx="7" ry="2.6" fill="none" stroke="#B8924A" stroke-width="1.8"/><path d="M9 16.5h14M9 21h14M9 25.5h9" stroke="#2B2620" stroke-width="2" stroke-linecap="round"/></svg>';
const col = (t, links) => `<div class="foot-col"><h3>${t}</h3><ul>${links.map(([h, l]) => `<li><a href="${h}">${l}</a></li>`).join('')}</ul></div>`;
const FOOT = `<footer class="site-footer"><div class="wrap wide">
  <div class="foot-grid">
    <div class="foot-brand"><a class="wordmark" href="/">${LOGO}<span>Holy Algorithm</span></a><p>Scripture in the feed you already scroll. One verse at a time.</p>${BADGE}</div>
    ${col('Read', [['/topics', 'All topics'], ['/random-bible-verse', 'Random Bible verse'], ['/verse-of-the-day', 'Verse of the day'], ['/bible-quiz', 'Bible quiz'], ['/verse-meanings', 'Verse meanings'], ['/devotionals', 'Devotionals'], ['/es/versiculos-de-la-biblia', 'Español']])}
    ${col('Company', [['/about', 'About'], ['/careers', 'Careers'], ['/data', 'Open data'], ['/chatgpt-app', 'Holy Algorithm for ChatGPT'], ['/support', 'Support'], ['/privacy', 'Privacy'], ['/terms', 'Terms']])}
    ${col('Follow', [['https://www.pinterest.com/holyalgorithm/', 'Pinterest'], ['https://www.producthunt.com/products/holy-algorithm', 'Product Hunt'], ['https://github.com/azyryaev-ux/bible-verse-topics', 'GitHub']])}
  </div>
  <div class="foot-legal">`;
const MCTA = `<div class="mcta" aria-hidden="true"><strong>Holy Algorithm</strong>${BADGE.replace('<a ', '<a tabindex="-1" ')}</div>
<script>(function(){var m=document.querySelector('.mcta');if(!m)return;function ck(){var c=document.getElementById('ck');return c&&!c.hidden&&c.style.display!=='none'}function u(){var on=window.scrollY>520&&!ck();m.classList.toggle('on',on);m.setAttribute('aria-hidden',on?'false':'true')}addEventListener('scroll',u,{passive:true});document.addEventListener('click',function(){setTimeout(u,50)});u();if(!('IntersectionObserver' in window)||(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches))return;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{rootMargin:'0px 0px -8% 0px'});document.querySelectorAll('main .section, main .closing, main .wrap > h2').forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){el.classList.add('reveal');io.observe(el)}})})()</script>`;
const ORG = { '@type': 'Organization', name: 'Holy Algorithm', url: 'https://holyalgorithm.app/' };
const T3 = ['christmas', 'new-year', 'overthinking', 'tattoos', 'drinking-alcohol', 'jealousy', 'lying', 'kindness', 'pets', 'dreams', 'finding-love', 'self-worth', 'social-media', 'comparison', 'identity', 'depression', 'stress', 'school', 'future', 'purpose', 'peer-pressure', 'bullying', 'heartbreak', 'dating', 'being-single', 'lust', 'parents', 'feeling-lost', 'confidence', 'rejection', 'body-image', 'doubt'];
const T2 = ['anxiety', 'strength', 'hope', 'fear', 'grief', 'marriage', 'patience', 'thankfulness', 'trusting-god', 'encouragement', 'comfort', 'wisdom', 'anger', 'temptation', 'friendship', 'loneliness', 'joy', 'grace', 'courage', 'family'];
const published = (slug) => {
  if (/^bible-verses-for-|^is-|^does-the-bible|^can-a-leopard|2027|^holy-algorithm-vs-|^best-bible-apps-/.test(slug)) return '2026-12-13';
  const t = slug.replace(/^bible-verses-about-/, '');
  if (slug.startsWith('bible-verses-about-') && T3.includes(t)) return '2026-12-13';
  if (slug.startsWith('bible-verses-about-') && T2.includes(t)) return '2026-12-12';
  if (/^(meaning|devotionals|verse-meanings|data)/.test(slug)) return '2026-12-12';
  return '2026-12-08';
};
// Extra links into the least-linked topic pages: [target, [source pages]].
const LINKS = [
  ['bible-verses-about-tattoos', 'Bible verses about tattoos', ['bible-verses-about-body-image', 'bible-verses-about-identity', 'bible-verses-about-self-worth']],
  ['bible-verses-about-drinking-alcohol', 'Bible verses about drinking alcohol', ['bible-verses-about-temptation', 'bible-verses-about-peer-pressure', 'bible-verses-about-lust']],
  ['bible-verses-about-lying', 'Bible verses about lying', ['bible-verses-about-temptation', 'bible-verses-about-peer-pressure', 'bible-verses-about-jealousy']],
  ['bible-verses-about-pets', 'Bible verses about pets', ['bible-verses-for-death-of-a-pet', 'bible-verses-about-comfort', 'bible-verses-about-grief']],
  ['bible-verses-about-dreams', 'Bible verses about dreams', ['bible-verses-about-purpose', 'bible-verses-about-future', 'bible-verses-about-feeling-lost']],
];
const extra = new Map();
for (const [target, label, sources] of LINKS) for (const src of sources) { if (!extra.has(src)) extra.set(src, []); extra.get(src).push([target, label]); }

// AI-search freshness (14 Dec 2026): dateModified only moves when a page's main text changes. Hashes and dates
// are kept in site/data/content-dates.json at a pinned commit; a page whose text differs gets the build date.
const PIN = 'https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/d5d5fa3cee6b8d3cfe856076a66e14bd25b7f889/site/';
const TODAY = new Date().toISOString().slice(0, 10);
let DATES = {};
try { const r = await fetch(PIN + 'data/content-dates.json'); if (r.ok) DATES = await r.json(); } catch {}
const OUT = {};
const MON_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const MON_ES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const human = (d, es) => { const [y, m, dd] = d.split('-').map(Number); return es ? `Actualizado el ${dd} de ${MON_ES[m - 1]} de ${y}` : `Updated ${dd} ${MON_EN[m - 1]} ${y}`; };
// Organisation logo as a 512px PNG (search engines prefer a raster logo to an SVG favicon).
try {
  const r = await fetch(PIN + 'media/logo-512.png');
  if (r.ok) {
    fs.mkdirSync(path.join(dist, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(dist, 'assets', 'logo.png'), Buffer.from(await r.arrayBuffer()));
    const hf = path.join(dist, 'index.html');
    fs.writeFileSync(hf, fs.readFileSync(hf, 'utf8').split('"logo":"https://holyalgorithm.app/favicon.svg"').join('"logo":"https://holyalgorithm.app/assets/logo.png"'));
  }
} catch {}
// AEO changes (22 Dec 2026). Pinned and checksum-checked.
{
  let buf;
  if (process.env.HA_LOCAL) buf = fs.readFileSync(path.join(process.env.HA_LOCAL, 'scripts/aeo2.mjs'));
  else {
    const r = await fetch('https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/71bfba923ce7ccd2208aab4d5e4c5448570e9e09/site/scripts/aeo2.mjs');
    if (!r.ok) throw new Error('aeo2: fetch failed ' + r.status);
    buf = Buffer.from(await r.arrayBuffer());
    const h = createHash('sha1').update(buf).digest('hex');
    if (h !== '7784a20f997d8c6ab3bd115f6593f9cd7ac7f39b') throw new Error('aeo2: checksum is ' + h);
  }
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'aeo2-impl.mjs'), buf);
  (await import('./aeo2-impl.mjs')).pre(dist);
}
// 2027 pages update (27 Dec 2026). Pinned and checksum-checked.
{
  let buf;
  if (process.env.HA_LOCAL) buf = fs.readFileSync(path.join(process.env.HA_LOCAL, 'scripts/v2027.mjs'));
  else {
    const r = await fetch('https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/71bfba923ce7ccd2208aab4d5e4c5448570e9e09/site/scripts/v2027.mjs');
    if (!r.ok) throw new Error('v2027: fetch failed ' + r.status);
    buf = Buffer.from(await r.arrayBuffer());
    const h = createHash('sha1').update(buf).digest('hex');
    if (h !== 'df053535fc2bda0cfcc2712bea18288bde252ba0') throw new Error('v2027: checksum is ' + h);
  }
  fs.writeFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), 'v2027-impl.mjs'), buf);
  (await import('./v2027-impl.mjs')).default(dist);
}
let dated = 0;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
const ldRe = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
let n = 0; let titles = 0; let links = 0;
for (const f of walk(dist)) {
  const slug = path.relative(dist, f).replace(/\.html$/, '').replace(/\\/g, '/');
  let s = fs.readFileSync(f, 'utf8');
  const before = s;
  const mainM = before.match(/<main[\s\S]*?<\/main>/);
  const ch = mainM ? createHash('sha1').update(mainM[0].replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()).digest('hex').slice(0, 12) : null;
  const mod = ch && DATES[slug] && DATES[slug][0] === ch ? DATES[slug][1] : TODAY;
  if (ch) OUT[slug] = [ch, mod];
  let crumbs = 0; let pageDate = null;
  s = s.replace(ldRe, (all, js) => {
    let d; try { d = JSON.parse(js); } catch { return all; }
    const g = Array.isArray(d['@graph']) ? d['@graph'] : null;
    if (!g) {
      if (d['@type'] === 'BreadcrumbList' && crumbs++ > 0) return '';
      return all;
    }
    d['@graph'] = g.filter((x) => (x['@type'] === 'BreadcrumbList' ? crumbs++ === 0 : true));
    for (const x of d['@graph']) {
      if (x['@type'] === 'Article' || x['@type'] === 'BlogPosting') {
        if (!x.author) x.author = ORG;
        if (!x.publisher) x.publisher = ORG;
        if (!x.datePublished) x.datePublished = published(slug);
      }
      if (ch && ['Article', 'BlogPosting', 'CollectionPage'].includes(x['@type'])) {
        const dm = x.datePublished && x.datePublished > mod ? x.datePublished : mod;
        x.dateModified = dm; pageDate = dm;
      }
    }
    return `<script type="application/ld+json">${JSON.stringify(d).replace(/</g, '\\u003c')}</script>`;
  });
  if (pageDate && !/class="updated"|Last updated|Última actualización/.test(s)) {
    const es = /<html[^>]*lang="es/.test(s);
    const mi = s.indexOf('<main'); const hi = mi < 0 ? -1 : s.indexOf('</h1>', mi);
    if (hi > 0) { s = s.slice(0, hi + 5) + `\n<p class="updated"><time datetime="${pageDate}">${human(pageDate, es)}</time></p>` + s.slice(hi + 5); dated++; }
  }
  s = s.replace(/<title>([^<]*)<\/title>/, (all, t) => {
    const short = t.replace(/ \| Holy Algorithm$/, '');
    if (t.length > 65 && short !== t) { titles++; return `<title>${short}</title>`; }
    return all;
  });
  if (!s.includes('class="nav-cta"')) s = s.replace(/(<nav class="nav" aria-label="Main">[\s\S]*?)(<\/nav>)/, (m, a, b) => `${a}<a class="nav-cta" href="https://apps.apple.com/app/holy-algorithm/id6845108360">Get the app</a>${b}`);
  if (!s.includes('id="ha-ui"')) s = s.replace('</head>', () => `<style id="ha-ui">${UI_CSS}</style>\n</head>`);
  s = s.split('<li><a href="/#topics">All topics</a></li>').join('<li><a href="/topics">All topics</a></li>').split('<a class="hide-s" href="/#topics">Topics</a>').join('<a class="hide-s" href="/topics">Topics</a>');
  if (/<html[^>]*lang="en/.test(s) && !s.includes('class="foot-grid"')) {
    s = s.replace(/<footer class="site-footer"><div class="wrap wide">\s*<ul class="foot-links">[\s\S]*?<\/ul>([\s\S]*?)<\/div><\/footer>/, (m, legal) => `${FOOT}${legal}</div>\n</div></footer>`);
  }
  if (!s.includes('class="mcta"') && s.includes('</body>')) s = s.replace('</body>', () => MCTA + '\n</body>');
  if (extra.has(slug) && s.includes('</main>')) {
    const items = extra.get(slug).filter(([t]) => !s.includes(`href="/${t}"`));
    if (items.length) { links += items.length; s = s.replace('</main>', `<div class="wrap"><p class="muted">Related: ${items.map(([t, l]) => `<a href="/${t}">${l}</a>`).join(' · ')}</p></div>\n</main>`); }
  }
  if (s !== before) { fs.writeFileSync(f, s); n++; }
}
console.log(`sameas: home page sameAs updated; audit fixes on ${n} pages (${titles} titles shortened, ${links} links added).`);
console.log('dates: new or changed today: ' + JSON.stringify(Object.fromEntries(Object.entries(OUT).filter(([k, v]) => v[1] === TODAY && !(DATES[k] && DATES[k][0] === v[0])))));
if (process.env.HA_DATES_OUT) fs.writeFileSync(process.env.HA_DATES_OUT, JSON.stringify(OUT, null, 0));
console.log(`dates: ${Object.keys(DATES).length} known pages; ${dated} pages show a visible updated date; ${Object.values(OUT).filter((v) => v[1] !== TODAY).length} kept an earlier date.`);
// Brand icon: same file as the App Store icon. Pinned; the script is checksum-checked.
{
  const base = 'https://raw.githubusercontent.com/azyryaev-ux/bible-verse-topics/c0a3831c3ad15a0338bd8a287c74cab10e652a0c/site/';
  const get = async (p) => { if (process.env.HA_LOCAL) return fs.readFileSync(path.join(process.env.HA_LOCAL, p)); const r = await fetch(base + p); if (!r.ok) throw new Error('brand: fetch failed ' + p + ' ' + r.status); return Buffer.from(await r.arrayBuffer()); };
  const js = await get('scripts/brand.mjs');
  if (!process.env.HA_LOCAL && createHash('sha1').update(js).digest('hex') !== '35c3f51e520684be402ac7a0b3d60b1e73faf0f5') throw new Error('brand: checksum');
  const f = path.join(path.dirname(fileURLToPath(import.meta.url)), 'brand-impl.mjs'); fs.writeFileSync(f, js);
  await (await import('./brand-impl.mjs')).default(dist, (n) => get('media/' + n));
}
(await import('./aeo2-impl.mjs')).post(dist, OUT);
