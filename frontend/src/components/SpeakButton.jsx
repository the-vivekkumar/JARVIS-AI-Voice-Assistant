import React from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../utils/store.js';

export default function SpeakButton({ onToggle, onTest }) {
  const { isListening, isSpeaking, isProcessing } = useAppStore();

  const idle       = !isListening && !isSpeaking && !isProcessing;
  const ringColor  = isListening  ? '#00ffb3'
                   : isProcessing ? '#ffc107'
                   : isSpeaking   ? '#00d4ff'
                   : '#00d4ff';
  const glowColor  = isListening  ? 'rgba(0,255,179,0.55)'
                   : isProcessing ? 'rgba(255,193,7,0.55)'
                   : isSpeaking   ? 'rgba(0,212,255,0.55)'
                   : 'rgba(0,212,255,0.25)';
  const labelTop   = isListening  ? 'STOP'
                   : isProcessing ? 'WAIT'
                   : isSpeaking   ? 'JARVIS'
                   : 'SPEAK';
  const labelBot   = isListening  ? 'LISTENING'
                   : isProcessing ? 'PROCESSING'
                   : isSpeaking   ? 'SPEAKING'
                   : 'TO JARVIS';
  const iconChar   = isListening  ? '■'
                   : isProcessing ? '◌'
                   : isSpeaking   ? '▶'
                   : '🎤';

  return (
    /*
      Outer wrapper — FIXED height always. Contains every element.
      Nothing here ever changes height, so there is zero layout shift.
    */
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 0,
      zIndex: 10,
      marginTop: '8px',
      flexShrink: 0,
      height: '164px',          /* fixed — never changes */
      minHeight: '164px',
      maxHeight: '164px',
      width: '200px',
      overflow: 'hidden',
    }}>

      {/* ── Circular cinematic button ── */}
      <div style={{ position: 'relative', width: '110px', height: '110px', flexShrink: 0 }}>

        {/* Outer spinning arc — always mounted, speed varies by state */}
        <motion.svg
          width="110" height="110"
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          animate={{ rotate: 360 }}
          transition={{ duration: idle ? 12 : isProcessing ? 1.2 : 4, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="55" cy="55" r="51"
            fill="none" stroke={ringColor} strokeWidth="1.5"
            strokeDasharray="60 260" strokeLinecap="round" opacity="0.6"/>
        </motion.svg>

        {/* Counter-rotating inner arc */}
        <motion.svg
          width="110" height="110"
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}
          animate={{ rotate: -360 }}
          transition={{ duration: idle ? 18 : isProcessing ? 1.8 : 6, repeat: Infinity, ease: 'linear' }}
        >
          <circle cx="55" cy="55" r="44"
            fill="none" stroke={ringColor} strokeWidth="1"
            strokeDasharray="30 246" strokeLinecap="round" opacity="0.35"/>
        </motion.svg>

        {/* Static border ring */}
        <svg width="110" height="110"
          style={{ position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
          <circle cx="55" cy="55" r="51"
            fill="none" stroke={ringColor} strokeWidth="0.5" opacity="0.2"/>
          {/* Tick marks */}
          {[0,45,90,135,180,225,270,315].map(a => {
            const r = Math.PI * a / 180;
            const x1 = 55 + 47*Math.cos(r), y1 = 55 + 47*Math.sin(r);
            const x2 = 55 + 51*Math.cos(r), y2 = 55 + 51*Math.sin(r);
            return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2}
              stroke={ringColor} strokeWidth="1" opacity="0.4"/>;
          })}
        </svg>

        {/* The actual clickable circle button */}
        <motion.button
          onClick={onToggle}
          disabled={isProcessing}
          animate={{
            boxShadow: isListening || isSpeaking
              ? [`0 0 18px ${glowColor}, 0 0 36px ${glowColor}`,
                 `0 0 28px ${glowColor}, 0 0 56px ${glowColor}`,
                 `0 0 18px ${glowColor}, 0 0 36px ${glowColor}`]
              : [`0 0 10px ${glowColor}`, `0 0 18px ${glowColor}`, `0 0 10px ${glowColor}`],
          }}
          transition={{ duration: isListening ? 0.5 : isSpeaking ? 0.7 : 2.5, repeat: Infinity }}
          whileTap={{ scale: 0.93 }}
          style={{
            position: 'absolute',
            top: '14px', left: '14px',
            width: '82px', height: '82px',
            borderRadius: '50%',
            border: `1.5px solid ${ringColor}`,
            background: isListening
              ? 'radial-gradient(circle, rgba(0,255,179,0.18) 0%, rgba(0,8,22,0.92) 70%)'
              : isProcessing
              ? 'radial-gradient(circle, rgba(255,193,7,0.14) 0%, rgba(0,8,22,0.92) 70%)'
              : isSpeaking
              ? 'radial-gradient(circle, rgba(0,212,255,0.16) 0%, rgba(0,8,22,0.92) 70%)'
              : 'radial-gradient(circle, rgba(0,212,255,0.07) 0%, rgba(0,8,22,0.92) 70%)',
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center',
            gap: '1px',
            cursor: 'none',
            transition: 'background 0.3s ease, border-color 0.3s ease',
          }}
        >
          {/* Icon */}
          <span style={{
            fontSize: isListening ? '18px' : '14px',
            lineHeight: 1,
            color: ringColor,
            display: 'block',
            transition: 'color 0.3s ease',
            filter: `drop-shadow(0 0 4px ${ringColor})`,
          }}>
            {iconChar}
          </span>
          {/* Top label word */}
          <span style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: '7px', fontWeight: 700,
            letterSpacing: '2px',
            color: ringColor,
            lineHeight: 1.2,
            transition: 'color 0.3s ease',
            marginTop: '2px',
          }}>
            {labelTop}
          </span>
          {/* Bottom label word */}
          <span style={{
            fontFamily: 'Orbitron, monospace',
            fontSize: '6px', fontWeight: 700,
            letterSpacing: '1.5px',
            color: `${ringColor}99`,
            lineHeight: 1,
            transition: 'color 0.3s ease',
          }}>
            {labelBot}
          </span>
        </motion.button>
      </div>

      {/* ── Fixed-height hint text row ── */}
      <div style={{
        height: '16px', minHeight: '16px', maxHeight: '16px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', flexShrink: 0, marginTop: '4px',
      }}>
        <span style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: '8px', letterSpacing: '2px',
          color: 'rgba(0,212,255,.22)',
          whiteSpace: 'nowrap',
        }}>
          SPACE TO TOGGLE · ESC TO STOP
        </span>
      </div>

      {/* ── Fixed-height test button row ── */}
      <div style={{
        height: '24px', minHeight: '24px', maxHeight: '24px',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        overflow: 'hidden', flexShrink: 0, marginTop: '4px',
      }}>
        <button
          onClick={onTest}
          style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '8px', letterSpacing: '2px',
            color: 'rgba(0,212,255,.22)',
            border: '1px solid rgba(0,212,255,.1)',
            background: 'transparent',
            padding: '3px 14px',
            transition: 'all .18s',
            lineHeight: 1,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.color = 'var(--cyan)';
            e.currentTarget.style.borderColor = 'rgba(0,212,255,.35)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.color = 'rgba(0,212,255,.22)';
            e.currentTarget.style.borderColor = 'rgba(0,212,255,.1)';
          }}
        >
          TEST PIPELINE
        </button>
      </div>
    </div>
  );
}
