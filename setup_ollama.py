#!/usr/bin/env python3
"""
Nova — Ollama setup & test script
Run this BEFORE starting the backend to verify everything works.

Usage:
    python setup_ollama.py                   # uses default model (mistral)
    python setup_ollama.py --model llama3    # use a different model
"""

import sys
import json
import time
import argparse
import urllib.request
import urllib.error

OLLAMA_URL = "http://localhost:11434"

def check(label, ok, detail=""):
    icon = "✅" if ok else "❌"
    print(f"  {icon}  {label}", f"({detail})" if detail else "")
    return ok


def ollama_running():
    try:
        with urllib.request.urlopen(f"{OLLAMA_URL}/api/tags", timeout=3) as r:
            return r.status == 200
    except Exception:
        return False


def list_models():
    try:
        with urllib.request.urlopen(f"{OLLAMA_URL}/api/tags", timeout=5) as r:
            data = json.loads(r.read())
            return [m["name"] for m in data.get("models", [])]
    except Exception:
        return []


def pull_model(model):
    print(f"\n  Pulling {model} — this may take a few minutes...")
    req = urllib.request.Request(
        f"{OLLAMA_URL}/api/pull",
        data=json.dumps({"name": model}).encode(),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            for line in r:
                try:
                    d = json.loads(line)
                    if "status" in d:
                        print(f"    {d['status']}", end="\r")
                except Exception:
                    pass
        print()
        return True
    except Exception as e:
        print(f"    Pull failed: {e}")
        return False


def test_chat(model):
    """Send a test message and verify dual-output format."""
    payload = {
        "model": model,
        "stream": False,
        "messages": [
            {
                "role": "system",
                "content": (
                    "You are Nova, a supportive friend. Reply casually in 2 sentences. "
                    "Then output <analysis>{\"emotion\":\"neutral\",\"score\":0.5,\"entities\":[],\"clues\":[]}</analysis>"
                )
            },
            {"role": "user", "content": "Hey, I'm feeling a bit stressed today."}
        ]
    }
    req = urllib.request.Request(
        f"{OLLAMA_URL}/api/chat",
        data=json.dumps(payload).encode(),
        headers={"Content-Type": "application/json"},
        method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data   = json.loads(r.read())
            content = data["message"]["content"]
            has_analysis = "<analysis>" in content
            return True, content[:120] + "...", has_analysis
    except Exception as e:
        return False, str(e), False


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--model", default="mistral", help="Ollama model name")
    args = parser.parse_args()
    model = args.model

    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    print("  Nova — Ollama Setup Check")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")

    # 1. Check Ollama is running
    running = ollama_running()
    check("Ollama is running", running, OLLAMA_URL)
    if not running:
        print("\n  ➜  Start Ollama first:  ollama serve")
        sys.exit(1)

    # 2. Check model availability
    models   = list_models()
    has_model = any(model in m for m in models)
    check(f"Model '{model}' available", has_model, f"found: {models or 'none'}")

    if not has_model:
        pull = input(f"\n  Pull {model} now? (~4–8GB) [y/N]: ").strip().lower()
        if pull == "y":
            ok = pull_model(model)
            if not ok:
                print(f"\n  ➜  Try manually:  ollama pull {model}")
                sys.exit(1)
        else:
            print(f"\n  ➜  Run:  ollama pull {model}")
            sys.exit(1)

    # 3. Test chat with dual output
    print(f"\n  Testing chat with {model}...")
    ok, preview, has_analysis = test_chat(model)
    check("Chat response received", ok, preview[:60] if ok else preview)
    check("<analysis> block present", has_analysis,
          "model follows dual-output format" if has_analysis else "may need prompt tuning")

    print("\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━")
    if ok:
        print(f"  ✅  Ready! Add to your .env:  OLLAMA_MODEL={model}")
    else:
        print("  ⚠️   Issues found. Check the errors above.")
    print("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n")


if __name__ == "__main__":
    main()
