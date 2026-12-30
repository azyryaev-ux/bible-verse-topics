import bible_verse_topics as b

def test_normalize():
    assert b.normalize_reference("jn 3v16") == "John 3:16"
    assert b.normalize_reference("1st Cor. 13:4-7") == "1 Corinthians 13:4-7"
    assert b.normalize_reference("Jude 3") == "Jude 1:3"
    assert b.parse_reference("John 22:1") is None

def test_verse_numbers():
    for s in ["John 3:99", "John 3:37", "John 3:0", "John 3:16-99", "Rom 8:38-9:99", "Rom 8:40-9:1", "Gen 1-3:25", "Jude 26", "Ps 117:3"]:
        assert b.parse_reference(s) is None, s
    for s in ["John 3:36", "Ps 119:176", "Rom 8:39-9:33", "Jude 25", "3 John 15", "Rev 12:18"]:
        assert b.parse_reference(s), s

def test_topics():
    assert len(b.topics()) == 29
    assert "forgiveness" in b.topics_for("Eph 4:32")
