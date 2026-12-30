# Data licence

The files in `data/` (topics, answers, verse lists and verse notes) are the Holy Algorithm Bible Topic Index, licensed under Creative Commons Attribution 4.0 International (CC BY 4.0): https://creativecommons.org/licenses/by/4.0/

Credit: Holy Algorithm Bible Topic Index, https://holyalgorithm.app/data, doi:10.5281/zenodo.25138091

The code in `src/`, `python/` and `search/` (except `search/data/`) is MIT licensed (see LICENSE).

The files in `search/data/` are adapted from STEPBible data, created by Tyndale House, Cambridge and www.STEPBible.org, licensed under CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Source: https://STEPBible.github.io/STEPBible-Data and https://github.com/STEPBible/STEPBible-Data

Files used, at commit 5de0a47f35f0fc13dfe1430d104e5db8a4285f9c: TAHOT (Hebrew Old Testament), TAGNT (Greek New Testament), and the TBESH and TBESG lexicons.

Changes, made by `search/build-data.mjs`: kept nouns, verbs, adjectives and adverbs only; used the BSB's verse numbering, with psalm titles joined to verse 1; removed markup and punctuation from glosses; shortened the Greek definitions; corrected the position of "h" in Greek transliterations.

STEPBible's notes say the English wording in TAGNT is based on the Berean Study Bible, used with permission.

The definitions in the Hebrew lexicon (TBESH "Meaning" column) are not included. They come from Online Bible, whose permission is needed to use them.
