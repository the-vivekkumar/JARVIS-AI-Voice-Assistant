import React, { useEffect, useRef, useCallback, useState } from 'react';
import { toast } from 'react-hot-toast';
import { useAppStore } from '../utils/store.js';
import { api } from '../utils/api.js';
import { voiceEngine } from '../audio/voiceEngine.js';
import { audioManager } from '../audio/audioManager.js';
import TopBar         from './TopBar.jsx';
import SidePanelLeft  from './SidePanelLeft.jsx';
import SidePanelRight from './SidePanelRight.jsx';
import CenterStage    from './CenterStage.jsx';
import BottomBar      from './BottomBar.jsx';
import SettingsPanel  from './SettingsPanel.jsx';
import MemoryPanel    from './MemoryPanel.jsx';
import DebugPanel     from './DebugPanel.jsx';
import '../styles/main.css';

export default function MainInterface() {
  const {
    setListening, setSpeaking, setProcessing,
    setStatusText, addMessage, addTranscript,
    settingsPanelOpen, memoryPanelOpen, incrementExchanges,
  } = useAppStore();

  // storeRef for reading current values inside callbacks
  // without creating stale closures
  const storeRef = useRef(useAppStore.getState());
  useEffect(() => useAppStore.subscribe(s => { storeRef.current = s; }), []);

  const [debugVisible, setDebugVisible] = useState(false);
  const [debugLog,     setDebugLog]     = useState([]);
  const log = useCallback((level, msg, detail = '') => {
    setDebugLog(p => [...p.slice(-60), {
      id: Date.now() + Math.random(),
      time: new Date().toLocaleTimeString('en-US', { hour12: false }),
      level, msg, detail,
    }]);
  }, []);

  // ── Settings (load once) ────────────────────────────────
  const settingsLoaded = useRef(false);
  useEffect(() => {
    if (settingsLoaded.current) return;
    settingsLoaded.current = true;
    api.getVoiceSettings()
      .then(s => voiceEngine.updateSettings({
        rate: s['voice.rate'], pitch: s['voice.pitch'],
        volume: s['voice.volume'], voiceName: s['voice.name'],
        language: s['voice.language'],
      })).catch(() => {});
    api.getSettings()
      .then(s => {
        useAppStore.getState().setSettings(s);
        audioManager.setEnabled(s['ui.sound_fx']?.value !== false);
      }).catch(() => {});
  }, []);

  // ── Send text to API, play response ─────────────────────
  const handleUserInput = useCallback(async (text) => {
    if (!text?.trim()) return;
    log('INFO', 'You said', `"${text}"`);

    // Get sessionId at call time (not from closure)
    let sessionId = storeRef.current.sessionId;
    const context = storeRef.current.conversationMessages;

    if (!sessionId) {
      try {
        const s = await api.createSession();
        useAppStore.getState().initSession(s.sessionId);
        sessionId = s.sessionId;
      } catch {
        setStatusText('BACKEND OFFLINE');
        toast.error('Backend offline. Run: cd backend && node server.js');
        return;
      }
    }

    addTranscript('user', text);
    addMessage('user', text);
    setProcessing(true);
    setStatusText('PROCESSING, SIR...');
    audioManager.playProcessing();

    let tries = 0;
    const send = async () => {
      try {
        const res = await api.chat(sessionId, text.trim(), context);
        if (!res?.response) throw new Error('Empty response');

        addMessage('assistant', res.response);
        incrementExchanges();
        setProcessing(false);
        audioManager.playSuccess();
        setStatusText('JARVIS RESPONDING...');
        setSpeaking(true);

        // Set onSentence BEFORE speak() — first chunk fires in utter.onstart
        voiceEngine.onSentence = (sentence) => {
          if (sentence?.trim()) addTranscript('jarvis', sentence);
        };

        voiceEngine.speak(res.response, () => {
          voiceEngine.onSentence = null;
          setSpeaking(false);
          setStatusText('AWAITING YOUR COMMAND, SIR');
        });

      } catch (err) {
        tries++;
        const msg = err.message || '';
        if (tries <= 2 && (msg.includes('overloaded') || msg.includes('503'))) {
          setStatusText(`RETRYING ${tries}/2...`);
          await new Promise(r => setTimeout(r, 2000));
          return send();
        }
        setProcessing(false);
        setSpeaking(false);
        voiceEngine.onSentence = null;
        const display = msg.includes('ECONNREFUSED')
          ? 'Backend offline — run: cd backend && node server.js'
          : msg;
        setStatusText('ERROR — CHECK DEBUG PANEL');
        log('ERROR', 'API failed', display);
        toast.error(display, { duration: 5000 });
        setTimeout(() => setStatusText('AWAITING YOUR COMMAND, SIR'), 5000);
      }
    };
    await send();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [log]);

  // ── Wire voiceEngine once ────────────────────────────────
  useEffect(() => {
    // Fires only on the very first recognition start (not auto-restarts)
    voiceEngine.onStart = () => {
      setListening(true);
      setStatusText('LISTENING — SPEAK NOW...');
      audioManager.playListenStart();
    };

    // Live preview of what's being heard
    voiceEngine.onInterimResult = (t) => {
      const preview = t.length > 55 ? '...' + t.slice(-55) : t;
      setStatusText(`"${preview}"`);
    };

    // Full final transcript — send to API
    voiceEngine.onResult = (transcript) => {
      setListening(false);
      audioManager.playListenStop();
      log('SPEECH', 'Heard', transcript);
      handleUserInput(transcript);
    };

    // Fires only when user stopped with nothing said
    voiceEngine.onEnd = () => {
      setListening(false);
      audioManager.playListenStop();
      const s = storeRef.current;
      if (!s.isProcessing && !s.isSpeaking) {
        setStatusText('AWAITING YOUR COMMAND, SIR');
      }
    };

    voiceEngine.onError = (msg) => {
      setListening(false);
      if (msg === 'no-speech') {
        setStatusText('NO SPEECH DETECTED — TRY AGAIN');
        setTimeout(() => setStatusText('AWAITING YOUR COMMAND, SIR'), 2500);
      } else {
        setStatusText('MICROPHONE ERROR');
        log('ERROR', 'Mic', msg);
        toast.error(msg, { duration: 5000 });
        setTimeout(() => setStatusText('AWAITING YOUR COMMAND, SIR'), 5000);
      }
    };

    // Only fires when speak() is used without onComplete (standalone)
    voiceEngine.onSpeakStart = () => {
      setSpeaking(true);
      setStatusText('JARVIS RESPONDING...');
    };
    voiceEngine.onSpeakEnd = () => {
      setSpeaking(false);
      setStatusText('AWAITING YOUR COMMAND, SIR');
    };

    return () => {
      voiceEngine.onStart = voiceEngine.onResult = voiceEngine.onInterimResult =
      voiceEngine.onEnd   = voiceEngine.onError  = voiceEngine.onSpeakStart    =
      voiceEngine.onSpeakEnd = null;
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleUserInput]);

  // ── Button ───────────────────────────────────────────────
  const handleToggle = useCallback(() => {
    audioManager.playClick();
    const s = storeRef.current;

    if (s.isSpeaking) {
      // Interrupt JARVIS
      voiceEngine.stopSpeaking();
      voiceEngine.onSentence = null;
      setSpeaking(false);
      setStatusText('AWAITING YOUR COMMAND, SIR');
      return;
    }

    if (s.isProcessing) return; // ignore while waiting for API

    if (s.isListening) {
      voiceEngine.stopListening();
    } else {
      voiceEngine.startListening();
    }
  }, [setSpeaking, setStatusText]);

  // ── Keyboard ─────────────────────────────────────────────
  useEffect(() => {
    const down = (e) => {
      if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'Space') e.preventDefault();
      if (e.code === 'Escape') {
        voiceEngine.stopListening();
        voiceEngine.stopSpeaking();
        voiceEngine.onSentence = null;
        setListening(false); setSpeaking(false); setProcessing(false);
        setStatusText('AWAITING YOUR COMMAND, SIR');
      }
      if (e.code === 'KeyD' && e.altKey) setDebugVisible(v => !v);
    };
    const up = (e) => {
      if (['INPUT','TEXTAREA'].includes(e.target.tagName)) return;
      if (e.code === 'Space') handleToggle();
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup',   up);
    return () => { window.removeEventListener('keydown', down); window.removeEventListener('keyup', up); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleToggle]);

  const handleTest = useCallback(() => {
    handleUserInput('Hello JARVIS, run a quick system check.');
  }, [handleUserInput]);

  return (
    <div className="main-root">
      <div className="main-bg"/>
      <div className="glow-center"/>
      <div className="main-scanline"/>
      <div className="main-corner tl"/>
      <div className="main-corner tr"/>
      <div className="main-corner bl"/>
      <div className="main-corner br"/>
      <TopBar onDebugToggle={() => setDebugVisible(v => !v)}/>
      <div className="main-body">
        <SidePanelLeft/>
        <CenterStage onToggle={handleToggle} onTest={handleTest}/>
        <SidePanelRight/>
      </div>
      <BottomBar/>
      {settingsPanelOpen && <SettingsPanel/>}
      {memoryPanelOpen   && <MemoryPanel/>}
      {debugVisible && (
        <DebugPanel
          log={debugLog}
          onClose={() => setDebugVisible(false)}
          onTest={handleTest}
          onClear={() => setDebugLog([])}
        />
      )}
    </div>
  );
}