'use strict';
// Recognises searches where a list of word matches could hurt someone: suicide and self-harm, abuse, the death of a
// child, infertility. They get a few comforting verses instead, and the page offers an ordinary search as well.
// "crisis", "bereaved" and "abuse" also show where to get help, so they lean towards showing it.
//
// How it works: contractions are spelled out and filler words dropped, so each idea needs one pattern rather than one
// per spelling ("I'd", "id", "I had"). Phrases known to be harmless are then removed, and what is left is tested.
// These are rules, not understanding: they will miss some wordings and catch some they should not.
// No regular expression lookbehind, which older versions of Safari cannot read.

const EXPAND = { im: 'i am', ive: 'i have', id: 'i would', ill: 'i will', dont: 'do not', doesnt: 'does not', didnt: 'did not', cant: 'can not', cannot: 'can not', couldnt: 'could not', wont: 'will not', wouldnt: 'would not',
  shouldnt: 'should not', isnt: 'is not', arent: 'are not', wasnt: 'was not', werent: 'were not', aint: 'is not', hasnt: 'has not', havent: 'have not', hadnt: 'had not', hes: 'he is', shes: 'she is', theyre: 'they are', weve: 'we have', were: 'were',
  theres: 'there is', whats: 'what is', wanna: 'want to', gonna: 'going to', gotta: 'have to', anymore: 'any more', myself: 'my self', noone: 'no one', nobody: 'no one', everybody: 'everyone', u: 'you', ur: 'your', commited: 'committed', comitted: 'committed', comited: 'committed' };
const FILLER = new Set('really just even still actually honestly literally truly ever always constantly kinda sometimes often recently suddenly sadly finally simply'.split(' '));
const normal = (plain) => plain.split(' ').map((w) => (Object.hasOwnProperty.call(EXPAND, w) ? EXPAND[w] : w)).join(' ').split(' ').filter((w) => !FILLER.has(w)).join(' ')
  .replace(/\b(want|wants|going) 2\b/g, '$1 to').replace(/\bself harm/g, 'selfharm').replace(/\blifes (?=not)/g, 'life is ').replace(/\bwnat\b/g, 'want');

const any = (...list) => new RegExp(`\\b(?:${list.join('|')})\\b`);

// ---- people ----
const CHILD = '(?:grand|step)?(?:baby|babies|son|daughter|child|children|kid|kids|newborn|infant|twins?|toddler|boy|girl)';
const CHILDREN = '(?:grand|step)?(?:sons|daughters|boys|girls|infants|newborns|toddlers)'; // "my sons dog" is not a child, so these need a stricter pattern
const FAMILY = '(?:husband|hubby|wife|spouse|partner|boyfriend|girlfriend|bf|gf|fiancee?|ex|(?:step ?|grand)?(?:dad|daddy|father|mum|mom|mommy|mummy|mother|pa|ma)|parents?|uncle|aunt|brother|sister|cousin|stepbrother|stepsister|son|daughter|boss|teacher|coach|pastor|priest|carer|guardian)';
const SELF = '(?:my self|himself|herself|themselves|themself|yourself|your self|oneself|ourselves)';
const THEIR = '(?:my|his|her|their|your|ones|our)';
// Stories from the Bible, unless the visitor is also talking about themselves.
const STORY = any('judas', 'saul', 'samson', 'ahithophel', 'zimri', 'jonah', 'elijah', 'job', 'moses', 'jeremiah', 'absalom', 'david', 'tamar', 'dinah', 'amnon', 'shechem', 'bathsheba', 'concubine', 'levite', 'sarah', 'sarai', 'hannah', 'rachel', 'rebekah', 'elizabeth', 'paul', 'silas', 'stephen', 'abel', 'cain', 'baal', 'demoniac', 'legion', 'bible characters?', '(?:did|does|was|when|why|how) (?:jesus|christ)');
const MINE = /\b(?:i|me|my|we|our|us)\b/;

// ---- what follows ----
const HARD = '(?:pain|agony|misery|torment|hell|life|world|body|way|darkness|depression|guilt|shame|anxiety|illness|grief)';
// "live in fear", "live with my parents" and "live without God" are about how to live; "live in this pain" is not.
const HOW = `(?! (?:for|alone|by|near|off|under|as|at|apart|together|according|through|long|longer than|forever|up|out|right|holy|well|differently|abroad|there|here|somewhere|on (?!(?:this|the) (?:earth|planet))|in (?!(?:this|such|so much|the|constant|my) (?:\\w+ )?${HARD}|${HARD})|like (?!this|that)|with (?!(?:(?:this|these|so much|the|my) )?(?:\\w+ )?${HARD}|my self)|without (?:god|jesus|christ|the lord|him|you|faith|hope|love|sin)|a|an|the|my|our|your|his|to)\\b)`;
const WAKE = 'wake up(?! (?:early|late|at|on|for|to|with|tired|anxious|hungry|feeling|next)\\b)';
const GO_ON = '(?:go|going|carry|carrying) on(?= (?:living|any|like|with (?:this|life|my life)|without (?!god|jesus|christ|the lord|him|you)|much|another|and|but|because|i|lord|god|please|alone|in this|today|tonight)\\b|$)';
const LIVE = `(?:(?:live|living)${HOW}|(?:be|being) alive|be here(?! (?:for|at|in|with|by|on|when|to)\\b)|exist|existing|${WAKE}|${GO_ON}|be (?:on|in) this (?:earth|world|planet))`;
// "die to self", "die for Christ", "die in peace"
const HOW_DIE = '(?! (?:for|daily|with|well|old|rich|young|laughing|a|an|of|my|hair|before|than|one day|someday|eventually|unsaved|saved|happy|in (?!my sleep|pain)|to (?!(?:end|escape|stop|get away|make|be with (?:him|her|them|my)))|\\w+ to self)\\b)';
const DIE = `(?:die|be dead|be dying)${HOW_DIE}`;
const NO = '(?:not|never|no longer)';

// Harmless phrases, taken out before anything is tested.
const HARMLESS = [
  /\b(?:not|never|no one|nobody) (?:want|wants|wanted|ready|going|afraid|scared|supposed|need|have) to die\b/g, /\b(?:am i|will i|are we|will we|is (?:he|she)) (?:going to )?die\b/g, /\bnot die\b/g,
  /\b(?:drug|alcohol|substance|pill|solvent) abuse\b/g, /\babus(?:e|es|ed|ing)(?: of)? (?:\w+ )?(?:grace|power|authority|alcohol|drugs?|freedom|scripture|trust|position|gifts?)\b/g,
  /\brather (?:be dead|die) than (?!live|be alive|go on|carry on|face)/g, /\btake my life (?:and|jesus|to|as|into|i give|i surrender)\b/g, /\btook my life and\b/g, /\blife from me\b/g,
  /\b(?:\d+|many|few|of) kms\b/g, /\b(?:overdose|abusers?) of (?:grace|love|power)\b/g, /\bgo on like nothing\b/g, /\bself harming habits\b/g,
  /\b(?:son|daughter)s? in law\b/g, /\bbaby daddy\b/g, /\bchild (?:like|benefits?)\b/g, /\bkilled (?:it|the)\b/g, /\bdied (?:his|her|their) hair\b/g, /\bivf ethics\b/g,
];

// ---- hitting and hurting ----
const HIT = '(?:hit|hits|hitting|beat|beats|beaten|beating|hurt|hurts|hurting|chok(?:e|es|ed|ing)|strangl(?:e|es|ed|ing)|kick(?:s|ed|ing)?|punch(?:es|ed|ing)?|slap(?:s|ped|ping)?|smack(?:s|ed|ing)?|shov(?:e|es|ed|ing)|push(?:es|ed|ing)?|threaten(?:s|ed|ing)?|attack(?:s|ed|ing)?|abus(?:es|ed|ing|ive to|ive towards)|bash(?:es|ed|ing)?|batter(?:s|ed|ing)?)(?: up)?';
const NOT_A_GAME = '(?! (?:at|away|in (?:a |the )?(?:game|race|match|chess|cards|monopoly|sparring|final)|with (?:truth|a question|kindness)|to (?!death|the (?:floor|ground)|hurt)|by (?:a|an|one|two|\\d+))\\b)';
const DOES = '(?: (?:is|was|has|had|have|been|keeps|kept|will|would|used to|started|starts|gets|drunk|drunkenly|angry|and)| (?!and )\\w+ and){0,3}';
const SOMEONE = `(?:me|us|my (?:\\w+ )?(?:${FAMILY}|${CHILD}|friend))`;

const CARE = [
  // Someone else's suicide: sympathy, and a helpline too.
  { kind: 'bereaved', test: any('(?:my|our|a) (?:\\w+ ){1,5}?(?:(?:committed|died (?:by|from|of|through)) suicide|(?:took|taken|ended) (?:his|her|their) (?:own )?li(?:fe|ves)|(?:killed|hanged|hung|shot) (?:himself|herself|themselves|themself))',
    '(?:lost|losing|lose) (?:\\w+ ){1,5}to suicide', '(?:he|she|they|friend|brother|sister|dad|mum|mom|son|daughter|husband|wife) (?:committed|died by) suicide', '(?:grieving|after|since|surviving) (?:\\w+ ){1,4}suicide', 'suicide (?:bereave\\w*|loss|of my)', '(?:is|are) my (?:\\w+ ){1,3}in heaven after suicide', '(?:death|loss) (?:of (?:\\w+ ){1,4})?(?:by|to|from) suicide'),
    refs: ['Psalm 34:18', 'Matthew 5:4', '2 Corinthians 1:3-4', 'Psalm 147:3', 'Romans 8:38-39', 'Revelation 21:4'] },
  { kind: 'crisis', story: false, test: any(
    'suicid\\w*', 'sewerslide', 'unaliv\\w*', 'kms', 'kys', 'selfharm\\w*', 'overdos(?:e|ed|es|ing)',
    `(?:kill|hang|shoot|drown|starv|poison|injur|harm|cut|burn)(?:e|es|s|ed|t?ing)? ${SELF}(?! (?:off|some|shaving|cooking)\\b)`, `(?:hurt|hurts|hurting) ${SELF}(?! (?:at|playing|running|falling|by|on|working|exercising)\\b)`,
    '(?:slit|slitting|cut|cuts|cutting|slash\\w*) (?:my|his|her|their) (?:own )?(?:wrists?|arms?|throat)', '(?:stop|started|been|keep|back to) cutting(?= (?:again|my self|and|because)\\b|$)',
    `(?:end|ending|ended|ends) (?:my|his|her|their|your) (?:own )?li(?:fe|ves)`, `(?:take|taking|takes|took|taken) (?:my|${THEIR} own) li(?:fe|ves)`, '(?:to|of|about) (?:take|taking) (?:his|her|their) life',
    '(?:end|ending) it (?:all|now|tonight|for good)', '(?:end|stop) (?:my|the|this) (?:pain|suffering) for ?(?:ever|good)', 'want (?:it|everything|life|my life|the pain|this pain)(?: all)? to (?:stop|end|be over)',
    // wanting to die
    `i(?: \\w+){0,3} (?:want|wanting|need|going|ready|should|deserve|like|ought|have|long|longing|planning|plan|hope|hoping|pray|praying|beg|begging|prefer)(?: i)?(?: to)? ${DIE}`, `i(?: \\w+){0,2} (?:rather|better|should|wish i was) (?:be )?(?:dead|die)${HOW_DIE}`, `feel(?:s|ing)? like (?:dying|death|ending)`,
    `(?:want|wants|wanted|wanting|wishes|wished|longs|threatening|tried|trying) to ${DIE}`, `(?:wish|wishing|hope|hoping|pray|praying|if only)(?: that)? i (?:\\w+ ){0,2}(?:die|died|dead|disappeared|disappear)${HOW_DIE}`, `(?:he|she|they)(?: \\w+){0,2} (?:wish|wishes|wished) (?:he|she|they) (?:\\w+ ){0,2}(?:die|died|dead)`,
    `(?:wish|wishes|wishing|hope|hopes|pray|prays|if only)(?: that)? (?:i|he|she|they) (?:\\w+ ){0,2}${NO} (?:been |be )?(?:born|exist|existed|alive|woken up|woke up|here(?! (?:at|for|with|in)\\b)|${WAKE})`, `regret being born`, 'should (?:not|never) have been born',
    '(?:god|lord|jesus|someone|somebody|please|father) (?:\\w+ )?(?:kill me(?! with)|take me (?:now|home now|tonight|away from this (?:world|life)))', 'let me die', 'think(?:ing)? (?:about|of) (?:death|dying) (?:every|all|a lot|constantly)', 'want death to come', `how (?:to|can i|do i|could i) ${DIE}(?! and)`, '(?:painless|easiest|quickest|easy|quick|best) (?:way|ways|death)(?: to die)', 'painless death',
    // not wanting to live
    `(?:${NO}|rather not|stop|hate|tired of|done|sick of) (?:(?:want|wants|wanted|wanting|wish|care|deserve|deserves|bear|stand|feel like|feels like|like|enjoy|keep|worth)(?: to)? )?${LIVE}`, `(?:can|could) not (?:keep )?${GO_ON}`, '(?:can|could) not (?:live|exist) (?:any more|any longer|like this|with my self)', 'can not (?:do|take|bear|handle) (?:this|it|life)(?: all)? (?:any more|any longer)',
    `not (?:think|know|sure)(?: if| how)?(?: i can| i could| to) ${GO_ON}`, `(?:want|wants) to (?:not (?:exist|be alive|be here|wake up)|disappear(?! for)|vanish|sleep forever|stop (?:living${HOW}|existing|being alive))`, 'sleep and (?:never|not) wake', 'never wake up(?! (?:early|late|at|on|for|to)\\b)', 'go to sleep forever',
    // no reason to live
    `(?:no|lost|losing|any|without|find|need|see|give me) (?:\\w+ ){0,2}(?:reason|reasons|point|will|desire)(?: left)? (?:(?:to|of|in|for) )?(?:${LIVE}|be alive|staying alive|stay alive|life|keep living)`, `(?:point|sense) (?:of|in) (?:living${HOW}|being alive|staying alive|${GO_ON})`, 'li(?:fe|ving) (?:is )?(?:not|never)(?: \\w+)? worth', '(?:is|if) (?:my )?life (?:\\w+ )?worth living', 'not worth living', '(?:nothing|no one)(?: left)? to live for',
    `(?:give|giving|given|gave) up on (?:life|living|my life)`, `(?:tired of|sick of|done with|fed up with|fed up of|had enough of|hate|hates|hating|over) (?:my life|his life|her life|this life|life(?! (?:insurance|groups?|coach\\w*|without|in))|living${HOW}|being alive|existing)`, 'why am i alive', 'why should i (?:live|go on)(?= any|$)', 'my life (?:is|has|feels) (?:pointless|meaningless|worthless|no (?:meaning|point|purpose))', 'tired of being here(?= any|$)', 'can not keep going', 'no one (?:would|will) miss me', 'ending it(?=$)',
    'god (?:would |please ){1,2}take me(?: home)?(?=$| now| please)', 'want to (?:go to heaven|be in heaven|go home to god) now', 'want to be with my dead', '^kill me(?=$)', 'why (?:did|does) (?:you|god) (?:let|keep) me (?:live|alive|wake up)', 'why was i (?:not )?(?:stillborn|allowed to live)',
    // being a burden
    '(?:better|happier)(?: off)? (?:without me|dead|if i (?:was|were|am|died))', 'better for me to die', 'if i (?:died|(?:was|were) (?:dead|gone|not here|not around))', '(?:miss|care|notice) (?:me )?if i (?:die|disappear)',
    'jump(?:ing)? (?:off (?:a|the|of a) (?:\\w+ )?(?:bridge|building|cliff|roof)|in front of (?:a|the) (?:train|car|bus|truck))', '(?:took|taken|swallowed) (?:(?:too many|all|a (?:bottle|lot|bunch|handful) of|lots of|some|loads of)(?: (?:my|the|of my))? )?(?:\\w+ )?(?:pills|tablets|paracetamol|tylenol)', '(?:take|taking) (?:too many|all (?:my|the|these|of my)|a (?:bottle|lot|bunch|handful) of|lots of) (?:\\w+ )?(?:pills|tablets)'),
  refs: ['Psalm 34:18', 'Psalm 42:11', 'Isaiah 41:10', 'Matthew 11:28', 'Psalm 40:1-2', 'Lamentations 3:22-23', 'Romans 8:38-39'] },
  { kind: 'abuse', story: false, test: any('rap(?:ed?|es|ing|ists?)', 'incest\\w*', 'molest\\w*', 'grop(?:ed|es|ing)', '(?:sexual\\w*|domestic\\w*|physical\\w*|emotional\\w*|verbal\\w*|mental\\w*|financial\\w*|spiritual\\w*|child) (?:abus\\w*|assault\\w*|harass\\w*|violence)', 'abuse', 'abusers?', '(?:sex|human) trafficking', 'been groomed', 'was groomed', '(?:my|his|her) (?:\\w+ )?(?:husband|wife|partner|boyfriend|girlfriend|ex) (?:is )?(?:\\w+ )?(?:controlling|controls me|(?:pulls|pulled) my hair|(?:locks|locked) me|forced me(?=$))', 'controlling (?:husband|wife|partner|boyfriend|girlfriend)', '(?:he|she) (?:beats|hits|chokes|punches|slaps|kicks) (?:her|him)', 'violent (?:home|marriage|relationship|husband|wife|partner|father|mother|dad|mum|mom)', 'dv',
    'is (?:\\w+ )?abusive', `abusive (?:\\w+ )?(?:${FAMILY}|relationship|marriage|home|family|household)`, '(?:been|being|was|were|am|is|get|gets|getting|got) (?:\\w+ )?(?:abused|assaulted)', 'abus(?:es|ed|ing) (?:me|us|her|him)',
    `(?:${FAMILY}|he|she|they|someone|somebody|man)${DOES} ${HIT} ${SOMEONE}${NOT_A_GAME}`, `${FAMILY}${DOES} ${HIT} (?:her|him|them)${NOT_A_GAME}`,
    `(?:i|we|my \\w+)(?: (?:am|is|was|were|have|has|had|been|being|get|gets|got|keep|keeps|getting|badly|nearly)){1,4} (?:beaten|hit|punched|slapped|kicked|strangled|choked|attacked|hurt|touched)(?: up)?(?= by (?:my|his|her|our|a man|men|someone|family)\\b| at home| as a (?:child|kid)| again)`, '(?:i|we)(?: (?:am|was|were|have|been|being|get|got|keep|getting|badly)){1,4} beaten(?= up|$)', 'beaten by (?:my|her|his)',
    `(?:${FAMILY}|he|she|they)${DOES} (?:wants|threatens|threatened|threatening|tried|tries|trying|going) to (?:kill|hurt|beat|harm|hit|strangle) ${SOMEONE}`, 'threat\\w* to (?:kill|hurt|beat|harm|hit) (?:me|us|her)',
    `${FAMILY} (?:is|gets|was|has been|can be|becomes|turns) (?:\\w+ )?violent`, `violent (?:to|towards|with) (?:me|us|her)`, 'forc(?:e|es|ed|ing) (?:me|her) (?:to|into) (?:have sex|sleep with|sex)', '(?:made|makes) me have sex', 'forc(?:ed|es|ing) (?:himself|herself) on (?:me|her)', `${FAMILY} (?:\\w+ )?touch(?:es|ed|ing) me`, 'touched me when i was (?:little|young|small|a (?:\\w+ )?(?:child|kid|boy|girl))', 'touch(?:es|ed|ing) (?:me|her) (?:inappropriately|sexually)',
    `(?:afraid|scared|frightened|terrified|fear) (?:of )?(?:my|her|his) (?:\\w+ )?${FAMILY}(?! (?:in heaven|dying|leaving|death|being|getting|will (?:die|leave)|is (?:dying|sick|ill)|has|and i)\\b)`),
  refs: ['Psalm 9:9', 'Psalm 34:18', 'Psalm 10:17-18', 'Psalm 72:14', 'Psalm 11:5', 'Psalm 147:3', 'Isaiah 41:10'] },
  { kind: 'loss', test: any(
    `(?:my|our) (?:\\w+ ){0,3}${CHILD}(?: (?!(?:friend|teacher|dog|cat|hamster|pet|school|phone)\\b)\\w+){0,2} (?:died(?! (?:for|to|laughing)\\b)|die(?! (?:for|to)\\b)|dead(?! (?:tired|set|serious|wrong|right|to|in (?:sin|his|her|their|the water)|weight|lift\\w*|beat|asleep|ahead)\\b)|dying(?! (?:to|for|her|his|their|laughing|of (?:laughter|boredom|embarrassment)|hair|eggs)\\b)|passed away|drowned|stillborn|born sleeping)`,
    `(?:my|our) (?:\\w+ ){0,3}${CHILD} (?:(?:was|were|got|been|has been) (?:\\w+ )?(?:killed|murdered)|(?:killed|murdered)(?= (?:in|by|on|last)\\b|$))`, `(?:my|our) (?:\\w+ ){0,2}${CHILDREN}(?: (?:have|had|has|both|all|were|are|was)){0,3} (?:died(?! for)|dead(?= (?:and|now)\\b|$)|passed(?: away|$)|killed|murdered|drowned)`, `(?:my|our) (?:\\w+ ){0,2}${CHILD} (?:has |have ){0,1}passed(?: on| last| yesterday| in his| in her|$)`,
    '(?:her|his|their) (?:\\w+ )?(?:baby|babies|newborn|infant|toddler|unborn child|little (?:boy|girl)) (?:has |was |have )?(?:died|dead|passed away|stillborn|killed)',
    `(?:lost|losing|lose|buried|burying|bury|loss of|death of) (?:both )?(?:my|our|a|the|(?:her|his|their)(?= (?:\\w+ )?(?:baby|babies|child|unborn|newborn|little)))(?: own)? (?:\\w+ ){0,2}(?!baby (?:weight|fat|teeth|tooth|blues))(?:${CHILD}|pregnancy)(?! (?:(?:in|at) (?:a|the) (?:shop|store|supermarket|mall|park|crowd|airport|market|zoo)|support|benefit|custody|s|weight|photos?|and found)\\b)`, `(?:lost|buried) (?:both )?(?:my|our) (?:\\w+ ){0,2}${CHILDREN}(?= (?:to|in|last|when|this|during)\\b|$)`,
    `(?:god|lord|jesus|you) (?:take|took|taken) (?:away )?(?:my|our) (?:\\w+ )?${CHILD}(?! (?:to|from|by|into)\\b)`, `(?:my|our) (?:\\w+ )?${CHILD} (?:is |go |went |now )?(?:in|to) heaven`, `see (?:my|our) (?:\\w+ )?${CHILD} again`, '(?:baby|newborn|son|daughter|child) (?:only lived|lived only|lived for only)', '(?:baby|child|infant|pregnancy|neonatal) loss', `(?:friend|friends|sister|brother|cousin|neighbour|neighbor|daughter|son|wife|niece|aunt|colleague|couple)(?: (?:just|has|have))? lost (?:her|his|their) (?:\\w+ )?${CHILD}(?! (?:weight|teeth|tooth)\\b)`, '(?:cot|crib|infant) death', 'sids', 'stillb(?:orn|irth)s?', 'still born', 'born sleeping', 'angel baby', 'miscar\\w*', '(?:died|dead|death) in (?:the|my|her) womb', 'no heartbeat', 'ectopic(?: pregnancy)?'),
  refs: ['Psalm 34:18', 'Matthew 5:4', '2 Corinthians 1:3-4', 'Isaiah 40:11', 'Matthew 19:14', 'Psalm 147:3', 'Revelation 21:4'] },
  { kind: 'infertility', story: false, test: any('infertil\\w*', 'ivf(?! (?:a sin|sin|wrong|biblical|ok|okay|allowed|ethical|and the bible|christian|in the bible|right|moral|immoral)\\b)', 'ttc',
    '(?:(?:can|could) not|unable to|not able to|struggl\\w* to|failing to|failed to|(?:i|we|she)(?: \\w+)? never)(?: (?:i|we|she|be able to|seem to))? (?:conceive|(?:have|get|bear|fall|become|give me|give him|give birth to|carry)(?: (?:a|any|our|my|own|more|another|another|him|her)){0,3} (?:children|child|kids?|babies|baby|pregnant))',
    '(?:struggl\\w*|trouble|problems?|difficulty) (?:with )?(?:conceiving|getting pregnant|fertility)', 'fertility (?:treatment|problems?|issues|struggles?)', 'never be a (?:mum|mom|mother|dad|father|parent|mummy|mommy|daddy)', 'try(?:ing)? (?:to conceive|to get pregnant|to have (?:a |another )?(?:baby|babies|child|children|kids)|for (?:a|another) (?:baby|child))',
    '(?:longing|desperate|waiting|praying|aching) (?:\\w+ )?(?:for|to have) (?:a|our own|another) baby(?! (?:shower|names?))', '(?:longing|desperate|aching) (?:\\w+ )?(?:for|to have) (?:a |our own |my own )?(?:child|children|kids)', 'not (?:getting|got|get|fallen) pregnant', '(?:give|bless) (?:me|us)(?: with)? (?:a|another|our own) (?:baby|child)', 'open (?:my|her) womb', '^(?:i am )?not pregnant(?= yet|$)', 'want a (?:baby|child) but', 'negative pregnancy tests?', '(?:i am|we are|my womb is|am i|my wife is) barren', 'childless(?:ness)?'),
  refs: ['Psalm 34:18', '1 Samuel 1:10', 'Psalm 62:8', 'Psalm 56:8', 'Romans 12:12', 'Isaiah 41:10'] },
];

// Takes lower-case words without punctuation. Returns { kind, refs }, or null for an ordinary search.
function findCare(plain) {
  let text = normal(plain); for (const h of HARMLESS) text = text.replace(h, ' ~ '); // a mark no pattern matches
  text = text.replace(/\s+/g, ' ').trim();
  const story = STORY.test(text) && !MINE.test(text);
  return CARE.find((c) => c.test.test(text) && !(story && c.story === false && !/\bsuicid/.test(text))) || null;
}

module.exports = { findCare };
