import bible_verse_topics as b

def test_normalize():
    assert b.normalize_reference("jn 3v16") == "John 3:16"
    assert b.normalize_reference("1st Cor. 13:4-7") == "1 Corinthians 13:4-7"
    assert b.normalize_reference("Jude 3") == "Jude 1:3"
    assert b.normalize_reference("Jude 24-25") == "Jude 1:24-25"
    assert b.parse_reference("Jude 25-24") is None
    assert b.parse_reference("John 22:1") is None

def test_topics():
    assert len(b.topics()) == 29
    assert "forgiveness" in b.topics_for("Eph 4:32")
