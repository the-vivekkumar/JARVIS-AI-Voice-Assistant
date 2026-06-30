// ─────────────────────────────────────────────────────────
//  JARVIS Voice Engine — v6 FINAL (simple & bulletproof)
//
//  Design principle: KEEP IT SIMPLE.
//  Every previous version added complexity that created new
//  bugs. This version uses the absolute minimum state.
//
//  HOW IT WORKS:
//  ─────────────
//  • continuous=false, interimResults=true (Edge-safe)
//  • One recognition instance per button press
//  • Long speech: auto-restart silently, accumulate finals
//  • Silence detected (no-speech error or 2.5s timer): deliver
//  • User presses Stop: deliver what we have, go idle
//  • TTS: straightforward, no retry complexity
//
//  STATE: only 3 flags that matter:
//  • _running   — recognition.start() was called, onend not yet fired
//  • _stopping  — user/system wants to stop, don't auto-restart
//  • _hasResult — onResult was already fired, don't fire again
// ─────────────────────────────────────────────────────────

class VoiceEngine {
  constructor() {
    this.synth             = window.speechSynthesis;
    this.recognition       = null;
    this.isListening       = false;
    this.isSpeaking        = false;
    this._currentUtterance = null;
    this._voicesReady      = false;
    this._speakQueue       = [];

    // Recognition state — intentionally minimal
    this._running      = false;
    this._stopping     = false;
    this._hasResult    = false;
    this._accumulated  = '';
    this._silenceTimer = null;
    this._SILENCE_MS   = 2500;

    this.settings = {
      rate: 1.15, pitch: 0.85, volume: 1.0,
      voiceName: 'Daniel', language: 'en-US',
    };

    // All callbacks assigned by MainInterface
    this.onStart         = null;
    this.onResult        = null;
    this.onEnd           = null;
    this.onError         = null;
    this.onSpeakStart    = null;
    this.onSpeakEnd      = null;
    this.onInterimResult = null;
    this.onSentence      = null;

    this._initVoices();
  }

  // ── Voices ──────────────────────────────────────────────
  _initVoices() {
    if (!this.synth) return;
    const load = () => {
      const list = this.synth.getVoices();
      if (list.length && !this._voicesReady) {
        this._voicesReady = true;
        if (this._speakQueue.length) {
          const { text, onComplete } = this._speakQueue.shift();
          this._doSpeak(text, onComplete);
        }
      }
    };
    load();
    if (this.synth.onvoiceschanged !== undefined) this.synth.onvoiceschanged = load;
    if (!this._voicesReady) {
      const t = setInterval(() => { load(); if (this._voicesReady) clearInterval(t); }, 100);
      setTimeout(() => clearInterval(t), 5000);
    }
  }

  _selectVoice() {
    const voices = this.synth.getVoices();
    if (!voices?.length) return null;
    const want = [
      this.settings.voiceName,
      'Microsoft David', 'Microsoft Mark', 'Microsoft James',
      'Google UK English Male', 'Daniel', 'Arthur', 'Microsoft George',
    ];
    for (const name of want) {
      const v = voices.find(v => v.name.toLowerCase().includes(name.toLowerCase()));
      if (v) return v;
    }
    return voices.find(v => v.lang?.startsWith('en')) || voices[0];
  }

  updateSettings(s) { this.settings = { ...this.settings, ...s }; }

  // ── Core: deliver accumulated text then go idle ──────────
  _deliver() {
    clearTimeout(this._silenceTimer);
    this._silenceTimer = null;
    if (this._hasResult) return;   // already delivered
    this._hasResult = true;
    const text = this._accumulated.trim();
    this._accumulated = '';
    if (text) {
      console.log('[VE] Delivering:', text);
      this.onResult?.(text);
    } else {
      this.onEnd?.();
    }
  }

  // ── Core: create and wire a fresh SR instance ────────────
  _makeSR() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    const r = new SR();
    r.continuous      = false;      // Edge-safe
    r.interimResults  = true;
    r.lang            = this.settings.language || 'en-US';
    r.maxAlternatives = 1;

    r.onstart = () => {
      console.log('[VE] onstart');
      this._running = true;
      // Only fire onStart (plays sound) on the very first start,
      // not on silent auto-restarts mid-speech
      if (!this._accumulated) {
        this.isListening = true;
        this.onStart?.();
      }
    };

    r.onresult = (e) => {
      let interim = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript.trim();
        if (e.results[i].isFinal) {
          this._accumulated += (this._accumulated ? ' ' : '') + t;
          // Reset silence timer — start counting from the last word spoken
          clearTimeout(this._silenceTimer);
          this._silenceTimer = setTimeout(() => {
            console.log('[VE] Silence timeout — delivering');
            this._stopping = true;
            this._deliver();
            try { this.recognition?.stop(); } catch (_) {}
          }, this._SILENCE_MS);
        } else {
          interim += t;
        }
      }
      const live = (this._accumulated ? this._accumulated + ' ' : '') + interim;
      if (live.trim()) this.onInterimResult?.(live.trim());
    };

    r.onerror = (e) => {
      console.warn('[VE] onerror:', e.error);
      this._running = false;

      if (e.error === 'aborted') return;

      if (e.error === 'no-speech') {
        // Silence — if we have text, deliver; otherwise show error
        if (this._accumulated.trim()) {
          this._stopping = true;
          this._deliver();
        } else {
          this.onError?.('no-speech');
        }
        return;
      }

      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        this._stopping = true;
        this.isListening = false;
        this.onError?.('Microphone permission denied. Click the lock icon in your browser and allow microphone.');
        return;
      }

      if (e.error === 'audio-capture') {
        this._stopping = true;
        this.isListening = false;
        this.onError?.('No microphone found. Please connect one and try again.');
        return;
      }

      // Any other error — deliver what we have
      this._stopping = true;
      if (this._accumulated.trim()) {
        this._deliver();
      } else {
        this.isListening = false;
        this.onError?.(`Mic error: ${e.error}`);
      }
    };

    r.onend = () => {
      console.log('[VE] onend | stopping:', this._stopping, ' accumulated:', JSON.stringify(this._accumulated));
      this._running = false;

      if (this._stopping) {
        // Intentional stop — deliver then go idle
        this.isListening = false;
        this._deliver();
        return;
      }

      // Recognition ended by itself (browser timeout, ~60s)
      // Auto-restart silently to keep catching speech
      console.log('[VE] Auto-restart');
      setTimeout(() => {
        if (this._stopping) return;   // stop was called while we waited
        this._launchSR();
      }, 100);
    };

    return r;
  }

  _launchSR() {
    if (this._stopping) return;
    this.recognition = this._makeSR();
    if (!this.recognition) {
      this.onError?.('Speech recognition not supported. Use Chrome or Edge.');
      return;
    }
    try {
      this.recognition.start();
    } catch (err) {
      console.error('[VE] start() threw:', err.message);
      this.isListening = false;
      this.onError?.(`Cannot start microphone: ${err.message}`);
    }
  }

  // ── PUBLIC API ───────────────────────────────────────────
  startListening() {
    // Hard guard: if already running, ignore
    if (this._running) {
      console.log('[VE] startListening ignored — already running');
      return;
    }

    // Cancel TTS if playing
    if (this.isSpeaking) {
      this.synth.cancel();
      this.isSpeaking = false;
      this._currentUtterance = null;
      this.onSpeakEnd?.();
    }

    // Full reset before starting
    clearTimeout(this._silenceTimer);
    this._silenceTimer = null;
    this._stopping     = false;
    this._hasResult    = false;
    this._accumulated  = '';
    this._running      = false;

    this._launchSR();
  }

  stopListening() {
    console.log('[VE] stopListening called');
    clearTimeout(this._silenceTimer);
    this._silenceTimer = null;
    this._stopping     = true;
    this.isListening   = false;

    if (this._running) {
      try { this.recognition?.stop(); } catch (_) {}
      // onend will fire and call _deliver()
    } else {
      // Not running — deliver immediately
      this._deliver();
    }
  }

  // ── TTS ─────────────────────────────────────────────────
  speak(text, onComplete = null) {
    if (!text?.trim()) { onComplete?.(); return; }
    if (!this.synth)   { onComplete?.(); return; }
    if (!this._voicesReady) {
      this._speakQueue = [{ text, onComplete }];
      this._initVoices();
      setTimeout(() => {
        if (this._speakQueue.length) {
          this._voicesReady = true;
          const item = this._speakQueue.shift();
          this._doSpeak(item.text, item.onComplete);
        }
      }, 1000);
      return;
    }
    this._doSpeak(text, onComplete);
  }

  _doSpeak(text, onComplete = null) {
    this.synth.cancel();
    this._currentUtterance = null;
    setTimeout(() => this._startUtterance(text, onComplete), 80);
  }

  _startUtterance(text, onComplete = null) {
    const clean = text
      .replace(/#{1,6}\s/g, '').replace(/[*_`~]/g, '')
      .replace(/\n{2,}/g, '. ').replace(/\n/g, ' ')
      .replace(/\s{2,}/g, ' ').trim();

    // Split into 8-word subtitle chunks
    const words  = clean.split(' ').filter(Boolean);
    const chunks = [];
    for (let i = 0; i < words.length; i += 8)
      chunks.push(words.slice(i, i + 8).join(' '));
    if (!chunks.length) chunks.push(clean);

    // Precompute char offsets
    const offsets = [];
    let pos = 0;
    for (const c of chunks) {
      const idx = clean.indexOf(c, pos);
      offsets.push(idx >= 0 ? idx : pos);
      pos = (idx >= 0 ? idx : pos) + c.length;
    }

    let chunkIdx = -1;
    const utter  = new SpeechSynthesisUtterance(clean);
    utter.rate   = parseFloat(this.settings.rate)   || 1.15;
    utter.pitch  = parseFloat(this.settings.pitch)  || 0.85;
    utter.volume = parseFloat(this.settings.volume) || 1.0;
    utter.lang   = 'en-US';
    const voice  = this._selectVoice();
    if (voice) utter.voice = voice;

    utter.onboundary = (e) => {
      if (e.name !== 'word') return;
      let ci = 0;
      for (let i = 0; i < offsets.length; i++) if (e.charIndex >= offsets[i]) ci = i;
      if (ci !== chunkIdx) { chunkIdx = ci; this.onSentence?.(chunks[ci], ci, chunks.length); }
    };

    utter.onstart = () => {
      console.log('[VE] TTS started');
      this.isSpeaking = true;
      this._currentUtterance = utter;
      if (!onComplete) this.onSpeakStart?.();
      // Show first chunk immediately
      if (chunkIdx === -1 && chunks.length) {
        chunkIdx = 0;
        this.onSentence?.(chunks[0], 0, chunks.length);
      }
    };

    utter.onend = () => {
      if (this._currentUtterance !== utter) return;
      console.log('[VE] TTS ended');
      this.isSpeaking = false;
      this._currentUtterance = null;
      if (!onComplete) this.onSpeakEnd?.();
      onComplete?.();
    };

    utter.onerror = (e) => {
      if (this._currentUtterance !== utter) return;
      if (e.error === 'interrupted' || e.error === 'canceled') {
        this.isSpeaking = false;
        this._currentUtterance = null;
        if (!onComplete) this.onSpeakEnd?.();
        return;
      }
      console.error('[VE] TTS error:', e.error);
      this.isSpeaking = false;
      this._currentUtterance = null;
      if (!onComplete) this.onSpeakEnd?.();
      onComplete?.();
    };

    this._currentUtterance = utter;

    try {
      this.synth.speak(utter);
      // Edge/Chrome paused bug fix
      setTimeout(() => {
        if (this.synth.paused && !this.synth.speaking) this.synth.resume();
      }, 400);
    } catch (err) {
      console.error('[VE] synth.speak threw:', err);
      this.isSpeaking = false;
      this._currentUtterance = null;
      if (!onComplete) this.onSpeakEnd?.();
      onComplete?.();
    }
  }

  stopSpeaking() {
    this._currentUtterance = null;
    this.synth?.cancel();
    this.isSpeaking = false;
    this.onSpeakEnd?.();
  }

  getAvailableVoices() {
    return (this.synth?.getVoices() || []).map(v => ({
      name: v.name, lang: v.lang, isDefault: v.default,
    }));
  }

  isWakeWord(t) {
    const c = t.toLowerCase().trim();
    return ['jarvis','hey jarvis','okay jarvis','hi jarvis','hello jarvis']
      .some(w => c.includes(w));
  }
}

export const voiceEngine = new VoiceEngine();
export default VoiceEngine;