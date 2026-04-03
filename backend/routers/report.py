from fastapi import APIRouter, HTTPException
from datetime import datetime, timezone, timedelta
from bson import ObjectId
from collections import Counter
import uuid

from database import sessions_col, messages_col, reports_col, str_id
from services.clues import extract_clues, highlight_phrases

router = APIRouter()


@router.get("/report/{session_id}")
async def get_report(session_id: str):
    try:
        sid = ObjectId(session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    session = await sessions_col.find_one({"_id": sid})
    if not session:
        raise HTTPException(404, "Session not found")

    cursor   = messages_col.find({"session_id": session_id}).sort("ts", 1)
    messages = await cursor.to_list(length=500)
    if not messages:
        raise HTTPException(404, "No messages in this session")

    user_msgs = [m for m in messages if m.get("role") == "user"]

    # ── Emotion timeline ──────────────────────────────────────────────────────
    emotion_timeline = []
    emotion_counts   = Counter()
    peak_score       = 0.0

    for i, m in enumerate(user_msgs):
        em    = m.get("emotion") or {}
        label = em.get("label", "neutral")
        score = em.get("score", 0.5)
        emotion_timeline.append({
            "index":   i,
            "emotion": label,
            "score":   round(score, 3),
            "snippet": m["text"][:60] + ("..." if len(m["text"]) > 60 else ""),
        })
        emotion_counts[label] += score
        if score > peak_score:
            peak_score = score

    dominant_emotion = emotion_counts.most_common(1)[0][0] if emotion_counts else "neutral"

    # ── Entities (deduplicated across ALL messages) ───────────────────────────
    seen_ents    = set()
    all_entities = []
    for m in messages:
        for e in m.get("entities", []):
            key = (e["text"].lower(), e.get("type", ""))
            if key not in seen_ents:
                seen_ents.add(key)
                all_entities.append({"text": e["text"], "type": e.get("type", "UNKNOWN")})

    # ── Police clues: re-scan EVERY user message fresh ───────────────────────
    # This ensures old messages (saved before clues.py existed) are also covered
    seen_clue_keys = set()
    police_clues   = []
    all_highlights = []

    for m in user_msgs:
        text = m["text"]

        # Always re-run clue engine on every message — never trust stored clues
        fresh_clues      = extract_clues(text)
        fresh_highlights = highlight_phrases(text)

        # Collect highlights for this message
        if fresh_highlights:
            all_highlights.append({
                "message":    text,
                "highlights": fresh_highlights,
            })

        # Deduplicate clues across messages by (type + matched_phrase)
        for c in fresh_clues:
            # Use type + first 40 chars of detail as dedup key
            key = c["type"] + "|" + c["detail"][:40]
            if key not in seen_clue_keys:
                seen_clue_keys.add(key)
                police_clues.append({
                    "type":           c["type"],
                    "detail":         c["detail"],
                    "priority":       c["priority"],
                    "matched_phrase": c["matched_phrase"],
                    "source_message": text[:120],
                })

    # Sort HIGH → MEDIUM → LOW
    order = {"HIGH": 0, "MEDIUM": 1, "LOW": 2}
    police_clues.sort(key=lambda c: order.get(c["priority"], 3))

    # ── Therapist notes ───────────────────────────────────────────────────────
    therapist_notes = _generate_therapist_notes(
        emotion_timeline, dominant_emotion, peak_score, user_msgs
    )

    # ── Duration ─────────────────────────────────────────────────────────────
    duration = 0
    if len(messages) >= 2:
        t0 = messages[0].get("ts")
        t1 = messages[-1].get("ts")
        if t0 and t1:
            duration = max(1, round((t1 - t0).total_seconds() / 60))

    return {
        "session_id":       session_id,
        "session_title":    session.get("title", "Conversation"),
        "message_count":    len(messages),
        "duration_minutes": duration,
        "dominant_emotion": dominant_emotion,
        "peak_score":       round(peak_score, 3),
        "emotion_timeline": emotion_timeline,
        "entities":         all_entities,
        "police_clues":     police_clues,
        "all_highlights":   all_highlights,
        "therapist_notes":  therapist_notes,
    }


@router.post("/report/{session_id}/share")
async def create_share_link(session_id: str):
    try:
        ObjectId(session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    token   = uuid.uuid4().hex
    expires = datetime.now(timezone.utc) + timedelta(hours=24)
    await reports_col.insert_one({
        "session_id":  session_id,
        "share_token": token,
        "created_at":  datetime.now(timezone.utc),
        "expires_at":  expires,
    })
    return {
        "share_token": token,
        "share_url":   f"http://localhost:3000/report/share/{token}",
        "expires_at":  expires.isoformat(),
    }


@router.get("/report/share/{token}")
async def get_shared_report(token: str):
    record = await reports_col.find_one({"share_token": token})
    if not record:
        raise HTTPException(404, "Share link not found")
    if record["expires_at"] < datetime.now(timezone.utc):
        raise HTTPException(410, "Share link expired")
    return await get_report(record["session_id"])


def _generate_therapist_notes(timeline, dominant, peak, user_msgs):
    notes  = []
    emotion_set  = {t["emotion"] for t in timeline}
    all_text     = " ".join(m["text"].lower() for m in user_msgs)

    # Emotional state
    if dominant in ("fear", "anxiety"):
        notes.append({"category": "Emotional state",
            "note": f"Dominant emotion was {dominant} (peak {round(peak*100)}%). Possible acute stress or trauma activation. Assess for PTSD: hypervigilance, avoidance, intrusive thoughts."})
    elif dominant == "sadness":
        notes.append({"category": "Emotional state",
            "note": "Persistent sadness throughout session. Explore history of depressive episodes, current support network, and any suicidal ideation."})
    elif dominant == "anger":
        notes.append({"category": "Emotional state",
            "note": "Anger was the primary expressed emotion — may reflect healthy response to injustice. Validate before exploring deeper."})
    elif dominant == "neutral":
        notes.append({"category": "Emotional state",
            "note": "Flat emotional presentation may indicate dissociation, emotional numbness, or under-reporting. Explore gently across sessions."})
    else:
        notes.append({"category": "Emotional state",
            "note": f"Primary emotional tone was {dominant}. Monitor for changes across sessions."})

    # Trauma indicators
    if "fear" in emotion_set or "anxiety" in emotion_set:
        notes.append({"category": "Trauma indicators",
            "note": "Fear or anxiety present during recall. Use trauma-informed approach. Avoid pushing for details. Validate that their response is completely normal."})

    # Content-based notes
    if any(w in all_text for w in ["school", "college", "teacher", "student"]):
        notes.append({"category": "Institutional abuse",
            "note": "Incident appears to involve an educational setting. Explore power dynamics and whether reporting to school authorities has been attempted or considered."})

    if any(w in all_text for w in ["pregnant", "touch", "skirt", "assault", "abuse"]):
        notes.append({"category": "Sexual trauma",
            "note": "Content suggests possible sexual trauma. Do not push for details. Refer to a trained sexual trauma counselor. Assess for shame, self-blame, and body-related distress."})

    if any(w in all_text for w in ["trust", "believe", "tell", "no one"]):
        notes.append({"category": "Disclosure barriers",
            "note": "User expressed difficulty trusting or fear of not being believed. This is common in trauma cases. Reinforce: their experience is valid, and they are believed."})

    # Emotional range
    if len(emotion_set) >= 3:
        notes.append({"category": "Emotional dysregulation",
            "note": f"{len(emotion_set)} distinct emotional states in one session. Introduce grounding techniques: 5-4-3-2-1 sensory method, box breathing, safe-place visualisation."})

    notes.append({"category": "Safety assessment",
        "note": "Assess current safety: Is the perpetrator known to them? Do they share a space with them? Is there ongoing contact or risk? If yes, safety planning is the immediate priority."})

    notes.append({"category": "Follow-up actions",
        "note": "Review emotional arc at next session. Assess sleep quality, appetite, concentration, and social withdrawal. Consider referral to trauma specialist if symptoms persist beyond 4 weeks."})

    return notes
