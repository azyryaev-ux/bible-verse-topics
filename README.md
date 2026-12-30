# bible-verse-topics

Parse and normalise Bible references, and look up curated Bible verses by topic. No dependencies. JavaScript (npm) and Python (PyPI).

- Reads messy references: `jn 3v16`, `1st Cor. 13:4-7`, `Ps 23`, `Rom 8:38-9:1`, `III John 2`
- Returns a clean form (`John 3:16`), structured fields, or an OSIS id (`John.3.16`)
- Validates book and chapter against the 66-book Protestant canon
- Ships the Holy Algorithm Bible Topic Index: 29 topics, 510 verse references, a short answer to "What does the Bible say about ...?" for each, and 100 plain-English verse notes

Data source: [holyalgorithm.app/data](https://holyalgorithm.app/data) · DOI [10.5281/zenodo.25138091](https://doi.org/10.5281/zenodo.25138091) · also on [Hugging Face](https://huggingface.co/datasets/alexanderselavy40/holy-algorithm-bible-topics)

## JavaScript

```sh
npm install bible-verse-topics
```

```js
const bible = require('bible-verse-topics');

bible.normalizeReference('jn 3v16');        // 'John 3:16'
bible.normalizeReference('1st Cor. 13:4-7'); // '1 Corinthians 13:4-7'
bible.toOsis('1 Cor 13:4-7');                // '1Cor.13.4-1Cor.13.7'
bible.parseReference('Ps 23:1');
// { book: 'Psalms', osisBook: 'Ps', bookNumber: 19, chapter: 23, verse: 1, endChapter: null, endVerse: null }

bible.versesFor('anxiety');      // ['Philippians 4:6-7', '1 Peter 5:7', ...]
bible.topicsFor('Eph 4:32');     // ['forgiveness']
bible.topic('forgiveness').answer;
bible.meaning('John 3:16').takeaway;
bible.topics().map(t => t.slug); // all 29 topics
```

## Python

```sh
pip install bible-verse-topics
```

```python
import bible_verse_topics as bible

bible.normalize_reference("jn 3v16")   # 'John 3:16'
bible.to_osis("1 Cor 13:4-7")          # '1Cor.13.4-1Cor.13.7'
bible.verses_for("anxiety")
bible.topics_for("Eph 4:32")
bible.topic("forgiveness")["answer"]
```

## Verse search (in this repo only)

`search/` finds verses for any word or sentence. It is not part of the npm or Python packages, because it needs about 14 MB of Bible and Strong's data.

```js
const search = require('./search/load').load();
const r = search.search('love');
r.text;     // verses whose English matches, graded closest, strong or likely
r.meaning;  // verses that don't show the word in English but use a Hebrew or Greek word with its meaning
```

`meaning` for "love" includes Matthew 26:48: the English says "kiss", the Greek is *phileo*, "to love". A shared word doesn't prove that a verse is about the subject, so read it in context.

Searches about suicide, abuse, losing a child or infertility return `mode: 'care'` with a few comforting verses instead of word matches. Pass `{ care: false }` for an ordinary search. The rules are in `search/care.js`; they are patterns, so they will miss some wordings. Only the first 500 characters of a search are read.

The `third` set in `test/search-queries.json` was written without seeing the code: 30 of its 40 searches had an expected verse in the top 10 when first run. Single words and quotations did best; long everyday sentences are the weak spot.

- `node search/build-data.mjs <folder>` rebuilds the Strong's data from [STEPBible](https://github.com/STEPBible/STEPBible-Data) (CC BY 4.0)
- `node search/quality.js first`, `second` and `third` score the regression sets in `test/search-queries.json`
- `node search/demo/build.js <folder>` builds the demo page

## Topics

All 29: anger, anxiety, comfort, courage, encouragement, faith, family, fear, forgiveness, friendship, grace, grief, healing, hope, humility, joy, judging others, loneliness, love, marriage, money, patience, peace, prayer, strength, temptation, thankfulness, trusting God, wisdom. Each topic has a page at `holyalgorithm.app/bible-verses-about-<slug>`.

## How the data was made

Verses were chosen by hand for each topic, in reading order of usefulness, and each answer cites the verses it rests on. Method notes and a codebook are in the [Zenodo record](https://doi.org/10.5281/zenodo.25138091). The package stores references only, not Bible text, so it works with any translation.

## Licence

Code: MIT. Strong's data in `search/data/`: CC BY 4.0, adapted from [STEPBible](https://www.STEPBible.org) (see DATA-LICENSE.md). Data in `data/`: CC BY 4.0, please credit "Holy Algorithm Bible Topic Index" with a link to https://holyalgorithm.app/data.

## Cite

> Holy Algorithm (2026). Holy Algorithm Bible Topic Index (v1.0) [Data set]. Zenodo. https://doi.org/10.5281/zenodo.25138091

Made by [Holy Algorithm](https://holyalgorithm.app), a Bible app for iPhone that shows Scripture one verse at a time.
