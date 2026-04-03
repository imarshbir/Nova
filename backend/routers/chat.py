from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
from datetime import datetime, timezone
from bson import ObjectId

from database import sessions_col, messages_col, str_id
from services import llm, emotion, ner
from services.clues import extract_clues, highlight_phrases

router = APIRouter()


class ChatRequest(BaseModel):
    session_id: str
    text: str


@router.post("/chat")
async def chat(req: ChatRequest):
    try:
        sid = ObjectId(req.session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    session = await sessions_col.find_one({"_id": sid})
    if not session:
        raise HTTPException(404, "Session not found")

    cursor  = messages_col.find({"session_id": req.session_id}).sort("ts", 1).limit(10)
    history = await cursor.to_list(length=10)

    # 1. LLM — warm reply only
    llm_result = await llm.chat(history, req.text)
    reply      = llm_result["reply"]

    # 2. Emotion — HuggingFace, always on user text
    em = emotion.detect_emotion(req.text)
    if em["label"] == "neutral" and em["score"] == 0.5:
        llm_em = llm_result["analysis"].get("emotion", "neutral")
        llm_sc = llm_result["analysis"].get("score", 0.5)
        if llm_em != "neutral":
            em = {"label": llm_em, "score": llm_sc}

    # 3. NER — spaCy
    ner_entities = ner.extract_entities(req.text)

    # 4. Clues — rule-based engine, 100% reliable
    clues      = extract_clues(req.text)
    highlights = highlight_phrases(req.text)

    now = datetime.now(timezone.utc)

    await messages_col.insert_one({
        "session_id": req.session_id,
        "role":       "user",
        "text":       req.text,
        "ts":         now,
        "emotion":    em,
        "entities":   ner_entities,
        "clues":      clues,
        "highlights": highlights,
    })

    await messages_col.insert_one({
        "session_id": req.session_id,
        "role":       "nova",
        "text":       reply,
        "ts":         now,
        "emotion":    {"label": "neutral", "score": 0.5},
        "entities":   [],
        "clues":      [],
        "highlights": [],
    })

    await sessions_col.update_one(
        {"_id": sid},
        {"$inc": {"message_count": 2}, "$set": {"updated_at": now, "dominant_emotion": em["label"]}}
    )

    return {
        "reply": reply,
        "analysis": {
            "emotion":    em["label"],
            "score":      em["score"],
            "entities":   ner_entities,
            "clues":      clues,
            "highlights": highlights,
        }
    }


@router.post("/transcribe")
async def transcribe(audio: UploadFile = File(...)):
    try:
        import whisper, tempfile, os
        data = await audio.read()
        with tempfile.NamedTemporaryFile(suffix=".webm", delete=False) as f:
            f.write(data); tmp_path = f.name
        model  = whisper.load_model("tiny")
        result = model.transcribe(tmp_path)
        os.unlink(tmp_path)
        return {"text": result["text"].strip()}
    except Exception as e:
        return {"text": "", "error": str(e)}
