"""
Rule-based clue extraction engine.
Does NOT rely on the LLM — works 100% of the time.
Scans user text for keywords and generates actionable clues for police and therapists.
"""

import re

# ── Keyword rules → clue generation ─────────────────────────────────────────

CLUE_RULES = [
    # Physical locations with surveillance
    {
        "patterns": [r"\bbank\b", r"\batm\b"],
        "type": "EVIDENCE",
        "detail": "Banks and ATMs have mandatory CCTV coverage. Request footage from the date and time of incident.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\bschool\b", r"\bclassroom\b", r"\bcampus\b", r"\bcollege\b"],
        "type": "EVIDENCE",
        "detail": "Schools have CCTV in corridors, entrances, and common areas. Contact school administration for footage.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\bshop\b", r"\bstore\b", r"\bmall\b", r"\bmarket\b", r"\bsupermarket\b"],
        "type": "EVIDENCE",
        "detail": "Shops and malls have security cameras. Nearby store owners may have captured the incident.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\bbus\b", r"\btrain\b", r"\bmetro\b", r"\bstation\b", r"\bstop\b"],
        "type": "EVIDENCE",
        "detail": "Public transport vehicles and stations have CCTV. Request footage from the transport authority.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\broad\b", r"\bstreet\b", r"\blane\b", r"\bjunction\b", r"\bcrossing\b"],
        "type": "EVIDENCE",
        "detail": "Traffic cameras and nearby shop cameras may have recorded the incident. Check with local traffic police.",
        "priority": "MEDIUM",
    },
    {
        "patterns": [r"\bpark\b", r"\bground\b", r"\bplayground\b"],
        "type": "WITNESS",
        "detail": "Public parks often have visitors. People nearby may have witnessed the incident.",
        "priority": "MEDIUM",
    },
    {
        "patterns": [r"\bhospital\b", r"\bclinic\b", r"\bdoctor\b"],
        "type": "MEDICAL",
        "detail": "Medical records from any hospital visit can serve as evidence. Request documentation of injuries.",
        "priority": "HIGH",
    },

    # Time indicators
    {
        "patterns": [r"\bnight\b", r"\bevening\b", r"\bmidnight\b", r"\bdark\b"],
        "type": "EVIDENCE",
        "detail": "Incident occurred at night — check streetlight camera footage and nearby 24-hour establishments.",
        "priority": "MEDIUM",
    },
    {
        "patterns": [r"\bbreak\b", r"\blunch\b", r"\brecess\b"],
        "type": "WITNESS",
        "detail": "Incident occurred during a break period — other students or staff may have been nearby.",
        "priority": "MEDIUM",
    },

    # Physical contact / assault
    {
        "patterns": [r"\btouch(ed)?\b", r"\bgrab(bed)?\b", r"\bhit\b", r"\bpush(ed)?\b", r"\bbeat\b", r"\bstruck\b", r"\bkick(ed)?\b"],
        "type": "FORENSIC",
        "detail": "Physical contact was reported. Preserve clothing worn during incident — may contain DNA or trace evidence.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\binjur(ed|y|ies)\b", r"\bblood\b", r"\bwound\b", r"\bbruise\b", r"\bscar\b", r"\bhurt\b"],
        "type": "MEDICAL",
        "detail": "Physical injuries reported. Seek medical examination immediately — document injuries with photographs.",
        "priority": "HIGH",
    },

    # Sexual assault indicators
    {
        "patterns": [r"\btouch(ed)? my\b", r"\bskirt\b", r"\bunderwear\b", r"\bpregnant\b", r"\brapid\b", r"\bassault(ed)?\b", r"\babuse(d)?\b"],
        "type": "FORENSIC",
        "detail": "Possible sexual assault indicated. Do not wash clothing or bathe — contact a SARC (Sexual Assault Referral Centre) for forensic examination.",
        "priority": "HIGH",
    },

    # People
    {
        "patterns": [r"\bboy(s)?\b", r"\bgirl(s)?\b", r"\bman\b", r"\bmen\b", r"\bgroup\b", r"\bgang\b", r"\bfriend(s)?\b"],
        "type": "WITNESS",
        "detail": "Other individuals were present. Collect names, descriptions, or contact details of any witnesses.",
        "priority": "MEDIUM",
    },
    {
        "patterns": [r"\bteacher\b", r"\bprincipal\b", r"\bstaff\b", r"\bguard\b", r"\bsecurity\b"],
        "type": "WITNESS",
        "detail": "School staff or security personnel may have witnessed or have knowledge of the incident.",
        "priority": "HIGH",
    },

    # Threats / ongoing risk
    {
        "patterns": [r"\bthreaten(ed)?\b", r"\bscared\b", r"\bafraid\b", r"\bfollow(ed|ing)?\b", r"\bstalk(ed|ing)?\b"],
        "type": "LEGAL",
        "detail": "Threats or stalking reported. This constitutes a separate criminal offence. File for a restraining order.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\btrust\b", r"\btell\b", r"\breport\b", r"\bbelieve\b"],
        "type": "LEGAL",
        "detail": "Victim expressed hesitation about reporting. Remind them: reporting is their right and police are obligated to file an FIR.",
        "priority": "LOW",
    },

    # Digital evidence
    {
        "patterns": [r"\bphone\b", r"\bmessage(s)?\b", r"\btext\b", r"\bchat\b", r"\bwhatsapp\b", r"\binstagram\b", r"\bsocial media\b"],
        "type": "DIGITAL",
        "detail": "Digital communications may exist. Preserve screenshots, call logs, and messages — do not delete.",
        "priority": "HIGH",
    },
    {
        "patterns": [r"\bphoto\b", r"\bpicture\b", r"\bvideo\b", r"\brecord(ed|ing)?\b"],
        "type": "DIGITAL",
        "detail": "Photos or videos may exist as evidence. Request preservation of any digital content related to the incident.",
        "priority": "HIGH",
    },
]

# ── Highlighted phrase extraction ─────────────────────────────────────────────

HIGHLIGHT_PATTERNS = [
    (r"\b(bank|atm|school|college|campus|hospital|shop|mall|park|road|street|bus|train|station)\b", "LOCATION"),
    (r"\b(night|evening|morning|afternoon|break|lunch|recess|midnight)\b", "TIME"),
    (r"\b(touched?|grabbed?|hit|pushed?|beat|kicked?|assaulted?|abused?)\b", "ACTION"),
    (r"\b(boy|girl|man|men|teacher|principal|guard|security|group|gang)\b", "PERSON"),
    (r"\b(phone|message|text|whatsapp|photo|video|record)\b", "DIGITAL"),
    (r"\b(pregnant|injured?|hurt|wound|blood|bruise)\b", "MEDICAL"),
]


def extract_clues(text: str) -> list[dict]:
    """
    Returns list of clues with: type, detail, priority, matched_phrase
    Each clue includes what phrase triggered it.
    """
    text_lower = text.lower()
    clues = []
    seen_details = set()

    for rule in CLUE_RULES:
        matched_phrase = None
        for pattern in rule["patterns"]:
            m = re.search(pattern, text_lower)
            if m:
                matched_phrase = text_lower[m.start():m.end()]
                break

        if matched_phrase and rule["detail"] not in seen_details:
            seen_details.add(rule["detail"])
            clues.append({
                "type":           rule["type"],
                "detail":         rule["detail"],
                "priority":       rule["priority"],
                "matched_phrase": matched_phrase,
            })

    # Sort: HIGH first, then MEDIUM, then LOW
    order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    clues.sort(key=lambda c: order.get(c["priority"], 3))
    return clues


def highlight_phrases(text: str) -> list[dict]:
    """
    Returns list of { phrase, type, start, end } for police report highlighting.
    """
    highlights = []
    seen = set()
    for pattern, label in HIGHLIGHT_PATTERNS:
        for m in re.finditer(pattern, text, re.IGNORECASE):
            key = (m.start(), m.end())
            if key not in seen:
                seen.add(key)
                highlights.append({
                    "phrase": m.group(),
                    "type":   label,
                    "start":  m.start(),
                    "end":    m.end(),
                })
    highlights.sort(key=lambda h: h["start"])
    return highlights
