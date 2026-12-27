// 2027 pages update (27 Dec 2026), called from sameas.mjs before the dates step.
// Changes: /bible-verse-for-2027, /bible-reading-plan-2027, /christian-calendar-2027, /meaning/isaiah-41-10,
// a link from /bible-verses-about-new-year, and the same pages in llms-full.txt. Every swap must match exactly once.
import fs from 'node:fs';
import path from 'node:path';
export default function run(dist) {
const F = (p) => path.join(dist, p + '.html');
const read = (p) => fs.readFileSync(F(p), 'utf8');
const save = (p, s) => fs.writeFileSync(F(p), s);
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const swap = (s, a, b, what) => { const n = s.split(a).length - 1; if (n !== 1) throw new Error(`v2027: "${what}" matched ${n} times`); return s.replace(a, () => b); };
const between = (s, a, z, b, what) => { const i = s.indexOf(a); const j = i < 0 ? -1 : s.indexOf(z, i + a.length); if (i < 0 || j < 0) throw new Error('v2027: block not found: ' + what); return s.slice(0, i) + b + s.slice(j); };
const table = (rows) => `<table class="dates"><tbody>${rows.map(([h, ...c]) => `<tr><th scope="row">${h}</th>${c.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const headTable = (head, rows) => table(rows).replace('<tbody>', `<thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>`);
const faqHtml = (faq) => `<div class="faq">${faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>\n`;
const card = (s, ref) => { const i = s.indexOf(`<article class="verse-card" data-ref="${ref}">`); if (i < 0) throw new Error('v2027: no card for ' + ref); return s.slice(i, s.indexOf('</article>', i) + 10); };
const ld = (s, { headline, description, faq }) => s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/, (_, j) => {
  const d = JSON.parse(j); const g = d['@graph'];
  const art = g.find((x) => x['@type'] === 'Article'); const fq = g.find((x) => x['@type'] === 'FAQPage');
  if (!art || !fq) throw new Error('v2027: structured data missing');
  if (headline) art.headline = headline; if (description) art.description = description;
  fq.mainEntity = faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } }));
  return `<script type="application/ld+json">${JSON.stringify(d)}</script>`; });
const meta = (s, title, description) => s
  .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
  .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + esc(description))
  .replace(/(<meta property="og:title" content=")[^"]*/, (_, a) => a + esc(title) + ' | Holy Algorithm')
  .replace(/(<meta property="og:description" content=")[^"]*/, (_, a) => a + esc(description));
const ext = (u, t) => `<a href="${u}">${t}</a>`;
const OEAB = 'https://www.oeab.de/monatssprueche/2026/2027';

// 1. /bible-verse-for-2027
{
  let s = read('bible-verse-for-2027');
  const prayer = read('prayer-for-2027');
  const title = 'Bible Verse for 2027: The Verse of the Year and 12 More';
  const description = 'The officially chosen verse of the year for 2027 is Isaiah 41:10, "Do not fear, for I am with you." See the chosen verse for every month, and 12 more to pick from.';
  const answer = `<p class="answer">The Bible verse chosen for 2027 is Isaiah 41:10: “Do not fear, for I am with you.” It was picked as the verse of the year by the ÖAB, an ecumenical Bible-reading association in the German-speaking world, whose members come from Protestant, Catholic and free churches.</p>
<p class="answer">No single verse is shared by every church, so you are free to choose your own. Below are the chosen verse for each month of 2027 and 12 more to pick from.</p>
`;
  const chosen = `<h2>Verses already chosen for 2027</h2>
${table([
    ['Verse of the year 2027 (the German “Jahreslosung”)', `<strong>Isaiah 41:10</strong><br>Chosen by the ÖAB in Berlin in April 2024, from 25 proposals`],
    ['Week of Prayer for Christian Unity, January 18 to 25, 2027', `<strong>Luke 12:32</strong><br>Texts prepared by churches in Ireland`],
    ['World Day of Prayer, Friday, March 5, 2027', `<strong>1 Samuel 2:1-10 and Luke 1:39-55</strong><br>Theme: “United in Prayer for Justice and Peace”, marking 100 years`],
    ['YouVersion Bible App', `Not known yet. It is named near the end of the year, from how people used the app. The 2026 verse was <strong>Romans 12:2</strong>`],
  ])}
<p>Two of these say the same thing. Isaiah 41:10 opens “Do not fear”, and Luke 12:32 opens “Do not be afraid, little flock”. If you want one theme for 2027, that is it.</p>
`;
  const isa = `<h2>What Isaiah 41:10 means</h2><p>God is speaking to Israel, a small nation afraid of the empires around it. He does not say that nothing will go wrong. He gives two reasons not to fear, “I am with you” and “I am your God”, and then three promises: to strengthen, to help and to hold them up. The two verses before it explain why: Israel is “chosen and not rejected” (Isaiah 41:9). <a href="/meaning/isaiah-41-10">More on Isaiah 41:10</a>.</p>${card(prayer, 'Isaiah 41:10')}
`;
  const M = [
    ['January', 'Genesis 1:3', 'And God said, “Let there be light,” and there was light.'],
    ['February', 'Romans 5:5', 'God has poured out His love into our hearts through the Holy Spirit, whom He has given us.'],
    ['March', 'Matthew 28:8', 'So they hurried away from the tomb in fear and great joy, and ran to tell His disciples.'],
    ['April', '1 Samuel 16:7', 'For man sees the outward appearance, but the LORD sees the heart.'],
    ['May', 'Philippians 3:13', 'Forgetting what is behind and straining toward what is ahead'],
    ['June', 'Job 42:5', 'My ears had heard of You, but now my eyes have seen You.'],
    ['July', 'Matthew 9:36', 'When He saw the crowds, He was moved with compassion for them, because they were harassed and helpless, like sheep without a shepherd.'],
    ['August', 'Matthew 19:14', 'Let the little children come to Me, and do not hinder them! For the kingdom of heaven belongs to such as these.'],
    ['September', 'Psalm 4:8', 'I will lie down and sleep in peace, for You alone, O LORD, make me dwell in safety.'],
    ['October', 'Proverbs 17:1', 'Better a dry morsel in quietness than a house full of feasting with strife.'],
    ['November', 'Isaiah 40:29', 'He gives power to the faint and increases the strength of the weak.'],
    ['December', 'Isaiah 49:15-16', 'I will not forget you! Behold, I have inscribed you on the palms of My hands'],
  ];
  const monthly = `<h2>The chosen Bible verse for each month of 2027</h2><p>The ÖAB also chooses a verse for every month. These are its 2027 selections, quoted here in English from the Berean Standard Bible. Longer verses are shortened.</p>
${table(M.map(([m, r, t]) => [m, `<strong>${r}</strong><br>${t}`]))}
<p>Seven come from the Old Testament and five from the New. In German Bibles the September verse is numbered Psalm 4:9, because the psalm's title counts as verse 1.</p>
`;
  const PICK = [
    ['January', 'Lamentations 3:22-23', 'For a fresh start. It was written in grief over the fall of Jerusalem, which makes its hope harder won.'],
    ['February', 'Isaiah 43:18-19', 'For leaving something behind. God tells his people to look for what he is doing now, not only what he did before.'],
    ['March', 'Proverbs 3:5-6', 'For a decision. It asks you to trust God beyond what you can work out yourself.'],
    ['April', 'Joshua 1:9', 'For something daunting. God says it to Joshua as he takes over from Moses.'],
    ['May', 'Philippians 4:6-7', 'For worry. Paul wrote this letter as a prisoner.'],
    ['June', 'Isaiah 40:31', 'For tiredness. The strength is promised to people who wait.'],
    ['July', 'Psalm 46:1', 'For trouble. God is called a refuge in it, not only a way out of it.'],
    ['August', 'Matthew 6:33', 'For priorities. Jesus says it straight after telling people not to worry about food and clothes.'],
    ['September', 'Galatians 6:9', 'For keeping going when doing good seems to change nothing.'],
    ['October', 'Romans 15:13', 'For hope. It is a prayer Paul prays for his readers, so you can pray it for someone else.'],
    ['November', 'Psalm 118:24', 'For gratitude. In the psalm, “the day” is a day of rescue.'],
    ['December', 'Numbers 6:24-26', 'For blessing others. God gave these words to the priests to say over Israel.'],
  ];
  const picks = `<h2>12 more verses to choose from</h2><p>These are our own picks, one for each month, with what each one is good for. Choose the one that speaks to what you are facing and put it where you will see it every day.</p>
${table(PICK.map(([m, r, t]) => [m, `<strong>${r}</strong><br>${t}`]))}
`;
  s = between(s, '<p class="answer">', '<div class="toolbar">', answer + chosen, 'answer to toolbar');
  s = swap(s, '<h2>The 12 verses</h2><p>Read each one in full below.</p>', isa + monthly + picks + '<h2>The 12 verses in full</h2>', '12 verses heading');
  const faq = [
    ['What is the Bible verse of the year for 2027?', 'Isaiah 41:10, “Do not fear, for I am with you.” It is the 2027 Jahreslosung, the verse of the year chosen by the ÖAB, an ecumenical Bible-reading association in the German-speaking world. There is no single verse that every church in the world shares.'],
    ['Is there a Bible verse for each month of 2027?', 'Yes. The ÖAB chose Genesis 1:3 (January), Romans 5:5 (February), Matthew 28:8 (March), 1 Samuel 16:7 (April), Philippians 3:13 (May), Job 42:5 (June), Matthew 9:36 (July), Matthew 19:14 (August), Psalm 4:8 (September), Proverbs 17:1 (October), Isaiah 40:29 (November) and Isaiah 49:15-16 (December).'],
    ['What was the verse of the year for 2026?', 'The ÖAB\'s verse for 2026 was Revelation 21:5, “Behold, I make all things new.” The YouVersion Bible App named Romans 12:2 its verse of the year for 2026, because it had the most engagement in the app.'],
    ['Has the verse for 2028 been chosen?', 'Yes. The ÖAB\'s verse for 2028 is 1 Corinthians 13:13, about faith, hope and love. It chooses about three years ahead.'],
    ['How do I choose a Bible verse for the year?', 'Think about what you most need from God this year, such as courage, peace or direction, and pick a verse that speaks to it.'],
  ];
  s = between(s, '<div class="faq">', '<aside class="prompt">', faqHtml(faq), 'faq');
  s = swap(s, '<h2>Related</h2><ul class="grid">', '<h2>Related</h2><ul class="grid"><li><a href="/meaning/isaiah-41-10">What does Isaiah 41:10 mean?</a></li><li><a href="/bible-verses-about-fear">Bible Verses About Fear</a></li>', 'related');
  s = swap(s, '<p class="muted">Dates follow', `<p class="muted">Sources, checked 27 December 2026: ${ext(OEAB, 'ÖAB, verses for 2027')}; ${ext('https://www.evangelisch.de/inhalte/228998/23-04-2024/furcht-und-angst-ueberwinden-jahreslosung-fuer-2027-steht-fest', 'evangelisch.de, how the 2027 verse was chosen')}; ${ext('https://www.ekd.de/jahreslosungen-100105.htm', 'EKD, verses of the year')}; ${ext('https://www.christianunity.va/content/unitacristiani/en/news/2026/2026-06-18-texts-for-2027-week-of-prayer-for-christian-unity.html', 'Week of Prayer for Christian Unity 2027')}; ${ext('https://www.wwdp.org.uk/2027-theme-and-artist/', 'World Day of Prayer 2027')}; ${ext('https://churchleaders.com/news/2226367-youversion-2026-bible-verse-of-the-year-romans.html', 'YouVersion verse of 2026')}.</p>\n<p class="muted">Dates follow`, 'sources');
  s = ld(meta(s, title, description), { headline: title, description, faq });
  save('bible-verse-for-2027', s);
}

// 2. /bible-reading-plan-2027
{
  let s = read('bible-reading-plan-2027');
  const description = 'A day-by-day plan to read the whole Bible in 2027: about 2,000 words, or 10 minutes, a day. With the heaviest and lightest months, and what to do if you start late.';
  s = between(s, '<p class="answer">', '<h2>Key dates</h2>', `<p class="answer">Reading the whole Bible in 2027 takes about 10 minutes a day. This plan covers all 1,189 chapters, from Genesis on Friday, January 1, to Revelation on Friday, December 31, at three or four chapters a day.</p>
<p class="answer">We counted the words: about 727,000 in the Berean Standard Bible, or 1,992 a day. That is 10 minutes at 200 words a minute, or 13 minutes read aloud at 150.</p>
`, 'plan answer');
  s = swap(s, '<h2>Key dates</h2>', '<h2>The plan at a glance</h2>', 'plan heading');
  s = swap(s, '<td>About 15 minutes a day</td>', '<td>About 10 minutes a day (13 read aloud)</td></tr><tr><th scope="row">Heaviest month</th><td>February, about 13 minutes a day</td></tr><tr><th scope="row">Lightest month</th><td>June, about 5 minutes a day</td>', 'plan time');
  const months = [['January', 2316, 12], ['February', 2551, 13], ['March', 2470, 12], ['April', 2478, 12], ['May', 1611, 8], ['June', 971, 5], ['July', 1183, 6], ['August', 1981, 10], ['September', 2240, 11], ['October', 2254, 11], ['November', 2356, 12], ['December', 1550, 8]];
  const late = [['January 15', 351, '3.4', 10], ['February 1', 334, '3.6', 11], ['March 1', 306, '3.9', 12], ['March 28 (Easter)', 279, '4.3', 13], ['July 1', 184, '6.5', 20], ['October 1', 92, '12.9', 40]];
  const extra = `<h2 id="time">How much time does each month take?</h2><p>Chapters are not equal, so the same plan feels very different through the year. January to April is the hard part, about 12 minutes a day through the Law and the history books. If you make it to the Psalms at the end of May, the reading halves.</p>
${headTable(['Month', 'Words a day', 'Minutes a day'], months.map(([m, w, t]) => [m, w.toLocaleString('en-US'), t]))}
<p>The longest day is Friday, April 2 (1 Kings 6-9), at 4,824 words or about 24 minutes. The shortest is Monday, July 5 (Psalms 126-128), at 304 words, under two minutes.</p>
<h2 id="late">Starting late, or fallen behind?</h2><p>You can start on any day and still finish on December 31. This is the pace from Genesis 1:</p>
${headTable(['If you start on', 'Days left', 'Chapters a day', 'Minutes a day'], late)}
<p>If you have only missed a few days, do not try to catch up all at once. Pick up at today's date and come back to what you missed later.</p>
<h2 id="new-testament">A lighter plan: the New Testament in 2027</h2><p>The New Testament has 260 chapters, and 2027 has 261 weekdays. Read one chapter every weekday from Friday, January 1, take weekends off, and you finish Revelation on Thursday, December 30. It averages about three minutes a day.</p>
`;
  s = swap(s, '<h2>Day-by-day plan</h2>', extra + '<h2>Day-by-day plan</h2>', 'day by day');
  const faq = [
    ['How long does it take to read the Bible in a year?', 'About 10 minutes a day at 200 words a minute, or about 13 minutes a day read aloud at 150. The Berean Standard Bible has about 727,000 words, which is 1,992 a day over 365 days.'],
    ['How long does it take to read the whole Bible?', 'About 61 hours at 200 words a minute, or about 81 hours read aloud at 150 words a minute.'],
    ['How many chapters a day to read the Bible in a year?', '1,189 chapters over 365 days is about 3.3 chapters a day, so three or four.'],
    ['Can I start a Bible reading plan after January 1?', 'Yes. Starting on February 1, 2027 means 3.6 chapters a day to finish by December 31. Starting on July 1 means 6.5.'],
    ['Is there a 2027 Bible reading plan I can print?', 'Yes, this page works as one: print it or bookmark it and tick off each day.'],
  ];
  s = between(s, '<div class="faq">', '<aside class="prompt">', faqHtml(faq), 'plan faq');
  s = swap(s, '<p class="muted">Dates follow', '<p class="muted">How we counted: every word of verse text in the Berean Standard Bible, including the titles of the psalms but not section headings or footnotes, with a hyphenated word counted as one. The King James Version is about 9% longer, so allow 11 minutes a day. Reading speeds are round figures; yours may differ.</p>\n<p class="muted">Dates follow', 'method');
  s = ld(meta(s, 'Bible Reading Plan 2027: Whole Bible in 10 Minutes a Day', description), { headline: 'Bible Reading Plan 2027: Whole Bible in 10 Minutes a Day', description, faq });
  save('bible-reading-plan-2027', s);
}

// 3. Supporting links and dates
{
  let s = read('christian-calendar-2027');
  s = swap(s, '<tr><th scope="row">Shrove Tuesday / Mardi Gras</th>', '<tr><th scope="row">Week of Prayer for Christian Unity</th><td>Monday, January 18 to Monday, January 25</td></tr><tr><th scope="row">Shrove Tuesday / Mardi Gras</th>', 'calendar week of prayer');
  s = swap(s, '<tr><th scope="row">Orthodox Clean Monday</th>', '<tr><th scope="row">World Day of Prayer</th><td>Friday, March 5</td></tr><tr><th scope="row">Orthodox Clean Monday</th>', 'calendar world day');
  s = swap(s, '<h2>Related</h2><ul class="grid">', '<h2>Related</h2><ul class="grid"><li><a href="/bible-verse-for-2027">Bible Verse for 2027</a></li>', 'calendar related');
  save('christian-calendar-2027', s);

  s = read('meaning/isaiah-41-10');
  s = swap(s, '<h2>Where this verse appears</h2>', '<h2>The verse of the year for 2027</h2>\n<p>Isaiah 41:10 is the verse of the year for 2027 chosen by the ÖAB, an ecumenical Bible-reading association in the German-speaking world. It was picked in April 2024 from 25 proposals. <a href="/bible-verse-for-2027">See the verse chosen for each month of 2027</a>.</p>\n<h2>Where this verse appears</h2>', 'isaiah');
  save('meaning/isaiah-41-10', s);

  s = read('bible-verses-about-new-year');
  s = swap(s, '<h2>Keep reading</h2>', '<p><a href="/bible-verse-for-2027">The verse of the year for 2027, and one for each month</a></p>\n<h2>Keep reading</h2>', 'new year link');
  save('bible-verses-about-new-year', s);
}

// 4. The same five pages in llms-full.txt
{
  const un = (x) => x.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
  const strip = (x) => un(x.replace(/<br>/g, ': ').replace(/<[^>]+>/g, '')).replace(/[ \t]+/g, ' ').trim();
  const text = (slug) => {
    let m = read(slug).match(/<main[^>]*>([\s\S]*?)<\/main>/)[1];
    m = m.replace(/<nav[\s\S]*?<\/nav>/g, '').replace(/<aside[\s\S]*?<\/aside>/g, '').replace(/<div class="toolbar">[\s\S]*?<\/div><\/div>/g, '').replace(/<p class="updated">[\s\S]*?<\/p>/g, '')
      .replace(/<article class="verse-card[\s\S]*?<\/article>/g, (c) => `<p>${c.match(/<span class="t-b">([\s\S]*?)<\/span>/)[1]}</p><p>(${c.match(/<span class="ref-name">([^<]*)/)[1]})</p>`)
      .replace(/<tr>([\s\S]*?)<\/tr>/g, (_, c) => `<p>- ${[...c.matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map((x) => strip(x[1])).join(' | ')}</p>`)
      .replace(/<summary>([\s\S]*?)<\/summary><p>/g, '<p>**$1** ').replace(/<summary>([\s\S]*?)<\/summary>/g, '<p>**$1**</p>')
      .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/g, '<p># $1</p>').replace(/<h2[^>]*>([\s\S]*?)<\/h2>/g, '<p>## $1</p>').replace(/<h3[^>]*>([\s\S]*?)<\/h3>/g, '<p>### $1</p>')
      .replace(/<li>([\s\S]*?)<\/li>/g, '<p>- $1</p>');
    const out = m.split(/<\/?(?:p|div|header|section|ul|ol|table|thead|tbody|article|details)(?:\s[^>]*)?>/).map(strip).filter(Boolean);
    return out.join('\n\n').replace(/(\n\n- [^\n]*)(?=\n\n- )/g, (x) => x.replace('\n\n- ', '\n- ')).trim();
  };
  const f = path.join(dist, 'llms-full.txt'); const SITE = 'https://holyalgorithm.app';
  const blocks = fs.readFileSync(f, 'utf8').split('\n---\n');
  for (const slug of ['bible-verse-for-2027', 'bible-reading-plan-2027', 'christian-calendar-2027', 'meaning/isaiah-41-10', 'bible-verses-about-new-year']) {
    const k = blocks.map((b, i) => (b.trimStart().startsWith(`URL: ${SITE}/${slug}\n`) ? i : -1)).filter((i) => i >= 0);
    if (k.length !== 1) throw new Error(`v2027: llms-full.txt has ${k.length} blocks for ${slug}`);
    const body = text(slug); if (/Share image|BSBKJV/.test(body)) throw new Error('v2027: verse card not converted on ' + slug);
    blocks[k[0]] = `\nURL: ${SITE}/${slug}\n${body}\n`;
  }
  const t = blocks.join('\n---\n');
  if (t.includes('There is no official verse')) throw new Error('v2027: old answer still in llms-full.txt');
  fs.writeFileSync(f, t);
}
console.log('v2027: 5 pages updated, and the same pages in llms-full.txt.');
}
