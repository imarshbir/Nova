from fastapi import APIRouter
from database import sessions_col, messages_col

router = APIRouter(prefix="/admin")


@router.get("/stats")
async def get_stats():
    total_sessions = await sessions_col.count_documents({})
    total_messages = await messages_col.count_documents({})

    # Average duration
    pipeline = [{"$group": {"_id": None, "avg": {"$avg": "$duration_minutes"}}}]
    result   = await sessions_col.aggregate(pipeline).to_list(1)
    avg_dur  = round(result[0]["avg"]) if result and result[0]["avg"] else 0

    # Emotion distribution across all user messages
    pipeline2 = [
        {"$match": {"role": "user"}},
        {"$group": {"_id": "$emotion.label", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
    ]
    em_dist = await messages_col.aggregate(pipeline2).to_list(10)

    return {
        "total_sessions": total_sessions,
        "total_messages": total_messages,
        "avg_duration":   avg_dur,
        "emotion_distribution": [
            {"emotion": d["_id"] or "neutral", "count": d["count"]}
            for d in em_dist
        ],
    }
