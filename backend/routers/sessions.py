from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime, timezone
from bson import ObjectId

from database import sessions_col, messages_col, str_id

router = APIRouter()


class CreateSessionRequest(BaseModel):
    title: str = "New conversation"


@router.post("/sessions")
async def create_session(req: CreateSessionRequest):
    now = datetime.now(timezone.utc)
    doc = {
        "title":         req.title,
        "message_count": 0,
        "created_at":    now,
        "updated_at":    now,
        "dominant_emotion": "neutral",
        "duration_minutes": 0,
    }
    result = await sessions_col.insert_one(doc)
    doc["_id"] = str(result.inserted_id)
    return doc


@router.get("/sessions")
async def get_sessions():
    cursor = sessions_col.find().sort("created_at", -1).limit(50)
    docs   = await cursor.to_list(length=50)
    return [str_id(d) for d in docs]


@router.get("/sessions/{session_id}")
async def get_session(session_id: str):
    try:
        sid = ObjectId(session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    session = await sessions_col.find_one({"_id": sid})
    if not session:
        raise HTTPException(404, "Session not found")

    # Fetch all messages for this session
    cursor   = messages_col.find({"session_id": session_id}).sort("ts", 1)
    messages = await cursor.to_list(length=500)

    return {
        **str_id(session),
        "messages": [str_id(m) for m in messages]
    }


@router.delete("/sessions/{session_id}")
async def delete_session(session_id: str):
    try:
        sid = ObjectId(session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    await sessions_col.delete_one({"_id": sid})
    await messages_col.delete_many({"session_id": session_id})
    return {"deleted": True}


@router.patch("/sessions/{session_id}/title")
async def update_title(session_id: str, body: dict):
    try:
        sid = ObjectId(session_id)
    except Exception:
        raise HTTPException(400, "Invalid session_id")

    new_title = body.get("title", "").strip()
    if not new_title:
        raise HTTPException(400, "Title cannot be empty")

    await sessions_col.update_one({"_id": sid}, {"$set": {"title": new_title}})
    return {"updated": True}
