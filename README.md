# Nova 🤍

> An AI companion for emotional support — with smart reporting for police and therapists.

---

## Architecture

```
React (Vite)  ←→  FastAPI  ←→  MongoDB
                      ↓
                   Ollama (local LLM)
                   spaCy  (NER)
                   HuggingFace (emotion)
                   Whisper (voice, optional)
```

---

## Prerequisites

| Tool | Install |
|------|---------|
| Node 20+ | https://nodejs.org |
| Python 3.11+ | https://python.org |
| MongoDB 7 | https://www.mongodb.com/try/download/community |
| Ollama | https://ollama.com |
| Docker (optional) | https://docker.com |

**RAM requirement:** ~12GB free
- Ollama model (Mistral 7B): ~5GB
- HuggingFace emotion model: ~300MB
- spaCy sm model: ~12MB
- MongoDB + FastAPI: ~200MB
- React dev server: ~150MB

---

## Option A — Run with Docker (easiest)

```bash
# 1. Start Ollama on your HOST machine (not inside Docker)
ollama serve
ollama pull mistral          # or: ollama pull llama3

# 2. Clone and start everything
git clone <repo>
cd nova
docker-compose up --build

# 3. Open
#    Frontend  →  http://localhost:3000
#    API docs  →  http://localhost:8000/docs
```

---

## Option B — Run locally without Docker

### 1. Start MongoDB

```bash
# macOS (Homebrew)
brew services start mongodb-community

# Ubuntu/Debian
sudo systemctl start mongod

# Windows
net start MongoDB
```

### 2. Start Ollama

```bash
ollama serve                  # keep this running in a terminal
ollama pull mistral           # first-time download ~4GB
```

**Model options by RAM:**
| Model | RAM needed | Speed |
|-------|-----------|-------|
| `tinyllama` | ~1GB | Very fast |
| `phi3` | ~2GB | Fast |
| `mistral` | ~5GB | Good quality ← recommended |
| `llama3` | ~6GB | Best quality |

### 3. Backend

```bash
cd nova/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Download spaCy model
python -m spacy download en_core_web_sm

# Copy and edit env file
cp ../.env.example .env
# Edit .env: set OLLAMA_MODEL=mistral (or your chosen model)

# Verify Ollama is working
python ../setup_ollama.py --model mistral

# Start the API
uvicorn main:app --reload --port 8000
```

The first request will download the HuggingFace emotion model (~300MB) automatically.

### 4. Frontend

```bash
cd nova/frontend

npm install
npm run dev
```

Open http://localhost:3000

---

## Voice Input (optional)

Voice-to-text uses OpenAI Whisper (runs fully locally):

```bash
# Install system dependency
# macOS:  brew install ffmpeg
# Ubuntu: sudo apt install ffmpeg
# Windows: https://ffmpeg.org/download.html

# Install whisper
pip install openai-whisper

# Uncomment in requirements.txt:
# openai-whisper==20231117
```

Whisper `tiny` model (~39MB) is used by default — fast, good enough for short voice messages.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/sessions` | Create a new session |
| GET | `/sessions` | List all sessions |
| GET | `/sessions/{id}` | Get session + messages |
| DELETE | `/sessions/{id}` | Delete session |
| POST | `/chat` | Send message, get Nova reply + analysis |
| POST | `/transcribe` | Upload audio, get text |
| GET | `/report/{session_id}` | Get full structured report |
| POST | `/report/{session_id}/share` | Generate 24h share link |
| GET | `/report/share/{token}` | View shared report |
| GET | `/admin/stats` | App-wide statistics |
| GET | `/health` | Health check |

Full interactive docs: http://localhost:8000/docs

---

## Data Structure

```json
// Message stored in MongoDB
{
  "_id": "ObjectId",
  "session_id": "string",
  "role": "user | nova",
  "text": "I was near the bank when...",
  "ts": "2026-04-01T21:00:00Z",
  "emotion": {
    "label": "fear",
    "score": 0.87
  },
  "entities": [
    { "text": "HDFC Bank", "type": "ORGANIZATION" },
    { "text": "MG Road",   "type": "LOCATION" }
  ],
  "clues": [
    {
      "type": "EVIDENCE",
      "detail": "Banks have mandatory CCTV. Request footage for Tuesday night 9–11 PM.",
      "priority": "HIGH"
    }
  ]
}
```

---

## Choosing your LLM

Edit `backend/.env`:

```env
OLLAMA_MODEL=mistral       # 7B — best balance
OLLAMA_MODEL=llama3        # 8B — better reasoning
OLLAMA_MODEL=phi3          # 3.8B — low RAM
OLLAMA_MODEL=tinyllama     # 1.1B — fastest, weakest
OLLAMA_MODEL=gemma2        # 9B — needs more RAM
```

---

## Project Structure

```
nova/
├── frontend/
│   ├── src/
│   │   ├── App.jsx              # Router
│   │   ├── pages/
│   │   │   ├── Landing.jsx      # Home page
│   │   │   ├── Chat.jsx         # Main chat UI
│   │   │   ├── Report.jsx       # Intelligence dashboard
│   │   │   └── Admin.jsx        # Session history
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── EmotionOrb.jsx   # Animated emotion indicator
│   │   └── utils/
│   │       └── api.js           # All API calls
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── backend/
│   ├── main.py                  # FastAPI app + CORS
│   ├── database.py              # MongoDB connection
│   ├── routers/
│   │   ├── chat.py              # /chat + /transcribe
│   │   ├── sessions.py          # /sessions CRUD
│   │   ├── report.py            # /report + share links
│   │   └── admin.py             # /admin/stats
│   ├── services/
│   │   ├── llm.py               # Ollama client + parser
│   │   ├── emotion.py           # HuggingFace emotion
│   │   └── ner.py               # spaCy NER
│   ├── requirements.txt
│   └── Dockerfile
│
├── docker-compose.yml
├── setup_ollama.py              # Verify Ollama setup
└── .env.example
```

---

## Hackathon Demo Script (2 minutes)

1. Open http://localhost:3000 → Landing page
2. Click "Start talking"
3. Type: *"I was walking near the HDFC Bank on MG Road on Tuesday night and someone followed me. I'm really scared."*
4. Watch: emotion orb shifts to **Fear**, NER tags appear in the sidebar (ORGANIZATION, LOCATION, TIME)
5. Nova responds warmly, asks one follow-up question
6. Click **"View Report"**
7. Show: animated emotion timeline, evidence clues (CCTV, witnesses), therapist notes
8. Click **"Share link"** → copy the 24h read-only URL
9. Switch tabs: Police intel vs Therapist notes

That's your demo. ✅
