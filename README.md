# Nova 🌿 — AI Companion for Emotional Support & Trauma Intelligence

> *A safe, private space to talk. A smart tool to help those who protect you.*

[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat&logo=python&logoColor=white)](https://python.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.111-009688?style=flat&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react&logoColor=black)](https://react.dev)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=flat&logo=mongodb&logoColor=white)](https://mongodb.com)
[![Ollama](https://img.shields.io/badge/LLM-Ollama%20%2F%20phi3-black?style=flat)](https://ollama.com)

---

## What is Nova?

Nova is an AI-powered emotional support platform designed for **trauma survivors, assault victims, students under stress, and anyone who needs a safe space to talk**.

Most victims of trauma — especially sexual assault, workplace harassment, or abuse — never report their experience. The reasons are universal: fear of not being believed, not knowing what evidence matters, and not having access to professional support at the moment they need it most.

**Nova bridges that gap.**

It listens. It understands. And in the background — with the user's full consent — it quietly builds a structured intelligence report that can be shared with **police or a therapist**, containing exactly the information professionals need to take action.

---

## The Problem We're Solving

| Without Nova | With Nova |
|---|---|
| Victim recalls events alone, forgets critical details | Conversation is preserved, timestamped, searchable |
| Police don't know what evidence to look for | Auto-generated clues: CCTV locations, forensic advice, witness suggestions |
| Therapist starts from scratch every session | Structured emotional arc and clinical notes ready before the first session |
| Victim fears not being believed | Nova validates immediately — "you are believed" |
| Evidence degrades over time | Key phrases, entities, and clues captured at the moment of disclosure |

---

## How It Works

```
User types (or speaks) → Nova responds with empathy
         ↓
   In the background:
   ├── HuggingFace emotion model  → detects fear, anxiety, sadness, anger in real-time
   ├── spaCy NER                  → extracts locations, people, times, organizations
   └── Rule-based clue engine     → generates police/therapist actionable suggestions
         ↓
   Everything stored in MongoDB Atlas
         ↓
   User clicks "View Report" → full intelligence dashboard generated
   User clicks "Share"       → 24-hour secure read-only link created
```

---

## Key Features

### 💬 Trauma-Informed Chat
- Powered by a **local LLM via Ollama** (phi3, Mistral, LLaMA3) — no data sent to third parties
- Personality: casual, warm, supportive friend — not clinical
- Asks one question at a time, never rushes the user
- Voice input via Whisper (optional)

### 🧠 Live Emotion Detection
- Uses `j-hartmann/emotion-english-distilroberta-base` (HuggingFace, ~300MB, CPU)
- Detects 7 emotions: joy, sadness, fear, anger, disgust, surprise, anxiety
- Animated emotion orb updates in real-time as conversation progresses

### 📍 Named Entity Recognition
- spaCy `en_core_web_sm` extracts: locations, people, times, organizations, facilities
- Entities displayed inline in chat and aggregated in the report

### 🚔 Police Intelligence Report
- **Highlighted phrases** — evidence-relevant words colour-coded by category
- **Actionable clues** — CCTV suggestions, forensic advice, witness identification, digital evidence preservation
- **Priority levels** — HIGH / MEDIUM / LOW for each clue
- Rule-based engine: 25+ keyword patterns covering assault, location, digital evidence, threats

### 🧬 Therapist Clinical Notes
- Auto-generated from emotion arc across the session
- Categories: Emotional state, Trauma indicators, Disclosure barriers, Safety assessment, Follow-up actions
- Content-aware: detects school abuse, sexual trauma, self-blame patterns

### 🔗 Secure Share Links
- One-click generation of a 24-hour read-only link
- User controls what is shared (police section / therapist section / both)
- Token stored in MongoDB, expires automatically

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18 + Vite, Manrope + Public Sans fonts |
| **Backend** | FastAPI (Python 3.11), async with Motor |
| **Database** | MongoDB Atlas (cloud, free tier) |
| **LLM** | Ollama — phi3 / Mistral / LLaMA3 (runs locally) |
| **Emotion Detection** | HuggingFace `distilroberta-base` (CPU, ~300MB) |
| **NER** | spaCy `en_core_web_sm` (12MB) |
| **Voice** | OpenAI Whisper `tiny` (39MB, optional) |
| **Containerisation** | Docker + Docker Compose |

---

## Architecture

```
┌─────────────────────────────────────────────────────┐
│                   React Frontend                     │
│  Landing → Chat → Report → Sessions (Admin)         │
│  Emotion orb · NER sidebar · Highlighted phrases    │
└────────────────────┬────────────────────────────────┘
                     │ HTTP / REST
┌────────────────────▼────────────────────────────────┐
│                  FastAPI Backend                     │
│  /chat · /sessions · /report · /transcribe          │
│  /report/{id}/share · /admin/stats                  │
└──────┬──────────────┬──────────────┬────────────────┘
       │              │              │
  ┌────▼────┐   ┌─────▼─────┐  ┌───▼──────────┐
  │  Ollama  │   │ HuggingFace│  │    spaCy     │
  │  (LLM)  │   │  Emotion   │  │     NER      │
  │  local  │   │   Model    │  │   + Clues    │
  └─────────┘   └───────────┘  └──────────────┘
                     │
         ┌───────────▼────────────┐
         │     MongoDB Atlas      │
         │  nova_sessions         │
         │  nova_messages         │
         │  nova_reports          │
         └────────────────────────┘
```

---

## Project Structure

```
nova/
├── backend/
│   ├── main.py                  # FastAPI app + CORS
│   ├── database.py              # MongoDB Atlas connection
│   ├── routers/
│   │   ├── chat.py              # POST /chat + POST /transcribe
│   │   ├── sessions.py          # CRUD /sessions
│   │   ├── report.py            # GET /report + share links
│   │   └── admin.py             # GET /admin/stats
│   ├── services/
│   │   ├── llm.py               # Ollama client
│   │   ├── emotion.py           # HuggingFace emotion
│   │   ├── ner.py               # spaCy NER
│   │   └── clues.py             # Rule-based clue engine (25+ patterns)
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── pages/
│   │   │   ├── Landing.jsx      # Hero + animations + bento grid
│   │   │   ├── Chat.jsx         # 3-column layout, live analysis
│   │   │   ├── Report.jsx       # Intelligence dashboard
│   │   │   └── Admin.jsx        # Session history
│   │   ├── components/
│   │   │   ├── Navbar.jsx
│   │   │   └── EmotionOrb.jsx
│   │   └── utils/api.js
│   └── package.json
│
├── docker-compose.yml
├── setup_ollama.py
└── .env.example
```

---

## Getting Started

### Prerequisites
- Node 20+, Python 3.11+
- [Ollama](https://ollama.com) installed
- MongoDB Atlas account (free)

### Quick Start

```bash
# 1. Clone
git clone https://github.com/imarshbir/nova.git
cd nova

# 2. Start Ollama + pull model
ollama serve
ollama pull phi3        # ~2.3GB, needs 4GB free RAM
                        # or: ollama pull mistral (better quality, needs 8GB)

# 3. Backend
cd backend
python -m venv venv
venv\Scripts\activate.bat          # Windows
# source venv/bin/activate         # Mac/Linux
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload --port 8000

# 4. Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open **http://localhost:3000**

### Environment Variables

Copy `.env.example` to `backend/.env`:

```env
MONGO_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/?retryWrites=true&w=majority
DB_NAME=nova_db
OLLAMA_URL=http://localhost:11434
OLLAMA_MODEL=phi3
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/sessions` | Create new session |
| `GET`  | `/sessions` | List all sessions |
| `DELETE` | `/sessions/{id}` | Delete session |
| `POST` | `/chat` | Send message → get reply + analysis |
| `POST` | `/transcribe` | Voice → text (Whisper) |
| `GET`  | `/report/{id}` | Full intelligence report |
| `POST` | `/report/{id}/share` | Generate 24h share link |
| `GET`  | `/admin/stats` | Platform statistics |

Interactive docs: **http://localhost:8000/docs**

---

## Privacy & Ethics

- **Local LLM** — conversation never sent to OpenAI or any cloud AI service
- **User consent** — reports only generated and shared with explicit user action
- **No profiling** — no user accounts, no tracking, no ads
- **Data control** — users can delete any session permanently at any time
- **Crisis safety** — emergency helpline (iCall: 9152987821) always visible in chat

---

## Built For

**Eclipse Hackathon 2026** — *"Technology for Social Good"*

Nova was built in response to a real gap: most trauma victims never receive coordinated support from both mental health professionals and legal authorities. Nova is the bridge — a single conversation that generates both a therapist brief and a police intelligence report, with the user in full control.

---

## Team

Built with 🌿 by **Arshbir** — Eclipse Hackathon 2026

---

## License

MIT License — see [LICENSE](LICENSE) for details.
