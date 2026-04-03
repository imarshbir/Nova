"""
Named Entity Recognition using spaCy en_core_web_sm (lightweight, 12MB)
Extracts: PERSON, GPE (location), ORG, FAC (facility), TIME, DATE, EVENT
Install: python -m spacy download en_core_web_sm
"""

_nlp = None

def _get_nlp():
    global _nlp
    if _nlp is None:
        try:
            import spacy
            _nlp = spacy.load("en_core_web_sm")
        except Exception as e:
            print(f"[ner] spaCy not available: {e}")
            _nlp = "unavailable"
    return _nlp


KEEP_LABELS = {"PERSON", "GPE", "ORG", "FAC", "LOC", "TIME", "DATE", "EVENT", "NORP"}
LABEL_MAP   = {
    "GPE": "LOCATION", "LOC": "LOCATION", "FAC": "FACILITY",
    "ORG": "ORGANIZATION", "NORP": "GROUP"
}

def extract_entities(text: str) -> list[dict]:
    """Returns list of { text, type } dicts."""
    nlp = _get_nlp()
    if nlp == "unavailable" or not text.strip():
        return []
    try:
        doc = nlp(text[:1000])
        seen = set()
        entities = []
        for ent in doc.ents:
            if ent.label_ in KEEP_LABELS:
                key = (ent.text.lower(), ent.label_)
                if key not in seen:
                    seen.add(key)
                    entities.append({
                        "text":  ent.text,
                        "type":  LABEL_MAP.get(ent.label_, ent.label_),
                        "start": ent.start_char,
                        "end":   ent.end_char,
                    })
        return entities
    except Exception:
        return []
