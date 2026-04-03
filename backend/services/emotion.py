"""
Emotion detection using j-hartmann/emotion-english-distilroberta-base
~300MB, runs on CPU, 7 classes: joy, sadness, fear, anger, disgust, surprise, neutral
Loaded once at startup, cached in memory.
"""
from functools import lru_cache

_pipeline = None

def _get_pipeline():
    global _pipeline
    if _pipeline is None:
        try:
            from transformers import pipeline
            _pipeline = pipeline(
                "text-classification",
                model="j-hartmann/emotion-english-distilroberta-base",
                top_k=1,
                device=-1   # CPU only — safe for 12GB RAM
            )
        except Exception as e:
            print(f"[emotion] Could not load model: {e}. Falling back to LLM emotion.")
            _pipeline = "unavailable"
    return _pipeline


def detect_emotion(text: str) -> dict:
    """Returns { label: str, score: float }"""
    pipe = _get_pipeline()
    if pipe == "unavailable" or not text.strip():
        return {"label": "neutral", "score": 0.5}
    try:
        result = pipe(text[:512])[0]   # truncate long text
        return {"label": result["label"].lower(), "score": round(result["score"], 3)}
    except Exception:
        return {"label": "neutral", "score": 0.5}
