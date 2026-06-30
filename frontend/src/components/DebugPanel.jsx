import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../utils/store.js';
import { voiceEngine } from '../audio/voiceEngine.js';

export default function DebugPanel({ log, onClose, onTest, onClear }) {
  const { sessionId, backendOnline, isListening, isSpeaking, isProcessing } = useAppStore();
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [log]);

  const lvlColor = { OK:'#00ffaa', INFO:'#00e5ff', WARN:'#ffc107', ERROR:'#ff1744', MIC:'#bf40ff', SPEECH:'#40f0ff' };
  const voices   = voiceEngine.getAvailableVoices();
  const selVoice = voiceEngine._selectVoice?.();

  const B = (color, label, onClick) => (
    <button onClick={onClick} style={{
      fontFamily:"'Share Tech Mono',monospace", fontSize:'9px', letterSpacing:'1px',
      color, border:`1px solid ${color}44`, background:`${color}11`,
      padding:'4px 10px', cursor:'pointer',
    }}>{label}</button>
  );

  return (
    <motion.div
      initial={{ opacity:0, y:18 }} animate={{ opacity:1, y:0 }}
      exit={{ opacity:0 }}
      style={{
        position:'fixed', bottom:'130px', left:'50%', transform:'translateX(-50%)',
        width:'800px', maxWidth:'95vw',
        background:'rgba(1,8,18,.97)',
        border:'1px solid rgba(0,229,255,.35)',
        zIndex:200, fontFamily:"'Share Tech Mono',monospace",
        fontSize:'11px', backdropFilter:'blur(14px)',
        boxShadow:'0 0 50px rgba(0,229,255,.15)',
      }}>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between',
        padding:'9px 16px', borderBottom:'1px solid rgba(0,229,255,.18)',
        background:'rgba(0,229,255,.04)' }}>
        <span style={{ color:'var(--cyan)', letterSpacing:'4px', fontWeight:'bold' }}>⚡ DEBUG CONSOLE</span>
        <div style={{ display:'flex', gap:'8px' }}>
          {B('#00ffaa', '▶ TEST PIPELINE', onTest)}
          {B('#ffc107', '⟳ CLEAR',         onClear)}
          {B('#ff1744', '✕ CLOSE [Alt+D]',  onClose)}
        </div>
      </div>

      {/* Status grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'1px', background:'rgba(0,229,255,.08)', borderBottom:'1px solid rgba(0,229,255,.18)' }}>
        {[
          ['BACKEND',    backendOnline?'ONLINE':'OFFLINE',  backendOnline],
          ['SESSION',    sessionId?sessionId.slice(0,10)+'…':'NONE', !!sessionId],
          ['MIC STATE',  isListening?'LISTENING':'IDLE',    true],
          ['AI STATE',   isProcessing?'THINKING':isSpeaking?'SPEAKING':'IDLE', true],
        ].map(([lbl, val, ok]) => (
          <div key={lbl} style={{ background:'rgba(1,8,18,.9)', padding:'7px 12px' }}>
            <div style={{ color:'rgba(0,229,255,.35)', fontSize:'9px', letterSpacing:'2px' }}>{lbl}</div>
            <div style={{ color:ok&&val!=='OFFLINE'?'#00ffaa':'#ff1744', marginTop:'2px' }}>{val}</div>
          </div>
        ))}
      </div>

      {/* Voice info */}
      <div style={{ padding:'5px 16px', borderBottom:'1px solid rgba(0,229,255,.08)', color:'rgba(0,229,255,.35)', fontSize:'10px', display:'flex', gap:'20px', flexWrap:'wrap' }}>
        <span>VOICES: {voices.length}</span>
        <span>ACTIVE: {selVoice?.name || 'none'}</span>
        <span>SPEECH API: {'speechSynthesis' in window ? '✔' : '✖'}</span>
        <span>RECOGNITION: {('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) ? '✔' : '✖'}</span>
        <span>LANG: {selVoice?.lang || 'n/a'}</span>
      </div>

      {/* Log */}
      <div ref={scrollRef} style={{ height:'200px', overflowY:'auto', padding:'6px 0' }}>
        {log.length === 0 && (
          <div style={{ color:'rgba(0,229,255,.2)', padding:'14px 16px' }}>
            No events yet. Click ▶ TEST PIPELINE to verify the full voice pipeline.
          </div>
        )}
        {log.map(entry => (
          <div key={entry.id} style={{ display:'flex', gap:'10px', padding:'2px 16px', borderBottom:'1px solid rgba(0,229,255,.03)' }}>
            <span style={{ color:'rgba(0,229,255,.22)', flexShrink:0, fontSize:'10px' }}>{entry.time}</span>
            <span style={{ color:lvlColor[entry.level]||'#00e5ff', flexShrink:0, minWidth:'56px', fontSize:'10px' }}>[{entry.level}]</span>
            <span style={{ color:'rgba(200,240,255,.65)', flex:1 }}>
              {entry.msg}
              {entry.detail && <span style={{ color:'rgba(0,229,255,.38)', marginLeft:'8px' }}>{entry.detail}</span>}
            </span>
          </div>
        ))}
      </div>

      <div style={{ padding:'5px 16px', borderTop:'1px solid rgba(0,229,255,.08)', color:'rgba(0,229,255,.2)', fontSize:'9px' }}>
        Alt+D toggles · Space to speak · Esc to stop · F12 browser console for full logs
      </div>
    </motion.div>
  );
}
