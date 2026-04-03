import httpx
import json
import re
import os

OLLAMA_URL   = os.getenv("OLLAMA_URL",   "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "phi3")   # swap to llama3 etc.

SYSTEM_PROMPT = """You are Nova, a caring friend. Listen and support the user warmly.
Reply in 2 sentences max. Be casual. Ask one question only.


After your reply, write this block exactly:
<analysis>{"emotion": "neutral", "score": 0.5, "entities": [], "clues": []}</analysis>

Replace the values:
- emotion: one of joy, sadness, fear, anger, anxiety, neutral
- score: 0.0 to 1.0 (how strong the emotion is)
- entities: list objects like {"text": "MG Road", "type": "LOCATION"} if user mentions places/people/times
- clues: list objects like {"type": "EVIDENCE", "detail": "Banks have CCTV cameras"} if relevant"""


async def chat(session_history: list[dict], user_message: str) -> dict:
    """
    Call Ollama and return:
      { reply: str, analysis: { emotion, score, entities, clues } }
    """
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]
    for m in session_history[-10:]:          # keep last 10 for context window
        messages.append({"role": m["role"] if m["role"] != "nova" else "assistant",
                          "content": m["text"]})
    messages.append({"role": "user", "content": user_message})

    async with httpx.AsyncClient(timeout=300) as client:
        resp = await client.post(
            f"{OLLAMA_URL}/api/chat",
            json={"model": OLLAMA_MODEL, "messages": messages, "stream": False}
        )
        resp.raise_for_status()
        raw = resp.json()["message"]["content"]

    return _parse_response(raw)


def _parse_response(raw: str) -> dict:
    """Split Nova reply from hidden <analysis> block."""
    analysis = {"emotion": "neutral", "score": 0.5, "entities": [], "clues": []}

    match = re.search(r"<analysis>(.*?)</analysis>", raw, re.DOTALL)
    if match:
        try:
            analysis = json.loads(match.group(1).strip())
        except json.JSONDecodeError:
            pass
        reply = raw[:match.start()].strip()
    else:
        reply = raw.strip()

    # Clamp score
    analysis["score"] = max(0.0, min(1.0, float(analysis.get("score", 0.5))))

    return {"reply": reply, "analysis": analysis}
