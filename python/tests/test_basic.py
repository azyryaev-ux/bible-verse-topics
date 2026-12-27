import bible_verse_topics as b

def test_normalize():
    assert b.normalize_reference("jn 3v16") == "John 3:16"
    assert b.normalize_reference("1st Cor. 13:4-7") == "1 Corinthians 13:4-7"
    assert b.normalize_reference("Jude 3") == "Jude 1:3"
    assert b.parse_reference("John 22:1") is None

def test_topics():
    assert len(b.topics()) == 29
    assert "forgiveness" in b.topics_for("Eph 4:32")

def test_verse_exists():
    for s in ['John 3:16', 'John 3:36', 'Ps 119:176', 'Jude 25', 'Rom 8:38-9:1', '1 Cor 13:4-7', 'Ps 23', 'Gen 1-3', '3 John 14']:
        assert b.verse_exists(s), s
    for s in ['John 3:99', 'John 3:37', 'John 3:0', 'Jude 26', 'John 3:16-99', 'Rom 8:40-9:1', 'Rom 8:38-9:99', 'John 22:1', 'hello']:
        assert not b.verse_exists(s), s
    assert not b.verse_exists(None)
    assert all(b.verse_exists(r) for t in b.topics() for r in t["references"])
