'use strict';
// Verse search over the whole Bible. Takes a word or a sentence and returns two separate lists:
//   text     verses whose English matches, graded "closest", "strong" or "likely"
//   meaning  verses whose English does NOT show the searched word, found only because they use the same
//            Hebrew or Greek word (Strong's concordance)
// No dependencies. Runs in Node and in the browser; the caller supplies the data (see search/load.js).

const STOP = new Set(('a an the of for to in on at by as my me i am im is are be been being was were about with and or but if so then than that this these those it its '
  + 'our us we you your he him his she her they them their do does did done how what when where which why who whom can could will would shall should may might must '
  + 'have has had having get got getting need want please feel feeling feels felt really very just some any all also too there here from into up out '
  + 'go going bible verse verses scripture say says tell show find dont cant wont not no im ive id now today tonight tomorrow ever over again '
  + 'isnt arent wasnt werent doesnt didnt hasnt havent hadnt wouldnt couldnt shouldnt aint thats whats hes shes theyre youre weve theyve youve theres lets').split(' '));
// Older English, mapped word by word so a phrase matches either translation.
const plainMap = (o) => Object.assign(Object.create(null), o); // so "constructor" is just a word
const OLD = plainMap({ thou: 'you', thee: 'you', ye: 'you', thy: 'your', thine: 'your', hath: 'has', doth: 'does', unto: 'to', shalt: 'shall', art: 'are', hast: 'have', saith: 'says', });
const IRREGULAR = plainMap({ wept: 'weep', gave: 'give', given: 'give', forgave: 'forgive', forgiven: 'forgive', fell: 'fall', fallen: 'fall', chose: 'choose', chosen: 'choose', spoke: 'speak', spoken: 'speak', spake: 'speak', knew: 'know', known: 'know', slept: 'sleep', died: 'die', dying: 'die', dies: 'die', dead: 'die', lying: 'lie', lies: 'lie', lied: 'lie', thought: 'think', taught: 'teach', brought: 'bring', sought: 'seek', found: 'find', lost: 'lose', losing: 'lose', sang: 'sing', sung: 'sing', broke: 'break', broken: 'break', brake: 'break', sent: 'send', led: 'lead', ran: 'run', sold: 'sell', forgot: 'forget', forgotten: 'forget', forgat: 'forget', wrote: 'write', written: 'write', writing: 'write', built: 'build', stole: 'steal', stolen: 'steal', made: 'make', making: 'make', went: 'go', gone: 'go', came: 'come', coming: 'come', saw: 'see', seen: 'see', heard: 'hear', kept: 'keep', held: 'hold', stood: 'stand', understood: 'understand', sat: 'sit', ate: 'eat', eaten: 'eat', drank: 'drink', drunk: 'drink', began: 'begin', begun: 'begin', rose: 'rise', risen: 'rise', rising: 'rise', arose: 'arise', arisen: 'arise', drove: 'drive', driven: 'drive', rode: 'ride', ridden: 'ride', bore: 'bear', borne: 'bear', wore: 'wear', worn: 'wear', tore: 'tear', torn: 'tear', swore: 'swear', sworn: 'swear', sware: 'swear', took: 'take', taken: 'take', shook: 'shake', shaken: 'shake', forsook: 'forsake', forsaken: 'forsake', bound: 'bind', fought: 'fight', bought: 'buy', caught: 'catch', fed: 'feed', fled: 'flee', felt: 'feel', left: 'leave', met: 'meet', paid: 'pay', laid: 'lay', said: 'say', told: 'tell', slew: 'slay', slain: 'slay', smote: 'smite', smitten: 'smite', struck: 'strike', stricken: 'strike', grew: 'grow', grown: 'grow', threw: 'throw', thrown: 'throw', blew: 'blow', blown: 'blow', drew: 'draw', drawn: 'draw', flew: 'fly', flown: 'fly', swam: 'swim', hid: 'hide', hidden: 'hide', bit: 'bite', bitten: 'bite', dwelt: 'dwell', knelt: 'kneel', lent: 'lend', spent: 'spend', bent: 'bend', won: 'win', shone: 'shine', shot: 'shoot', sank: 'sink', sunk: 'sink', sprang: 'spring', sprung: 'spring', rang: 'ring', rung: 'ring', swollen: 'swell', wove: 'weave', woven: 'weave', woke: 'wake', awoke: 'awake', became: 'become', overcame: 'overcome', blest: 'bless', clung: 'cling', dug: 'dig', hung: 'hang', crept: 'creep', swept: 'sweep', begat: 'beget', begotten: 'beget', bade: 'bid', bidden: 'bid', trod: 'tread', trodden: 'tread', dealt: 'deal', meant: 'mean', men: 'man', women: 'woman', children: 'child', feet: 'foot', teeth: 'tooth', oxen: 'ox', wives: 'wife', lives: 'life', knives: 'knife', thieves: 'thief', wolves: 'wolf', calves: 'calf', halves: 'half', leaves: 'leaf', loaves: 'loaf', sheaves: 'sheaf', brethren: 'brother', mice: 'mouse', geese: 'goose', using: 'use', clad: 'clothe', peoples: 'people', withheld: 'withhold', upheld: 'uphold', beheld: 'behold', withdrew: 'withdraw', withdrawn: 'withdraw', foretold: 'foretell', overthrew: 'overthrow', overthrown: 'overthrow', hewn: 'hew', sown: 'sow', sewn: 'sew', shorn: 'shear', spun: 'spin', stank: 'stink', stunk: 'stink', strove: 'strive', striven: 'strive', hooves: 'hoof', older: 'old', oldest: 'old', withstood: 'withstand', partook: 'partake', undertook: 'undertake', foresaw: 'foresee', foreseen: 'foresee', misled: 'mislead', sawed: 'saw', sawn: 'saw', tied: 'tie', ties: 'tie', tying: 'tie', does: 'do', doing: 'do', done: 'do', doeth: 'do', doest: 'do', doer: 'do', doers: 'do' });
// Words that look like a longer form of another word but aren't.
const WHOLE = new Set(('evening morning earring nothing something anything everything during being offspring herring darling witness harness business likeness wilderness '
  + 'wicked naked sacred hundred seed deed need indeed news thus jesus moses james always perhaps besides species mars means clothing goods as is was his this us yes '
  + 'kindness highness shed feed bored bleed breed speed weed reed greed creed exceed proceed succeed daily verily family ceiling king ring wing sing bring thing spring string swing cling sting singed jared blackness').split(' '));

const clean = (s) => String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/['’‘]/g, '').replace(/(\d),(?=\d{3})/g, '$1').replace(/[^a-z0-9]+/g, ' ').trim();
// British spellings, in every form: "honour", "honourable", "counsellors".
const american = (w) => (w.includes('our') ? w.replace(/^((?:dis|un)?(?:neighb|fav|hon|lab|endeav|sav|savi|behavi|col|hum|rum|arm|vap|clam|val|splend|harb|tum|od|vig))our/, '$1or') : w).replace(/^counsello/, 'counselo').replace(/^judgement/, 'judgment');
const words = (s) => clean(String(s == null ? '' : s).replace(/(\w)['’‘]ll\b/gi, '$1 will')).split(' ').filter(Boolean).map((w) => OLD[w] || american(w));

// Reduces a word to its base form, but only to a base that is itself a known word, so "hades" never becomes "had".
function rooter(known) {
  const memo = new Map();
  const find = (w) => {
    if (IRREGULAR[w]) return IRREGULAR[w];
    if (WHOLE.has(w) || w.length < 4) return w;
    const pick = (...list) => list.find((x) => x.length > 2 && known.has(x));
    const ending = (n) => { const x = w.slice(0, -n); return /([bdfgklmnprtz])\1$/.test(x) ? pick(x, x.slice(0, -1), x + 'e') : pick(x + 'e', x); };
    let base;
    if (/ily$/.test(w)) base = pick(w.slice(0, -3) + 'y');
    else if (/ies$/.test(w)) base = pick(w.slice(0, -3) + 'y');
    else if (/ied$/.test(w)) base = pick(w.slice(0, -3) + 'y');
    else if (/ness$/.test(w)) base = pick(w.slice(0, -4), w.slice(0, -4).replace(/i$/, 'y'));
    else if (/ing$/.test(w)) base = ending(3);
    else if (/ed$/.test(w)) base = ending(2);
    else if (/eth$/.test(w)) base = ending(3);
    else if (/es$/.test(w)) base = pick(w.slice(0, -1), /(s|x|z|ch|sh|o)es$/.test(w) ? w.slice(0, -2) : '');
    else if (/[^su]s$/.test(w)) base = pick(w.slice(0, -1));
    return base || w;
  };
  return (w) => { let r = memo.get(w); if (r === undefined) memo.set(w, r = find(w)); return r; };
}

// Edit distance of 1, or 2 for longer words, counting swapped neighbours as one edit.
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let pp = []; let p = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const c = [i]; let best = i;
    for (let j = 1; j <= b.length; j++) {
      c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1);
      if (c[j] < best) best = c[j];
    }
    if (best > max) return max + 1;
    pp = p; p = c;
  }
  return p[b.length];
}

// Searches where a list of word matches could hurt someone. They get a few comforting verses instead, and the page
// offers an ordinary search as well. Patterns see lower-case text without apostrophes. "crisis" and "abuse" also show
// where to get help, so those are broad on purpose.
const any = (...list) => new RegExp(`\\b(?:${list.join('|')})\\b`);
const ME = '(?:i|im|id|ive|ill|just)(?: \\w+){0,3}';
const GO_ON = 'go on(?! (?:holidays?|vacation|trips?|mission|(?:a|the|my|this|our) (?:trip|date|diet|cruise|holiday|mission|retreat|vacation)|without (?:jesus|god|christ|the lord|him)))';
const LIVING = 'living(?! (?:alone|here|in sin|with (?:my|our|his|her|him|them|people|room\\w*|parents)|in (?:(?:a|an|my|this|the) )?(?:\\w+ )?(?:house|home|flat|city|town|apartment|country)))';
const CHILD = '(?:grand|step)?(?:baby|babies|son|daughter|child|children|kid|kids|newborn|infant|twins?|toddler|boy|girl)';
const CHILDREN = '(?:grand|step)?(?:sons|daughters|boys|girls|infants|newborns|toddlers)'; // "my sons dog" is not a child, so these need a stricter pattern
const CARE = [
  // Someone else's suicide: sympathy, and a helpline too.
  { kind: 'bereaved', test: any('(?:my|our) (?:\\w+ ){1,4}?(?:(?:committed|died (?:by|from|of)) suicide|(?:took|taken|ended) (?:his|her|their) (?:own )?li(?:fe|ves)|(?:killed|hanged|hung|shot) (?:himself|herself|themselves|themself))', '(?:lost|losing) (?:\\w+ ){1,4}to suicide'),
    refs: ['Psalm 34:18', 'Matthew 5:4', '2 Corinthians 1:3-4', 'Psalm 147:3', 'Romans 8:38-39', 'Revelation 21:4'] },
  { kind: 'crisis', test: any('suicid\\w*', 'unalive', '(?<!\\d |many |few |of )kms', 'self ?harm\\w*', '(?:kill|hang|hurt|cut|harm|shoot|drown|starv)(?:t?ing|e)? my ?self', '(?:end|ending|ended|take|taking|took) my (?:own )?life(?! and let)', '(?:end|ending) it all', '(?:slit|slitting|cut|cutting|slash\\w*) my (?:own )?wrists?', 'slit(?:ting)? my', '(?:kill|hang|shoot|hurt|harm|cut)(?:t?ing)? (?:himself|herself|themselves|themself)', 'wants to die(?! for| to)', 'sleep and (?:never|not) wake(?: up)?', 'wish i (?:wasnt|werent|was not|were not) (?:alive|here|born)', '(?:world|everyone|everybody|family|they|people|kids|children)(?: \\w+){0,3} better (?:off )?without me',
    `${ME} (?:want|wanna|wanting|wish|ready|better|rather|should|deserve|feel like|need|going)(?: to| i was| i were| off| be| just){0,3} (?:die|dead|dying)(?! for| to (?:self|sin))`, '(?:want|wanna|wanting) (?:to |2 )?(?:die|be dead)(?! for| to (?:self|sin|my))(?<!not want to die)(?<!t want to die)',
    '(?:wish|wishing) i (?:was|were|had|had never|was never|were never)(?: \\w+)? (?:dead|died|born(?! again))', 'wish i (?:could|would|might)(?: just)? die(?! for| to)', '(?:dont|do not|no longer|cant|cannot|not) (?:want|wanna|wish|go on|bear)(?: to)? ?(?:live|living|be alive|be here|exist|wake up(?! early| at| for)|' + GO_ON + ')', 'i (?:cant|cannot) ' + GO_ON, '(?:cant|cannot) live (?:any ?more|any longer|like this)',
    'no (?:reason|point|will)(?: \\w+)? (?:to live|to go on|in living|living)', '(?:life|living) (?:isnt|is not|not)(?: \\w+)? worth(?: living| it)?', 'not worth living', 'nothing (?:left )?to live for', '(?:dont|do not) deserve to (?:live|be alive)', 'let me die', 'never wake up(?! early| late| at| on| for)', '(?:want|wish) (?:my )?life to (?:end|be over)', 'better off (?:dead|without me)', 'better for me to die', 'tired of (?:being alive|life|' + LIVING + ')', 'hate (?:my life|being alive|' + LIVING + ')',
    'why am i (?:still )?alive', '(?:miss|care|care about|notice) (?:me )?if i (?:died|was dead|were dead|was gone)', 'jump off a (?:bridge|building|cliff|roof)', 'overdos(?:e|ed|ing)'),
  refs: ['Psalm 34:18', 'Psalm 42:11', 'Isaiah 41:10', 'Matthew 11:28', 'Psalm 40:1-2', 'Lamentations 3:22-23', 'Romans 8:38-39'] },
  { kind: 'abuse', test: any('rap(?:ed?|es|ing|ist)', '(?:has|have|had|keeps|kept) (?:\\w+ )?(?:beaten|beating|hitting|hurting) me', 'beaten by my', 'threat\\w* to (?:kill|hurt|beat|harm) me', '(?:husband|wife|partner|boyfriend|girlfriend|dad|father|stepdad|stepfather|mum|mom|mother|ex) (?:is|gets|was|has been) (?:\\w+ )?violent', 'molest\\w*', '(?:sexual\\w*|domestic\\w*|physical\\w*|emotional\\w*|verbal\\w*|mental\\w*|financial\\w*|spiritual\\w*|child) (?:abus\\w*|assault\\w*|harass\\w*|violence)', '(?<!drug |alcohol |substance |self )abuse(?! of)', 'is (?:\\w+ )?abusive', 'forc(?:es|ed|ing) me to (?:have sex|sleep with)', '(?:afraid|scared|frightened|terrified) of my (?:husband|wife|partner|boyfriend|girlfriend|dad|father|stepdad|stepfather|mum|mom|mother)(?! in heaven)', '(?:been|being|was|am|im) (?:\\w+ )?(?:abused|assaulted)', '(?:i was|i am|im|ive been|i have been|i keep getting) (?:\\w+ )?beaten(?! with rods)', 'abus(?:es|ed|ive to|ing) me', '(?:hits|hit|beats|beat|hurts|chokes|choked|strangled|strangles|kicks|kicked|punches|punched|slaps|slapped|threatens) me', 'abusive (?:\\w+ )?(?:husband|wife|partner|boyfriend|girlfriend|father|mother|dad|mum|mom|parents?|relationship|marriage|home)', 'incest'),
  refs: ['Psalm 9:9', 'Psalm 34:18', 'Psalm 10:17-18', 'Psalm 72:14', 'Psalm 11:5', 'Psalm 147:3', 'Isaiah 41:10'] },
  { kind: 'loss', test: any('(?:my|our) (?:\\w+ ){0,3}' + CHILD + '(?: \\w+){0,2} (?:died(?! for)|dead|die(?! for| to)|dying(?! to)|passed away|killed|murdered|drowned|stillborn)', '(?:baby|child|infant|pregnancy) loss', '(?:cot|crib|infant) death', '(?:lost|losing|lose|buried|burying) (?:my|our|a|the) (?:\\w+ ){0,2}(?!baby (?:weight|fat|teeth|tooth))(?:' + CHILD + '|pregnancy)(?! (?:in|at) (?:a|the) (?:shop|store|supermarket|mall|park|crowd|airport|market))', '(?:my|our) (?:\\w+ ){0,2}' + CHILDREN + '(?: (?:have|had|has|both|all|just|were|are|recently|suddenly)){0,3} (?:died(?! for)|dead|dying(?! to)|passed|killed|murdered|drowned)', '(?:my|our) (?:\\w+ ){0,2}' + CHILD + ' (?:has |just |recently |suddenly ){0,2}passed(?: on| suddenly| last| yesterday|$)', '(?:lost|buried) (?:my|our|both my|both our) (?:\\w+ ){0,2}' + CHILDREN + '(?= (?:to|in|last|when|this|during)|$)', 'stillb(?:orn|irth)', 'miscarr\\w*', '(?:death|loss) of (?:my|our|a) (?:\\w+ )?(?:baby|son|daughter|child)'),
  refs: ['Psalm 34:18', 'Matthew 5:4', '2 Corinthians 1:3-4', 'Isaiah 40:11', 'Matthew 19:14', 'Psalm 147:3', 'Revelation 21:4'] },
  { kind: 'infertility', test: any('infertil\\w*', '(?:cant|cannot|unable to|not able to|(?:i|we|ill|well|may|might|will|could) never) (?:i |we |she )?(?:have|get|conceive|bear)(?: a| any| our own| my own)? ?(?:children|child|kids|babies|baby|pregnant)?(?<=children|child|kids|babies|baby|pregnant|conceive)', '(?:struggling|struggled|struggle|unable|failing|failed) (?:\\w+ )?to conceive', 'never be a (?:mum|mom|mother|dad|father|parent)', 'trying (?:to conceive|to get pregnant|to have (?:a |another )?(?:baby|babies|child|children|kids)|for (?:a|another) (?:baby|child))', 'ivf'),
  refs: ['Psalm 34:18', '1 Samuel 1:10', 'Psalm 62:8', 'Psalm 56:8', 'Romans 12:12', 'Isaiah 41:10'] },
];
// Violent verses about children, never offered as a "similar meaning".
const NOT_OFFERED = ['Psalm 137:9', 'Isaiah 13:16', 'Hosea 13:16', '2 Kings 8:12', 'Nahum 3:10'];

// Book names that open the book although the Bible also uses them as words.
const BOOKS = new Set(['romans', 'hebrews', 'psalms', 'matthew', 'luke', 'song of songs', 'song of solomon']);

function createSearch({ bsb, kjv, lexicon = null, verseWords = null, topics = [], situations = [], synonyms = { words: {}, phrases: {}, close: [], common: '' }, parseReference }) {
  // ---- verses ----
  const at = []; const start = [];
  bsb.forEach((book, b) => { start.push([]); book.forEach((ch, c) => { start[b].push(at.length); ch.forEach((_, v) => at.push([b, c, v])); }); });
  const N = at.length;
  const bookNames = parseReference.books;
  const refOf = (d) => { const [b, c, v] = at[d]; const n = bookNames[b].name; return `${n === 'Psalms' ? 'Psalm' : n} ${c + 1}:${v + 1}`; };
  // Reads a reference, and checks that its chapters and verses are in the text.
  const readRef = (ref) => {
    const r = parseReference(ref); if (!r) return null;
    const book = bsb[r.bookNumber - 1]; const first = book[r.chapter - 1]; const end = book[(r.endChapter || r.chapter) - 1];
    const ok = (ch, v) => ch && (v === null || v === undefined || (v >= 1 && v <= ch.length));
    return ok(first, r.verse) && ok(end, r.endVerse) ? r : null;
  };
  const docsOf = (ref) => { // every verse in a reference, or [] if it can't be read
    const r = readRef(ref); if (!r) return [];
    const b = r.bookNumber - 1; const ec = (r.endChapter || r.chapter) - 1;
    const from = start[b][r.chapter - 1] + (r.verse ? r.verse - 1 : 0);
    const last = r.endVerse || (r.endChapter ? bsb[b][ec].length : r.verse || bsb[b][ec].length);
    const to = Math.min(start[b][ec] + last - 1, start[b][ec] + bsb[b][ec].length - 1);
    const out = []; for (let d = from; d <= to; d++) out.push(d);
    return out;
  };

  const vocabulary = new Set();
  for (const bible of [bsb, kjv]) for (const book of bible) for (const ch of book) for (const v of ch) for (const w of words(v)) vocabulary.add(w);
  for (const k of [...Object.keys(synonyms.words), ...Object.values(synonyms.words).flatMap((v) => v.split(' '))]) vocabulary.add(k);
  if (lexicon) for (const l of lexicon) for (const w of words(l[3])) vocabulary.add(w);
  const root = rooter(vocabulary);

  // ---- text index: one per translation ----
  const hardship = / (?:suffer|afflict|endur|pain|persecut|distress|anguish|tortur|torment|hardship|troubl|hurt|harm|punish|loss|mistreat|abus|oppress|bear |bore |tribulation)/;
  const index = [bsb, kjv].map((bible) => {
    const posting = new Map(); const len = new Uint16Array(N); const flat = new Array(N); let total = 0;
    for (let d = 0; d < N; d++) {
      const [b, c, v] = at[d]; const ws = words(bible[b][c][v]); flat[d] = ` ${ws.join(' ')} `;
      len[d] = ws.length; total += ws.length;
      const allow = bible === kjv && !hardship.test(` ${words(bsb[b][c][v]).join(' ')} `); // the KJV also uses "suffer" to mean "allow"
      const tf = new Map(); for (const w of ws) { const t = root(w); if (allow && t === 'suffer') continue; tf.set(t, (tf.get(t) || 0) + 1); }
      for (const [t, n] of tf) { let p = posting.get(t); if (!p) posting.set(t, p = []); p.push(d, n); }
    }
    return { posting, len, flat, avg: total / N };
  });
  const df = (t) => Math.max(...index.map((x) => (x.posting.get(t) || []).length / 2));
  const idf = (n) => Math.log(1 + (N - n + 0.5) / (n + 0.5));
  const inText = (t, d) => index.some((x) => x.sets?.get(t)?.has(d));
  const cacheSet = (t) => index.forEach((x) => { x.sets = x.sets || new Map(); if (!x.sets.has(t)) { const p = x.posting.get(t) || []; const s = new Set(); for (let i = 0; i < p.length; i += 2) s.add(p[i]); x.sets.set(t, s); } });

  // ---- synonyms and spelling ----
  const syn = new Map(); // "died" and "dying" share a root, so their lists are joined
  for (const [k, v] of Object.entries(synonyms.words)) syn.set(root(k), [...new Set([...(syn.get(root(k)) || []), ...v.split(' ')])]);
  // Typos are corrected only to words people often search for. Correcting to any Bible word gives results that are
  // wrong and sometimes offensive, because many modern words are one letter away from an unrelated Bible word.
  const real = new Set((synonyms.real || '').split(' ')); // modern words that are not typos
  const targets = [...new Set([...Object.keys(synonyms.words), ...synonyms.close.join(' ').split(' '), ...synonyms.common.split(' ')])].filter((w) => w.length > 4);
  // Every word in the same family, so "dead" counts as visible when someone types "died".
  const kin = new Map();
  const close = new Map(); // near-synonyms only: safe to follow into Hebrew and Greek
  for (const group of synonyms.close) { const g = [...new Set(group.split(' ').map(root))]; for (const t of g) close.set(t, [...new Set([...(close.get(t) || []), ...g.filter((x) => x !== t)])]); }
  for (const [k, v] of syn) for (const l of v.map(root)) { for (const [a, b] of [[k, l], [l, k]]) { if (!kin.has(a)) kin.set(a, new Set()); kin.get(a).add(b); } }
  const spelling = new Map(); // root -> a word people would recognise
  for (const w of [...synonyms.close.join(' ').split(' '), ...Object.keys(synonyms.words)]) if (!spelling.has(root(w))) spelling.set(root(w), w);
  const known = (t) => df(t) > 0 || syn.has(t);
  function correct(w) {
    if (w.length < 5 || real.has(w)) return null;
    let best = null; let least = w.length >= 12 ? 3 : 2;
    for (const t of targets) { if (t[0] !== w[0] || t === w) continue; const k = distance(w, t, least - 1); if (k < least) { least = k; best = t; } }
    return best;
  }
  const spell = (t) => spelling.get(t) || t;

  // ---- curated topics and situations ----
  const curated = [...topics.map((t) => ({ kind: 'topic', name: t.topic, question: t.question, answer: t.answer, refs: t.references, keys: t.topic })),
    ...situations.map((s) => ({ kind: s.kind || 'situation', name: s.phrase, question: '', answer: s.answer, refs: s.refs, keys: s.phrase }))]
    .map((c) => ({ ...c, terms: [...new Set(words(c.keys).filter((w) => !STOP.has(w)).map(root))], docs: c.refs.map(docsOf) }));
  const popular = new Set(curated.flatMap((c) => c.docs.flat()));

  // ---- Strong's index ----
  let strong = null;
  if (lexicon && verseWords) {
    const docs = lexicon.map(() => []); const shown = new Map(); // English root -> Map(word index -> times rendered that way)
    const add = (t, i) => { let m = shown.get(t); if (!m) shown.set(t, m = new Map()); m.set(i, (m.get(i) || 0) + 1); };
    for (let d = 0; d < N; d++) {
      const [b, c, v] = at[d]; const a = verseWords[b][c][v];
      for (let k = 0; k < a.length; k += 2) {
        const list = docs[a[k]]; if (list[list.length - 1] !== d) list.push(d);
        for (const w of new Set(words(a[k + 1]))) if (!STOP.has(w)) add(root(w), a[k]);
      }
    }
    const gloss = new Map(); // English root -> word indexes whose dictionary gloss uses it
    lexicon.forEach((l, i) => { for (const w of new Set(words(l[3]))) if (!STOP.has(w)) { const t = root(w); if (!gloss.has(t)) gloss.set(t, []); gloss.get(t).push(i); } });
    strong = { docs, shown, gloss };
  }
  const isName = (l) => /^[A-Z]/.test(l[3]);
  const base = (id) => id.slice(0, 5);
  function wordInfo(i) {
    const [id, original, sound, meaning, definition] = lexicon[i]; const n = Number(id.slice(1, 5)); const greek = id[0] === 'G';
    const own = greek ? n <= 5624 : n <= 8674; // numbers above these are STEPBible's own, not Strong's
    return { strongs: `${id[0]}${n}`, language: greek ? 'Greek' : 'Hebrew', original, sound, meaning, definition, verses: strong.docs[i].length,
      link: own ? `https://www.blueletterbible.org/lexicon/${id[0].toLowerCase()}${n}/kjv/${greek ? 'tr' : 'wlc'}/0-1/` : null };
  }
  // Hebrew and Greek words that carry the meaning of an English word, with how closely (0 to 1).
  function originals(t) {
    const out = new Map(); if (!strong) return out;
    for (const i of strong.gloss.get(t) || []) {
      const n = words(lexicon[i][3]).filter((w) => !STOP.has(w)).length;
      // A gloss that no verse is ever translated with is weaker evidence.
      if (!isName(lexicon[i])) out.set(i, (n <= 1 ? 1 : n === 2 ? 0.7 : 0.4) * (strong.shown.get(t)?.has(i) ? 1 : 0.6));
    }
    for (const [i, n] of strong.shown.get(t) || []) {
      const share = n / strong.docs[i].length;
      if (n >= 2 && share >= 0.15 && !isName(lexicon[i])) out.set(i, Math.max(out.get(i) || 0, Math.min(0.75, 0.4 + share)));
    }
    return out;
  }
  const renderedAs = (i, d) => { const [b, c, v] = at[d]; const a = verseWords[b][c][v]; const k = a.findIndex((x, j) => j % 2 === 0 && x === i); return k < 0 ? '' : a[k + 1]; };

  // ---- results ----
  const verse = (d) => { const [b, c, v] = at[d]; return { id: d, reference: refOf(d), bsb: bsb[b][c][v], kjv: kjv[b][c][v] }; };
  function originalWords(d) {
    if (!strong) return [];
    const [b, c, v] = at[d]; const a = verseWords[b][c][v]; const seen = new Set(); const out = [];
    for (let k = 0; k < a.length; k += 2) if (!seen.has(a[k])) { seen.add(a[k]); out.push({ key: a[k], shown: a[k + 1], ...wordInfo(a[k]) }); }
    return out;
  }
  function versesWith(key, { limit = 20, skip = null } = {}) {
    if (!strong || !strong.docs[key]) return [];
    return [...strong.docs[key]].filter((d) => d !== skip).sort((a, b) => popular.has(b) - popular.has(a) || a - b).slice(0, limit).map((d) => ({ ...verse(d), shown: renderedAs(key, d) }));
  }

  function plan(text) {
    const raw = words(String(text || '').slice(0, 500)); const joined = ` ${raw.join(' ')} `;
    const extra = [];
    for (const [p, v] of Object.entries(synonyms.phrases)) if (joined.includes(` ${p} `)) extra.push(...v.split(' '));
    const corrected = []; const missing = []; const seen = new Set(); const terms = [];
    const filler = raw.every((w) => STOP.has(w));
    for (const w of raw) {
      if (STOP.has(w) && !filler) continue;
      let t = root(w); let fixed = null;
      if (!known(t)) { const f = correct(w); if (f) { corrected.push([w, f]); t = root(f); fixed = f; } }
      if (seen.has(t)) continue; seen.add(t);
      // A word that is nowhere in the text would otherwise outweigh every word that is.
      if (!df(t) && !syn.has(t) && !(strong && originals(t).size)) { missing.push(w); continue; }
      const like = [...new Set((syn.get(t) || []).map(root))].filter((x) => x !== t);
      terms.push({ word: fixed || w, t, like, idf: idf(Math.max(1, df(t))), close: (close.get(t) || []).filter((x) => x !== t), fixed: Boolean(fixed), found: df(t) > 0 });
    }
    return { raw, joined, filler, terms: terms.slice(0, 24), extra: [...new Set(extra.map(root))].filter((x) => !seen.has(x)), corrected, missing };
  }

  function search(text, { limit = 10, meaningLimit = 10, useCurated = true, care = true } = {}) {
    const query = String(text || '').trim();
    const empty = { query, mode: 'search', text: [], textTotal: 0, meaning: [], meaningTotal: 0, topic: null, corrected: [], missing: [], care: null };
    if (!query) return { ...empty, mode: 'empty' };

    // 1. Direct lookups
    const num = /^([gh])\s*0*(\d{1,4})$/i.exec(query);
    if (num && strong) {
      const want = num[1].toUpperCase() + num[2].padStart(4, '0');
      const keys = lexicon.map((l, i) => i).filter((i) => base(lexicon[i][0]) === want);
      const docs = [...new Set(keys.flatMap((i) => strong.docs[i]))].sort((a, b) => popular.has(b) - popular.has(a) || a - b);
      return { ...empty, mode: 'strongs', asked: num[1].toUpperCase() + num[2], words: keys.map((i) => ({ key: i, ...wordInfo(i) })), textTotal: docs.length,
        text: docs.slice(0, limit).map((d) => { const i = keys.find((k) => renderedAs(k, d)) ?? keys[0]; return { ...verse(d), grade: 'closest', reason: `${wordInfo(i).sound}, here “${renderedAs(i, d)}”` }; }) };
    }
    // "psalm 23 verse 4" and "john chapter 3" are references too; so is "John 3:16, 17".
    const asRef = query.replace(/^(?:please )?(?:read|open|show me|show|find|look up|go to|explain|what (?:does|is)) /i, '').replace(/\s*\?+$/, '').replace(/ (?:say|mean|about)$/i, '').replace(/[\s,(]+(?:kjv|nkjv|niv|esv|nlt|nasb|bsb|csb|nrsv|asv|web|amp|msg)\)?$/i, '')
      .replace(/^(i{1,3}) (?=(?:sam|kings|kgs|chr|cor|thes|tim|pet|john|jn))/i, (m, n) => `${n.length} `).replace(/\bchapter\b/i, ' ').replace(/[,\s]+(?:verses?|vv?\.)\s*(?=\d)/i, ':').replace(/(:\s*\d+) (?:to|through) (?=\d)/i, '$1-').replace(/\s+/g, ' ');
    // Several references, or several verses of one chapter: "John 3:16, Romans 8:28", "John 3:16-18, 20", "John 3:16; 17".
    let chapter = '';
    const parts = asRef.split(/\s*;\s*|\s*(?:,|&|\band\b)\s*(?=(?:[1-3]\s*)?[a-z]|\d+(?:\s*[-–—]\s*\d+)?\s*(?:$|[,;&]|and\b))/i).filter(Boolean).map((p) => {
      const own = /^(.*[a-z].*\d+\s*[:.]\s*)\d+/i.exec(p); if (own) chapter = own[1];
      return chapter && /^\d+(?:\s*[-–—]\s*\d+)?$/.test(p) ? chapter + p : p;
    });
    // A bare book name opens its first chapter, unless it is also an ordinary word, such as Job or Mark.
    const title = clean(asRef.replace(/^(the )?book of /i, '')).replace(/^(first|1st) /, '1 ').replace(/^(second|2nd) /, '2 ').replace(/^(third|3rd) /, '3 ');
    const near = (x) => distance(title, clean(x.name), title.length >= 11 ? 2 : 1) <= (title.length >= 11 ? 2 : 1);
    const exact = bookNames.find((x) => clean(x.name) === title);
    const book = exact || (title.length >= 6 && !real.has(title) && !vocabulary.has(title) && !title.includes(' ') ? bookNames.find((x) => x.name.length >= 6 && near(x)) : null);
    if (book && !exact) empty.corrected = [{ from: title, to: book.name }];
    if (book && (/^\d/.test(title) || /book of /i.test(query) || BOOKS.has(title) || !vocabulary.has(title))) parts.splice(0, parts.length, `${book.name} 1`);
    if (parts.every((p) => readRef(p))) {
      const docs = [...new Set(parts.flatMap(docsOf))];
      return { ...empty, mode: 'reference', textTotal: docs.length, text: docs.slice(0, Math.max(limit, 40)).map((d) => ({ ...verse(d), grade: 'closest', reason: 'The passage you asked for' })) };
    }
    const shape = /^\s*((?:[1-3]\s*)?[a-z][a-z.\s]*?)\s*\d+(?:\s*[:.v]\s*\d+)?(?:\s*[-–—]\s*\d+(?:\s*[:.]\s*\d+)?)?\s*$/i.exec(parts[0]);
    if (shape && parseReference(`${shape[1]} 1`)) return { ...empty, mode: 'noreference' };

    const q = plan(query);
    // Checked again after spelling is corrected, so "sucide" is understood.
    const plain = clean(query); const mended = q.corrected.reduce((t, [from, to]) => t.replace(from, to), plain);
    let need = CARE.find((c) => c.test.test(plain) || c.test.test(mended));
    // Someone quoting a verse wants that verse. "It is better for me to die" is Jonah, but still shows where to get help.
    // Short quotations about anything else count as the visitor's own words: "My daughter has just died" is also Matthew 9:18.
    const quoted = need && q.raw.length >= (need.kind === 'crisis' ? 5 : 8) && index.some((x) => x.flat.some((v) => v.includes(q.joined)));
    if (quoted && need.kind !== 'crisis') need = null;
    if (need) empty.care = need.kind;
    if (need && care && !quoted) return { ...empty, mode: 'care', textTotal: need.refs.length, text: need.refs.flatMap(docsOf).map((d) => ({ ...verse(d), grade: 'strong', reason: 'For comfort and hope' })) };

    const scores = new Map(); // doc -> { s, own:Set, like:Set, phrase }
    const hit = (d) => { let h = scores.get(d); if (!h) scores.set(d, h = { s: 0, own: new Set(), like: new Set(), phrase: false, curated: null }); return h; };

    // 2. The whole text as a phrase
    if (q.raw.length >= 2) {
      for (const x of index) for (let d = 0; d < N; d++) if (x.flat[d].includes(q.joined)) { const h = hit(d); h.phrase = true; if (x === index[0]) h.first = true; }
    }

    // 3. Split words, then synonyms at a lower weight
    const bm = (t, weight, mark) => {
      const best = new Map(); const w = idf(Math.max(1, df(t)));
      for (const x of index) { const p = x.posting.get(t); if (p) for (let i = 0; i < p.length; i += 2) {
        const s = w * (p[i + 1] * 2.2) / (p[i + 1] + 1.2 * (0.4 + 0.6 * x.len[p[i]] / x.avg));
        if (s > (best.get(p[i]) || 0)) best.set(p[i], s);
      } }
      for (const [d, s] of best) mark(d, s * weight);
    };
    const per = new Map(); // best score for each query word in each verse, so synonyms never add up past the word itself
    q.terms.forEach((x, n) => {
      const put = (own) => (d, s) => { const k = d * 32 + n; if (s > (per.get(k) || 0)) { hit(d).s += s - (per.get(k) || 0); per.set(k, s); } (own ? hit(d).own : hit(d).like).add(n); };
      bm(x.t, 1, put(true));
      for (const l of x.like) bm(l, 0.5, put(false));
    });
    q.extra.forEach((t) => bm(t, 0.5, (d, s) => { hit(d).s += s; }));

    // 5. Curated topics and situations that match the text
    const total = q.terms.reduce((n, x) => n + x.idf, 0) || 1;
    let topic = null; let topicScore = 0; const theme = new Set(); // words that carry the main idea of a sentence
    if (useCurated && q.terms.length) for (const c of curated) {
      if (!c.terms.length) continue;
      const own = c.terms.filter((k) => q.terms.some((x) => x.t === k)); const like = c.terms.filter((k) => !own.includes(k) && (q.terms.some((x) => x.like.includes(k)) || q.extra.includes(k)));
      const fit = (own.length + 0.8 * like.length) / c.terms.length; if (fit < 0.5) continue;
      const cover = q.terms.filter((x) => c.terms.includes(x.t) || x.like.some((l) => c.terms.includes(l))).reduce((n, x) => n + x.idf, 0) / total;
      const strength = fit * (0.4 + 0.6 * cover);
      c.docs.forEach((docs, rank) => docs.forEach((d) => { const h = hit(d); const b = strength * (1 - 0.5 * rank / c.docs.length); if (!h.curated || b > h.curated.b) h.curated = { b, name: c.name }; }));
      if (strength >= 0.45) c.terms.forEach((k) => theme.add(k));
      if (c.kind === 'topic' && strength > topicScore && strength >= 0.55) { topicScore = strength; topic = c; }
    }

    const raw1 = q.raw.length; const typed = clean(query);
    const top = q.terms.reduce((n, x) => n + x.idf, 0) || 4;
    const ranked = [];
    for (const [d, h] of scores) {
      const cover = q.terms.reduce((n, x, i) => n + (h.own.has(i) ? x.idf : h.like.has(i) ? 0.5 * x.idf : 0), 0) / total;
      // Judge each translation by itself, so the reason is true of the wording on screen. The BSB wins a tie.
      const by = index.map((y) => q.terms.filter((x, i) => h.own.has(i) && (cacheSet(x.t), y.sets.get(x.t).has(d)))); const share = by.map((l) => l.reduce((n, x) => n + x.idf, 0) / total);
      const inKjv = h.phrase ? !index[0].flat[d].includes(q.joined) : share[1] > share[0] || !bsb[at[d][0]][at[d][1]][at[d][2]];
      const ownCover = share[inKjv ? 1 : 0];
      let s = h.s * (0.35 + 0.65 * cover) + (h.curated ? h.curated.b * (5 + 0.9 * top) : 0) + (popular.has(d) ? 0.6 : 0);
      if (h.phrase) s += 6 + top + (h.first ? 3 : 0);
      const fixed = q.terms.some((x) => x.fixed); // a guess at the spelling is never a closest match
      let grade = null; let reason = '';
      const used = by[inKjv ? 1 : 0].map((x) => x.word);
      const said = (w) => index[inKjv ? 1 : 0].flat[d].includes(` ${w} `); const quote = (list) => list.map((w) => `${said(w) ? '' : 'a form of '}“${w}”`).join(', ');
      if (h.phrase) { grade = 'closest'; reason = [bsb, kjv].some((x) => ` ${clean(x[at[d][0]][at[d][1]][at[d][2]])} `.includes(` ${typed} `)) ? 'Contains your exact words' : 'Contains your phrase in slightly different words'; }
      else if (ownCover >= 0.85) { grade = 'closest'; reason = q.terms.length > 1 ? 'Contains nearly all your words' : `Contains ${quote(used.slice(0, 1))}`; }
      else if (h.curated && h.curated.b >= 0.45) { grade = 'strong'; reason = `Chosen for ${h.curated.name.toLowerCase()}`; }
      else if (ownCover >= 0.5 && used.length > 1) { grade = 'strong'; reason = `Contains ${quote(used)}`; }
      else if (cover >= 0.3 || h.curated) { grade = 'likely'; reason = h.curated ? `Chosen for ${h.curated.name.toLowerCase()}` : used.length ? `Contains ${quote(used)}` : 'Uses a similar word'; }
      if (grade === 'closest' && (fixed || (!h.phrase && raw1 > 2 && q.terms.length === 1))) grade = 'strong'; // one real word out of several says less
      if (q.filler && !h.phrase && raw1 > 1) grade = grade && 'likely'; // "over and over": the words alone say little
      if (inKjv && reason.startsWith('Contains')) reason += ' in the KJV';
      if (grade) ranked.push({ d, s, grade, reason, translation: (inKjv && reason.endsWith('KJV')) || !bsb[at[d][0]][at[d][1]][at[d][2]] ? 'KJV' : 'BSB' });
    }
    const order = { closest: 0, strong: 1, likely: 2 };
    ranked.sort((a, b) => b.s - a.s || a.d - b.d);
    const picked = ranked.slice(0, limit);
    picked.sort((a, b) => order[a.grade] - order[b.grade] || b.s - a.s);

    // 4. Meaning: the same Hebrew or Greek word where the English does not show it
    const found = new Map();
    if (strong) {
      const block = new Set([...ranked.slice(0, limit).map((x) => x.d), ...NOT_OFFERED.flatMap(docsOf)]);
      q.terms.forEach((x, n) => {
        const list = originals(x.t);
        const through = new Map(); // the similar word that led here, so the page can say so
        for (const l of x.close) for (const [i, w] of originals(l)) if (0.7 * w > (list.get(i) || 0)) { list.set(i, 0.7 * w); through.set(i, spell(l)); }
        const weight = q.terms.length > 1 && (theme.has(x.t) || x.like.some((l) => theme.has(l))) ? 2 : 1;
        // "love" is still visible in "beloved", and "mercy" in "merciful"
        const short = x.word.replace(/(iness|ness|ful|ing|ed|y|e|s)$/, '');
        const part = short.length >= 4 ? short : x.word;
        // Three letters are too few to look for anywhere: "sin" is in "since". Allow only its own forms, as in "enjoy" and "joyful".
        const forms = part.length > 3 ? null : new RegExp(` (en|re)?${part}(s|n|d|ed|er\\w*|est|ful\\w*|less\\w*|ly|man|men|ness|ous\\w*|ner\\w*|n?ing|suits?|givers?|yers?|breakers?)? `);
        const visible = (d) => index.some((y) => (forms ? forms.test(y.flat[d]) : y.flat[d].includes(part)));
        const hide = [...new Set([x.t, ...x.like, ...x.close, ...(kin.get(x.t) || [])])]; hide.forEach(cacheSet);
        for (const [i, w] of list) {
          const rare = idf(strong.docs[i].length) / idf(1);
          for (const d of strong.docs[i]) {
            if (block.has(d) || !bsb[at[d][0]][at[d][1]][at[d][2]] || hide.some((t) => inText(t, d)) || visible(d)) continue;
            const s = weight * w * (0.5 + 0.5 * rare) * x.idf;
            let f = found.get(d); if (!f) found.set(d, f = new Map());
            if (!f.has(n) || f.get(n).s < s) f.set(n, { s, i, w, word: x.word, through: through.get(i) || null });
          }
        }
      });
    }
    const linked = [...found].map(([d, f]) => { const links = [...f.values()].sort((a, b) => b.s - a.s); return { d, links, s: links.reduce((n, l) => n + l.s, 0) + (popular.has(d) ? 0.8 : 0) }; }).sort((a, b) => b.s - a.s || a.d - b.d);
    const per2 = new Map(); const meaning = [];
    for (const x of linked) { // no more than three verses per original word, so one common word can't fill the list
      const k = base(lexicon[x.links[0].i][0]); if ((per2.get(k) || 0) >= 3) continue;
      per2.set(k, (per2.get(k) || 0) + 1); meaning.push(x); if (meaning.length >= meaningLimit) break;
    }
    return { ...empty, corrected: q.corrected.map(([from, to]) => ({ from, to })), missing: q.missing, textTotal: ranked.length, meaningTotal: linked.length,
      topic: topic ? { name: topic.name, question: topic.question, answer: topic.answer } : null,
      text: picked.map((x) => ({ ...verse(x.d), grade: x.grade, reason: x.reason, translation: x.translation })),
      meaning: meaning.sort((a, b) => (b.links[0].w >= 0.8) - (a.links[0].w >= 0.8) || b.s - a.s).map((x) => { const l = x.links[0]; const info = wordInfo(l.i);
        return { ...verse(x.d), grade: l.w >= 0.8 ? 'strong' : 'likely', for: l.word, through: l.through, key: l.i, shown: renderedAs(l.i, x.d), word: info }; }) };
  }
  return { search, originalWords, versesWith, size: N };
}

module.exports = { createSearch };
