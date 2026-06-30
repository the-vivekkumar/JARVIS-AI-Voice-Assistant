import React, { useEffect, useState, useRef } from 'react';
import { AnimatePresence } from 'framer-motion';
import StartupScreen from './components/StartupScreen.jsx';
import MainInterface from './components/MainInterface.jsx';
import RoboticCursor from './components/RoboticCursor.jsx';
import { useAppStore } from './utils/store.js';
import { api }         from './utils/api.js';
import './styles/app.css';

export default function App() {
  const { phase, setPhase, initSession, setBackendOnline } = useAppStore();
  const [backendChecked, setBackendChecked] = useState(false);
  const initDone = useRef(false);

  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;

    const tryConnect = async (attempt = 1) => {
      try {
        await api.health();
        setBackendOnline(true);
        const session = await api.createSession();
        initSession(session.sessionId);
        setBackendChecked(true);
      } catch (err) {
        if (attempt < 30) {
          setTimeout(() => tryConnect(attempt + 1), 500);
        } else {
          setBackendOnline(false);
          setBackendChecked(true);
        }
      }
    };

    tryConnect();
  }, []);

  return (
    <div className="app-root">
      <RoboticCursor />

      {!backendChecked && (
        <div style={{
          position:'fixed', inset:0, background:'#00050e',
          display:'flex', alignItems:'center', justifyContent:'center',
          flexDirection:'column', gap:'18px',
          fontFamily:"'Share Tech Mono',monospace",
        }}>
          <div style={{fontFamily:"'Orbitron',monospace",fontSize:'28px',fontWeight:900,
            color:'#00d4ff',textShadow:'0 0 20px rgba(0,212,255,0.6)',letterSpacing:'8px'}}>
            J.A.R.V.I.S
          </div>
          <div style={{color:'rgba(255,106,0,0.6)',fontSize:'9px',letterSpacing:'6px'}}>
            ⬡ STARK INDUSTRIES ⬡
          </div>
          <div style={{color:'rgba(0,212,255,0.45)',fontSize:'11px',letterSpacing:'4px',
            animation:'blink 1s infinite'}}>
            CONNECTING TO BACKEND...
          </div>
          <div style={{fontSize:'10px',color:'rgba(0,212,255,0.22)',letterSpacing:'2px'}}>
            Make sure the backend is running on port 5000
          </div>
        </div>
      )}

      {backendChecked && (
        <AnimatePresence mode="wait">
          {phase === 'startup' && (
            <StartupScreen key="startup" onComplete={() => setPhase('main')} />
          )}
          {phase === 'main' && (
            <MainInterface key="main" />
          )}
        </AnimatePresence>
      )}
    </div>
  );
}
