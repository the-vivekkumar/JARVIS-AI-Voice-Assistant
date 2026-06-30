import React from 'react';
import { motion } from 'framer-motion';

export default function AIFace({ isListening, isSpeaking, isProcessing }) {
  const active   = isListening || isSpeaking || isProcessing;
  const eyeColor = isListening  ? 'var(--green)'
                 : isProcessing ? 'var(--amber)'
                 : 'var(--cyan)';

  return (
    <motion.div
      style={{ position:'relative', width:90, height:76, flexShrink:0 }}
      initial={{ opacity:0, y:-10 }}
      animate={{ opacity:1, y:0 }}
      transition={{ delay:.5, duration:.6 }}>

      <svg viewBox="0 0 90 76" width="90" height="76"
        style={{ filter:`drop-shadow(0 0 6px ${isListening?'#00ffaa':isProcessing?'#ffc107':'#00e5ff'})` }}>

        {/* Helmet outline */}
        <path d="M45 4 L72 18 L76 36 L74 54 L60 68 L45 72 L30 68 L16 54 L14 36 L18 18 Z"
          fill="none" stroke={eyeColor} strokeWidth="1.2" opacity=".5" />

        {/* Face plate inner */}
        <path d="M45 10 L65 21 L68 38 L66 52 L55 63 L45 66 L35 63 L24 52 L22 38 L25 21 Z"
          fill="none" stroke={eyeColor} strokeWidth=".8" opacity=".35" />

        {/* Cheek plates */}
        <line x1="22" y1="34" x2="30" y2="30" stroke={eyeColor} strokeWidth=".8" opacity=".4" />
        <line x1="68" y1="34" x2="60" y2="30" stroke={eyeColor} strokeWidth=".8" opacity=".4" />
        <line x1="20" y1="42" x2="28" y2="40" stroke={eyeColor} strokeWidth=".6" opacity=".3" />
        <line x1="70" y1="42" x2="62" y2="40" stroke={eyeColor} strokeWidth=".6" opacity=".3" />

        {/* Nose plate */}
        <path d="M41 44 L45 50 L49 44" fill="none" stroke={eyeColor} strokeWidth=".8" opacity=".5" />

        {/* Jaw line */}
        <path d="M32 60 L45 65 L58 60" fill="none" stroke={eyeColor} strokeWidth=".9" opacity=".4" />

        {/* Brow ridge */}
        <path d="M28 28 L36 24 L45 23 L54 24 L62 28"
          fill="none" stroke={eyeColor} strokeWidth="1" opacity=".5" />

        {/* LEFT EYE */}
        <motion.rect x="28" y="30" width="16" height="7" rx="1"
          fill={isListening?'rgba(0,255,170,.15)':isProcessing?'rgba(255,193,7,.15)':'rgba(0,229,255,.12)'}
          stroke={eyeColor} strokeWidth="1.2"
          animate={active ? { opacity:[.7,1,.7] } : { opacity:.7 }}
          transition={{ duration:active?.7:2, repeat:Infinity }} />

        {/* Left eye glow line */}
        <motion.line x1="30" y1="33.5" x2="42" y2="33.5"
          stroke={eyeColor} strokeWidth="2.5"
          animate={active ? { opacity:[.6,1,.6], x1:[30,29,30], x2:[42,43,42] } : { opacity:.6 }}
          transition={{ duration:active?.6:1.8, repeat:Infinity }} />

        {/* RIGHT EYE */}
        <motion.rect x="46" y="30" width="16" height="7" rx="1"
          fill={isListening?'rgba(0,255,170,.15)':isProcessing?'rgba(255,193,7,.15)':'rgba(0,229,255,.12)'}
          stroke={eyeColor} strokeWidth="1.2"
          animate={active ? { opacity:[.7,1,.7] } : { opacity:.7 }}
          transition={{ duration:active?.7:2, repeat:Infinity, delay:.15 }} />

        <motion.line x1="48" y1="33.5" x2="60" y2="33.5"
          stroke={eyeColor} strokeWidth="2.5"
          animate={active ? { opacity:[.6,1,.6], x1:[48,47,48], x2:[60,61,60] } : { opacity:.6 }}
          transition={{ duration:active?.6:1.8, repeat:Infinity, delay:.15 }} />

        {/* Arc reactor chest glow (small) */}
        <motion.circle cx="45" cy="80" r="5"
          fill="none" stroke={eyeColor} strokeWidth="1"
          animate={{ opacity:[.3,.7,.3] }} transition={{ duration:2, repeat:Infinity }} />

        {/* Data scan lines across face */}
        {active && (
          <motion.line x1="14" y1="36" x2="76" y2="36"
            stroke={eyeColor} strokeWidth=".5" opacity=".3"
            animate={{ y1:[30,58,30], y2:[30,58,30] }}
            transition={{ duration:1.2, repeat:Infinity, ease:'linear' }} />
        )}
      </svg>

      {/* Corner scan brackets */}
      <div style={{ position:'absolute', top:0, left:0, width:12, height:12,
        borderTop:`1px solid ${eyeColor}`, borderLeft:`1px solid ${eyeColor}`, opacity:.6 }} />
      <div style={{ position:'absolute', top:0, right:0, width:12, height:12,
        borderTop:`1px solid ${eyeColor}`, borderRight:`1px solid ${eyeColor}`, opacity:.6 }} />
      <div style={{ position:'absolute', bottom:0, left:0, width:12, height:12,
        borderBottom:`1px solid ${eyeColor}`, borderLeft:`1px solid ${eyeColor}`, opacity:.6 }} />
      <div style={{ position:'absolute', bottom:0, right:0, width:12, height:12,
        borderBottom:`1px solid ${eyeColor}`, borderRight:`1px solid ${eyeColor}`, opacity:.6 }} />
    </motion.div>
  );
}
