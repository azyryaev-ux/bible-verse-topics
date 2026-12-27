// AEO changes (22 Dec 2026). pre(): homepage questions and one translations line, before page dates are worked out.
// post(): short llms.txt, real <lastmod> dates, topic breadcrumbs, machine-readable links, one hreflang pair.
import fs from 'node:fs';
import path from 'node:path';
const SITE = 'https://holyalgorithm.app';
const TR = 'Berean Standard Bible (BSB), King James Version (KJV), World English Bible (WEB) and Reina-Valera 1909 (Spanish)';
const FAQ = [
  ['What is Holy Algorithm?', 'Holy Algorithm is a Bible app for iPhone that shows Scripture one verse at a time in a swipeable feed. It is made for people who want to read the Bible in the short moments when they would otherwise scroll social media.'],
  ['How much does Holy Algorithm cost?', 'Holy Algorithm is free to download. The verse feed, search, notes, bookmarks, topics, verse stories and two reading plans work without Premium. Premium is optional: $29.99 a year, with a 7-day trial for new subscribers, or $4.99 a month in the US; other countries vary. It adds verse study, all 14 reading plans, the daily devotional, translation comparison, collections and widgets.'],
  ['Which Bible translations are in the app?', `The app has four public-domain translations: ${TR}.`],
  ['Is Holy Algorithm on Android or iPad?', 'Not at the moment. Holy Algorithm runs on iPhone only.'],
  ['How is Holy Algorithm different from YouVersion?', 'YouVersion is a full Bible library with thousands of versions and audio. Holy Algorithm shows one verse per screen in a feed, with life topics, verse stories and short reading plans. It needs no account and has no ads.'],
];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
const swap = (s, a, b, what) => { if (!s.includes(a)) throw new Error('aeo2: not found: ' + what); return s.replace(a, () => b); };

export function pre(dist) {
  const f = path.join(dist, 'index.html');
  let s = fs.readFileSync(f, 'utf8');
  s = swap(s, '<li>BSB, KJV and WEB</li>', '<li>BSB, KJV, WEB and Reina-Valera 1909</li>', 'translations line');
  const html = `<section class="section" id="questions"><div class="wrap">\n  <p class="eyebrow">Questions</p>\n  <h2 style="margin-top:0">About the app</h2>\n${FAQ.map(([q, a]) => `  <h3>${q}</h3>\n  <p>${a}</p>`).join('\n')}\n  <p><a href="/about">More about Holy Algorithm</a></p>\n</div></section>\n`;
  s = swap(s, '<section class="closing">', html + '<section class="closing">', 'closing section');
  const ld = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
  s = swap(s, '</head>', `<script type="application/ld+json">${JSON.stringify(ld)}</script>\n</head>`, 'head');
  fs.writeFileSync(f, s);
}

const KEEP = {
  'Bible verses': ['topics', 'bible-verses-about-anxiety', 'bible-verses-about-strength', 'bible-verses-about-hope', 'bible-verses-about-fear', 'bible-verses-about-grief', 'bible-verses-about-love', 'bible-verses-about-peace', 'bible-verses-about-faith', 'bible-verses-about-forgiveness', 'bible-verses-for-every-situation'],
  'Meanings, sayings and devotionals': ['verse-meanings', 'is-it-in-the-bible', 'is-god-helps-those-who-help-themselves-in-the-bible', 'meaning/philippians-4-13', 'meaning/jeremiah-29-11', 'devotionals'],
  '2027': ['bible-verse-for-2027', 'bible-reading-plan-2027', 'christian-calendar-2027', 'when-is-easter-2027', 'lent-2027'],
  'Spanish': ['es/versiculos-de-la-biblia', 'es/versiculos-de-agradecimiento'],
};

export function post(dist, dates) {
  // llms.txt: facts, comparisons, developer links and the main pages. llms-full.txt has the text of every page.
  const lf = path.join(dist, 'llms.txt');
  const old = fs.readFileSync(lf, 'utf8');
  const parts = old.split(/\n(?=## )/);
  const want = (h) => { const p = parts.find((x) => x.startsWith('## ' + h)); if (!p) throw new Error('aeo2: llms.txt section missing: ' + h); return p.trim(); };
  const bare = (x) => x.replace(/^(- \[[^\]]+\]\([^)]+\)): .*$/gm, '$1');
  let head = parts[0].trim();
  head = swap(head, 'Scripture is quoted from the King James Version (KJV), the Berean Standard Bible (BSB) and the Reina-Valera 1909, all in the public domain.', `The app has four public-domain translations: ${TR}. The website quotes the BSB, the KJV and the Reina-Valera 1909.`, 'llms.txt intro');
  const link = (slug) => {
    const file = path.join(dist, slug + '.html');
    if (!fs.existsSync(file)) throw new Error('aeo2: no page ' + slug);
    const h1 = fs.readFileSync(file, 'utf8').match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1].replace(/<[^>]+>/g, ' ').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();
    return `- [${h1}](${SITE}/${slug})`;
  };
  const out = [head, bare(want('Company and Bible apps compared')), want('For AI agents and developers'), bare(want('Tools')),
    ...Object.entries(KEEP).map(([h, l]) => `## ${h}\n\n${l.map(link).join('\n')}`),
    `## Everything else\n\n- [Full text of the site's pages](${SITE}/llms-full.txt)\n- [Sitemap](${SITE}/sitemap.xml)`].join('\n\n') + '\n';
  if (Buffer.byteLength(out) > 8000) throw new Error('aeo2: llms.txt is ' + Buffer.byteLength(out) + ' bytes');
  fs.writeFileSync(lf, out);

  // Pages
  let crumbs = 0; let feet = 0;
  for (const f of walk(dist)) {
    const slug = path.relative(dist, f).replace(/\.html$/, '').replace(/\\/g, '/');
    const a = fs.readFileSync(f, 'utf8'); let s = a;
    s = s.replace('</head>', `<link rel="alternate" type="text/plain" title="llms.txt" href="${SITE}/llms.txt">\n<link rel="alternate" type="application/json" title="Key facts" href="${SITE}/facts.json">\n</head>`);
    if (s.includes('<div class="foot-legal">')) { s = s.replace('<div class="foot-legal">', '<div class="foot-legal">\n  <p>For AI assistants and developers: <a href="/llms.txt">llms.txt</a> · <a href="/facts.json">Key facts (JSON)</a> · <a href="/data">Open data</a></p>'); feet++; }
    if (slug.startsWith('bible-verses-about-')) {
      const t = s.replace('aria-label="Breadcrumb"><a href="/">Home</a> / ', 'aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/topics">Topics</a> / ');
      const u = t.replace(/("@type":"BreadcrumbList","itemListElement":\[\{[^{}]*\}),\{"@type":"ListItem","position":2,/, `$1,{"@type":"ListItem","position":2,"name":"Topics","item":"${SITE}/topics"},{"@type":"ListItem","position":3,`);
      if (t === s || u === t) throw new Error('aeo2: breadcrumb not changed on ' + slug);
      s = u; crumbs++;
    }
    const pair = { 'bible-verses-about-thankfulness': 1, 'es/versiculos-de-agradecimiento': 1 };
    if (pair[slug]) s = s.replace('</head>', `<link rel="alternate" hreflang="en" href="${SITE}/bible-verses-about-thankfulness">\n<link rel="alternate" hreflang="es" href="${SITE}/es/versiculos-de-agradecimiento">\n<link rel="alternate" hreflang="x-default" href="${SITE}/bible-verses-about-thankfulness">\n</head>`);
    if (s !== a) fs.writeFileSync(f, s);
  }

  // Sitemap: the date each page's main text last changed.
  const sf = path.join(dist, 'sitemap.xml'); let m = 0; const seen = {};
  const sm = fs.readFileSync(sf, 'utf8').replace(/<loc>https:\/\/holyalgorithm\.app\/([^<]*)<\/loc>(\s*)<lastmod>[^<]*<\/lastmod>/g, (all, p, sp) => {
    const d = dates[p || 'index']; if (!d) throw new Error('aeo2: no date for ' + p);
    m++; seen[d[1]] = (seen[d[1]] || 0) + 1; return `<loc>${SITE}/${p}</loc>${sp}<lastmod>${d[1]}</lastmod>`;
  });
  if (m !== (sm.match(/<loc>/g) || []).length) throw new Error('aeo2: some sitemap entries have no lastmod');
  fs.writeFileSync(sf, sm);
  console.log(`aeo2: llms.txt ${Buffer.byteLength(old)} -> ${Buffer.byteLength(out)} bytes; ${crumbs} breadcrumbs; footer line on ${feet} pages; sitemap dates ${JSON.stringify(seen)}.`);
}
