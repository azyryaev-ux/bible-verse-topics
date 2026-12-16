"""Bible reference parser and topic index from Holy Algorithm (https://holyalgorithm.app/data)."""
import json
import re
from importlib.resources import files

from ._books import BOOKS
from ._verse_counts import VERSE_COUNTS

__all__ = ["parse_reference", "format_reference", "normalize_reference", "to_osis", "verse_exists",
           "topics", "topic", "verses_for", "topics_for", "meaning", "books", "SOURCE"]
__version__ = "1.0.0"

SOURCE = {
    "name": "Holy Algorithm Bible Topic Index",
    "url": "https://holyalgorithm.app/data",
    "doi": "10.5281/zenodo.25138091",
    "license": "CC-BY-4.0",
}


def _key(s):
    return re.sub(r"[.\s]", "", s.lower())


_INDEX = {}
for _i, (_name, _osis, _ch, _aliases) in enumerate(BOOKS):
    _b = {"name": _name, "osis": _osis, "chapters": _ch, "order": _i + 1}
    for _a in [_name, _osis, *_aliases]:
        _INDEX[_key(_a)] = _b

_ORDINALS = [(r"^(1st|first|i)(?=[a-z])", "1"), (r"^(2nd|second|ii)(?=[a-z])", "2"),
             (r"^(3rd|third|iii)(?=[a-z])", "3")]


def _find_book(text):
    k = _key(text)
    if k in _INDEX:
        return _INDEX[k]
    for pat, n in _ORDINALS:
        alt = re.sub(pat, n, k)
        if alt != k and alt in _INDEX:
            return _INDEX[alt]
    return None


_REF_RE = re.compile(
    r"^\s*((?:[1-3]|i{1,3}|1st|2nd|3rd|first|second|third)?\s*[a-z][a-z.\s]*?)\s*(\d+)"
    r"(?:\s*(?::|\.|v|vv|\s)\s*(\d+))?(?:\s*[-–—]\s*(\d+)(?:\s*(?::|\.)\s*(\d+))?)?\s*$",
    re.I)


def parse_reference(text):
    """Parse a reference like 'jn 3v16' into a dict, or return None."""
    if not isinstance(text, str):
        return None
    m = _REF_RE.match(text.strip())
    if not m:
        return None
    book = _find_book(m.group(1))
    if not book:
        return None
    ch = int(m.group(2))
    v = int(m.group(3)) if m.group(3) else None
    end_ch = end_v = None
    if m.group(4):
        if m.group(5):
            end_ch, end_v = int(m.group(4)), int(m.group(5))
        elif v is not None:
            end_ch, end_v = ch, int(m.group(4))
        else:
            end_ch = int(m.group(4))
    if book["chapters"] == 1 and v is None and not m.group(4):
        ch, v = 1, ch
    if ch < 1 or ch > book["chapters"]:
        return None
    if end_ch is not None and (end_ch < ch or end_ch > book["chapters"]):
        return None
    if end_ch == ch and end_v is not None and v is not None and end_v < v:
        return None
    return {"book": book["name"], "osis_book": book["osis"], "book_number": book["order"],
            "chapter": ch, "verse": v, "end_chapter": end_ch, "end_verse": end_v}


def format_reference(ref, singular_psalm=True):
    if not ref:
        return None
    name = ref["book"]
    if name == "Psalms" and singular_psalm and ref["end_chapter"] in (None, ref["chapter"]):
        name = "Psalm"
    s = f"{name} {ref['chapter']}"
    if ref["verse"] is not None:
        s += f":{ref['verse']}"
    if ref["end_chapter"] is not None:
        if ref["end_chapter"] == ref["chapter"] and ref["end_verse"] is not None:
            s += f"-{ref['end_verse']}"
        else:
            s += f"-{ref['end_chapter']}" + (f":{ref['end_verse']}" if ref["end_verse"] is not None else "")
    return s


def normalize_reference(text):
    """'jn 3v16' -> 'John 3:16'. Returns None if it can't be read."""
    return format_reference(parse_reference(text))


def to_osis(text):
    r = parse_reference(text) if isinstance(text, str) else text
    if not r:
        return None
    start = ".".join(str(x) for x in (r["osis_book"], r["chapter"], r["verse"]) if x is not None)
    if r["end_chapter"] is None:
        return start
    end = ".".join(str(x) for x in (r["osis_book"], r["end_chapter"], r["end_verse"]) if x is not None)
    return f"{start}-{end}"


def verse_exists(text):
    """True if every chapter and verse a reference names exists: 'John 3:16' but not 'John 3:99'.

    Takes a string or a parsed reference. Uses standard English (KJV) verse numbers.
    """
    r = parse_reference(text) if isinstance(text, str) else text
    if not r:
        return False
    chapters = VERSE_COUNTS[r["book_number"] - 1]

    def ok(chapter, verse):
        return verse is None or 1 <= verse <= chapters[chapter - 1]

    return ok(r["chapter"], r["verse"]) and (r["end_chapter"] is None or ok(r["end_chapter"], r["end_verse"]))


_TOPICS = json.loads(files(__package__).joinpath("topics.json").read_text("utf-8"))
_MEANINGS = json.loads(files(__package__).joinpath("meanings.json").read_text("utf-8"))
_BY_SLUG = {t["slug"]: t for t in _TOPICS}
_BY_REF = {}
for _t in _TOPICS:
    for _r in _t["references"]:
        _BY_REF.setdefault(normalize_reference(_r), []).append(_t["slug"])
_MEANING_BY_REF = {normalize_reference(m["reference"]): m for m in _MEANINGS}


def _slug(s):
    s = re.sub(r"^bible verses about\s+", "", str(s).lower().strip())
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def topics():
    return [dict(t, references=list(t["references"])) for t in _TOPICS]


def topic(name_or_slug):
    t = _BY_SLUG.get(_slug(name_or_slug))
    return dict(t, references=list(t["references"])) if t else None


def verses_for(name_or_slug):
    t = _BY_SLUG.get(_slug(name_or_slug))
    return list(t["references"]) if t else []


def topics_for(reference):
    return list(_BY_REF.get(normalize_reference(reference), []))


def meaning(reference):
    m = _MEANING_BY_REF.get(normalize_reference(reference))
    return dict(m) if m else None


def books():
    return [{"name": n, "osis": o, "chapters": c, "order": i + 1} for i, (n, o, c, _) in enumerate(BOOKS)]
