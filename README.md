<div align="center">

# 🤖 J.A.R.V.I.S — Personal AI Assistant

### *Just A Rather Very Intelligent System*

**A voice-first, Iron Man–inspired AI companion powered by Google Gemini**

[![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18.0.0-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18.3.1-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Express](https://img.shields.io/badge/Express-4.22.2-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Gemini API](https://img.shields.io/badge/Google%20Gemini-API-4285F4?logo=google&logoColor=white)](https://aistudio.google.com/)
[![SQLite](https://img.shields.io/badge/SQLite-sql.js-003B57?logo=sqlite&logoColor=white)](https://sql.js.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[Features](#-features) •
[Tech Stack](#-tech-stack) •
[Quick Start](#-quick-start) •
[Project Structure](#-project-structure) •
[Architecture](#-architecture) •
[Future Roadmap](#-future-roadmap)

</div>

---

## 📖 About

**J.A.R.V.I.S** is a voice-enabled personal AI assistant inspired by Tony Stark's AI companion from the Iron Man universe. Speak a command, and JARVIS listens, understands your intent using **Google Gemini AI**, and responds back in a natural spoken voice — all wrapped in an animated, cinematic Iron Man–style HUD interface.

Unlike a simple chatbot wrapper, JARVIS is a complete full-stack application with its own backend, persistent memory system, voice engine, and security layer — built as an MCA mini-project to demonstrate practical AI integration, full-stack architecture, and modern web development practices.

> Built with ❤️ as a Mini-Project — 1st Year MCA, Department of MCA.

---

## ✨ Features

| Feature | Description |
|---|---|
| 🎙️ **Voice Interaction** | Full speech-to-text and text-to-speech using the browser's native Web Speech API — no external voice library required |
| 🧠 **AI Conversations** | Natural, intelligent responses powered by Google Gemini (`gemini-2.5-flash`) |
| 💾 **Long-Term Memory** | Automatically extracts and remembers facts about the user (name, preferences, habits) across sessions |
| ⚙️ **Personalized Settings** | Configure voice name, rate, pitch, volume, and AI behavior from an in-app settings panel |
| 🎨 **Animated HUD Interface** | Cinematic Iron Man–style boot sequence, reactor core, orbital rings, and live voice visualizer built with Framer Motion |
| 🛡️ **Security First** | Helmet HTTP headers, rate limiting, request validation, and a backend-only API key — never exposed to the browser |
| 📊 **Live System Stats** | Real-time CPU, memory, and session analytics displayed on the HUD |
| 🖥️ **Cross-Platform** | Runs as a web app (Chrome/Edge) or packaged as a native desktop app via Electron |
| 📝 **Persistent Storage** | Conversations, memories, sessions, and settings stored locally in a SQLite database |
| 🪵 **Structured Logging** | Winston-based logging with file rotation for requests, errors, and crash reports |

---

## 🛠 Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **React 18** | Component-based UI framework |
| **Vite** | Dev server & build tool with HMR |
| **Zustand** | Lightweight global state management |
| **Axios** | HTTP client with request/response interceptors |
| **Framer Motion** | Declarative animations and screen transitions |
| **react-hot-toast** | Toast notifications |
| **Web Speech API** | Native browser speech recognition & synthesis |
| **Web Audio API** | Procedurally generated sound effects |

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express** | REST API server |
| **@google/generative-ai** | Official Google Gemini SDK |
| **sql.js** | SQLite compiled to WebAssembly — zero native installs |
| **Winston** | Structured logging with rotation |
| **Helmet** | HTTP security headers |
| **express-rate-limit** | API rate limiting |
| **Morgan** | HTTP request logging |
| **dotenv** | Environment variable management |
| **uuid** | Unique session and record IDs |

### Tooling
| Technology | Purpose |
|---|---|
| **Electron** | Desktop application packaging |
| **Concurrently** | Run frontend + backend together |
| **Nodemon** | Auto-restart backend during development |
| **ESLint** | Code linting |

---

## 🏗 Architecture

```
┌──────────────┐      HTTP (Vite Proxy)      ┌──────────────────┐      Gemini API     ┌────────────────┐
│   Frontend   │ ───────────────────────────▶│  Backend Server   │────────────────────▶│  Google Gemini │
│  React + Vite│ ◀───────────────────────────│  Node.js + Express│◀────────────────────│   AI Model     │
│  (port 5173) │          JSON                │  (port 5000)      │                     └────────────────┘
└──────────────┘                              └────────┬─────────┘
       │                                                │
       ▼                                                ▼
 Web Speech API                              SQLite Database (sql.js)
 (Speech-to-Text /                          conversations · memories ·
  Text-to-Speech)                           settings · sessions · analytics
```

**Request flow:** User speaks → Web Speech API converts to text → sent to backend via REST API → validated and enriched with personality + memory context → forwarded to Gemini → response saved to database → returned to frontend → spoken aloud via Speech Synthesis.

---

## 📁 Project Structure

```
JARVIS/
├── backend/
│   ├── server.js                 # Express app entry point
│   ├── controllers/              # Request handlers (ai, memory, settings, system, voice)
│   ├── services/                 # Business logic (aiService, database, memoryService, ...)
│   ├── routes/                   # API route definitions
│   ├── middleware/                # Security, rate limiting, logging, error handling
│   ├── utils/logger.js           # Winston logger configuration
│   └── data/jarvis.db            # SQLite database (auto-generated)
│
├── frontend/
│   ├── index.html
│   ├── vite.config.js            # Dev server + backend proxy config
│   └── src/
│       ├── App.jsx               # Root component & boot sequence
│       ├── main.jsx              # React entry point
│       ├── components/           # MainInterface, CenterStage, SettingsPanel, MemoryPanel, ...
│       ├── audio/                # voiceEngine.js, audioManager.js
│       ├── utils/                # api.js, store.js (Zustand), time.js
│       └── styles/               # Global CSS and HUD theming
│
├── scripts/                      # setup.js, start.sh, start.bat, test.js
├── docs/                         # Extended documentation
├── logs/                         # Runtime log files (gitignored)
├── .env.example                  # Environment variable template
└── package.json                  # Root scripts (concurrently runs both servers)
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18 or higher
- A free **Google Gemini API key** → [Get one here](https://aistudio.google.com/apikey)
- **Google Chrome** or **Microsoft Edge** (required for Web Speech API support)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/the-vivekkumar/JARVIS-AI-Voice-Assistant.git
cd JARVIS-AI-Voice-Assistant

# 2. Run the automated setup — installs all dependencies (root, backend, frontend)
node scripts/setup.js

# 3. Configure your environment
#    Copy .env.example to .env (if not already done by setup) and add your key:
#    GEMINI_API_KEY=AIzaSy...your-key-here

# 4. Launch the application (runs backend + frontend together)
npm start

# 5. Open the app
#    Navigate to http://localhost:5173 in Chrome or Edge
```

### Manual Setup (Alternative)

```bash
npm install                  # Root dependencies
cd backend && npm install    # Backend dependencies
cd ../frontend && npm install # Frontend dependencies
cd ..
cp .env.example .env         # Then add your Gemini API key
npm start
```

### Running as a Desktop App

```bash
npm run dev      # Launches backend, waits for health check, then opens Electron window
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root (see `.env.example` for the full template):

| Variable | Description | Default |
|---|---|---|
| `GEMINI_API_KEY` | Your Google Gemini API key (**required**) | — |
| `GEMINI_MODEL` | Gemini model to use | `gemini-2.5-flash` |
| `PORT` | Backend server port | `5000` |
| `NODE_ENV` | Environment mode | `development` |
| `VOICE_NAME` | Default TTS voice | `Daniel` |
| `VOICE_RATE` | Default speech rate | `0.90` |
| `LOG_LEVEL` | Winston log verbosity | `info` |
| `DB_PATH` | SQLite database file path | `backend/data/jarvis.db` |

> ⚠️ **Never commit your `.env` file.** It is already excluded via `.gitignore`. Only `.env.example` (with placeholder values) should be pushed to GitHub.

---

## 🔌 API Overview

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/chat` | Send a message and receive an AI response |
| `POST` | `/api/ai/session` | Create a new conversation session |
| `GET` | `/api/ai/history/:sessionId` | Retrieve conversation history |
| `DELETE` | `/api/ai/session/:sessionId` | Clear a session's history |
| `GET` | `/api/memory` | Get all stored memories |
| `POST` | `/api/memory` | Save a new memory |
| `DELETE` | `/api/memory/:key` | Delete a specific memory |
| `GET` | `/api/settings` | Get all settings |
| `PUT` | `/api/settings` | Update settings |
| `GET` | `/health` | Backend health check |

---

## 🗺 Future Roadmap

- [ ] Wake word detection ("Hey JARVIS") for hands-free activation
- [ ] Streaming AI responses for reduced perceived latency
- [ ] Multi-language support
- [ ] Plugin/tool system (weather, calendar, smart home control via Gemini function calling)
- [ ] Mobile-friendly Progressive Web App (PWA)
- [ ] Multi-user support with authentication
- [ ] Signed Electron desktop builds with auto-update
- [ ] Visual analytics dashboard for usage statistics

---

## 🤝 Browser Compatibility

| Browser | Support |
|---|---|
| Google Chrome | ✅ Fully supported |
| Microsoft Edge | ✅ Fully supported |
| Mozilla Firefox | ❌ Not supported (no Web Speech API) |
| Safari | ⚠️ Partial (Speech Synthesis only) |

---

## 📄 License

This project is open-sourced for educational purposes under the [MIT License](LICENSE).

---

## 🙋 Author

**Vivek T.K**
1st Year MCA, Department of MCA
Mini-Project — Personal AI Assistant

GitHub: [@the-vivekkumar](https://github.com/the-vivekkumar)

---

<div align="center">

*"Sometimes you gotta run before you can walk."* — Tony Stark

</div>
