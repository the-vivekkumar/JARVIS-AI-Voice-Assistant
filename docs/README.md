# J.A.R.V.I.S — Personal AI Assistant (Gemini Edition)

> Just A Rather Very Intelligent System  
> Powered by Google Gemini AI — free to use with your Google AI Studio key.

---

## Requirements

- **Node.js 18+** — https://nodejs.org
- **Chrome or Edge** — required for voice recognition (Web Speech API)
- **Google AI Studio API key** — free at https://aistudio.google.com/apikey
- Windows, macOS, or Linux

---

## Setup (3 steps)

### Step 1 — Install

```bash
node scripts/setup.js
```

### Step 2 — Add your FREE Gemini API key

1. Go to **https://aistudio.google.com/apikey**
2. Sign in with your Google account
3. Click **Create API Key**
4. Copy it
5. Open `.env` and paste it:

```
GEMINI_API_KEY=AIzaSy...your-real-key-here
```

That's all. Gemini is **free** with generous daily limits.

### Step 3 — Start JARVIS

**macOS / Linux:**
```bash
./scripts/start.sh
```

**Windows:**
```
scripts\start.bat
```

**Or directly:**
```bash
npm start
```

Open **http://localhost:5173** in Chrome or Edge.

---

## How to Use

- Watch the Iron Man startup sequence
- JARVIS greets you by voice
- Click **SPEAK TO JARVIS** or press **Space** to talk
- Click **TEST PIPELINE** to verify everything works without the mic
- Click **DBG** in the top bar (or press **Alt+D**) for the debug panel
- Press **Escape** to stop JARVIS mid-sentence

---

## Gemini Models

Set in `.env` with `GEMINI_MODEL=`:

| Model | Speed | Quality | Notes |
|---|---|---|---|
| `gemini-1.5-flash` | Fast | Great | **Default — recommended** |
| `gemini-1.5-flash-8b` | Fastest | Good | Best for quick replies |
| `gemini-1.5-pro` | Slower | Best | Deepest reasoning |
| `gemini-2.0-flash-exp` | Fast | Excellent | Newest model |

All are free within Google AI Studio's rate limits.

---

## Troubleshooting

**NEURAL NET shows OFFLINE**
Backend isn't running or crashed. Open a terminal, run:
```bash
cd backend && node server.js
```
Check the output for errors.

**"GEMINI_API_KEY not configured"**
Edit `.env` and make sure your key is on this line with no spaces:
```
GEMINI_API_KEY=AIzaSyYOURKEYHERE
```

**No voice / microphone not working**
- Only Chrome and Edge support Web Speech API. Firefox does not.
- Click the lock icon in Chrome's address bar → allow Microphone
- Use the **TEST PIPELINE** button to verify AI works independently of the mic

**"API key invalid" error**
- Make sure you copied the full key from https://aistudio.google.com/apikey
- The key starts with `AIzaSy`
- Restart the backend after editing `.env`

**Rate limit errors**
Gemini free tier has per-minute limits. Wait 60 seconds and try again. Switch to `gemini-1.5-flash-8b` for higher free rate limits.

---

## Project Structure

```
jarvis/
├── .env                        ← Your API key goes here
├── backend/
│   ├── server.js               ← Express server
│   ├── services/aiService.js   ← Gemini API integration
│   ├── services/database.js    ← SQLite (sql.js)
│   ├── services/memoryService.js
│   ├── services/settingsService.js
│   └── controllers/            ← Route handlers
├── frontend/
│   ├── src/
│   │   ├── components/         ← All UI (React)
│   │   ├── audio/voiceEngine.js  ← Speech rec + TTS
│   │   ├── audio/audioManager.js ← Sound effects
│   │   └── utils/              ← Store, API client
│   └── src/styles/             ← All CSS
├── scripts/
│   ├── setup.js                ← Installer
│   ├── start.sh                ← macOS/Linux launcher
│   └── start.bat               ← Windows launcher
└── logs/                       ← Application logs
```

---

## Privacy

- Conversations stored locally in `backend/data/jarvis.db`
- API key stored in `.env` on your machine
- Only the text of your messages is sent to Google's Gemini API
- No telemetry sent anywhere else
