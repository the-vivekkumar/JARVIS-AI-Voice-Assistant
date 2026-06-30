import React from 'react';
import { motion } from 'framer-motion';

// Full holographic Iron Man wireframe figure — SVG drawn from scratch
// Helmet, chest, arc reactor, arms, torso, legs — all in cyan neon wireframe style
export default function IronManFigure({ isListening, isSpeaking, isProcessing }) {
  const active = isListening || isSpeaking || isProcessing;

  const eyeColor = isListening  ? '#00ffaa'
                 : isSpeaking   ? '#00e5ff'
                 : isProcessing ? '#ffc107'
                 : '#00e5ff';

  const bodyColor = active ? 'rgba(0,229,255,0.85)' : 'rgba(0,229,255,0.55)';
  const glowFilter = active
    ? 'drop-shadow(0 0 6px rgba(0,229,255,0.9)) drop-shadow(0 0 14px rgba(0,229,255,0.5))'
    : 'drop-shadow(0 0 4px rgba(0,229,255,0.55))';

  return (
    <motion.div
      style={{ position: 'relative', zIndex: 10, marginBottom: '-10px' }}
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4, duration: 0.8 }}
    >
      {/* Holographic scan line that sweeps over the figure */}
      <motion.div style={{
        position: 'absolute', left: 0, right: 0, height: '2px', zIndex: 15,
        background: 'linear-gradient(to right, transparent, rgba(0,229,255,0.5), transparent)',
        pointerEvents: 'none',
      }}
        animate={{ top: ['0%', '100%', '0%'] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }}
      />

      <motion.svg
        width="160"
        height="220"
        viewBox="0 0 160 220"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: glowFilter, display: 'block' }}
        animate={active ? { filter: [
          'drop-shadow(0 0 5px rgba(0,229,255,0.7))',
          'drop-shadow(0 0 14px rgba(0,229,255,1))',
          'drop-shadow(0 0 5px rgba(0,229,255,0.7))',
        ]} : {}}
        transition={{ duration: 1.2, repeat: Infinity }}
      >
        <defs>
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%"   stopColor="#40f0ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0088bb" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="legGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%"   stopColor="#00e5ff" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#005577" stopOpacity="0.5" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="blur"/>
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ── HELMET ── */}
        {/* Outer helmet shell */}
        <path d="M55 38 Q55 14 80 12 Q105 14 105 38 L108 60 Q108 68 80 70 Q52 68 52 60 Z"
          fill="none" stroke={bodyColor} strokeWidth="1.8" />
        {/* Helmet faceplate top */}
        <path d="M60 38 Q60 20 80 18 Q100 20 100 38 L100 52 Q100 58 80 60 Q60 58 60 52 Z"
          fill="rgba(0,229,255,0.04)" stroke="rgba(0,229,255,0.4)" strokeWidth="1" />
        {/* Cheek lines */}
        <path d="M55 48 L60 50" stroke="rgba(0,229,255,0.5)" strokeWidth="1" />
        <path d="M105 48 L100 50" stroke="rgba(0,229,255,0.5)" strokeWidth="1" />
        {/* Forehead ridge */}
        <path d="M65 26 L80 24 L95 26" fill="none" stroke={bodyColor} strokeWidth="1.2" />
        {/* Center forehead line */}
        <line x1="80" y1="18" x2="80" y2="26" stroke="rgba(0,229,255,0.6)" strokeWidth="1" />

        {/* ── EYES ── */}
        {/* Left eye */}
        <motion.path
          d="M63 44 L72 41 L76 44 L72 47 Z"
          fill={`${eyeColor}33`}
          stroke={eyeColor}
          strokeWidth="1.5"
          animate={{ opacity: active ? [0.7, 1, 0.7] : [0.5, 0.8, 0.5] }}
          transition={{ duration: active ? 0.6 : 2, repeat: Infinity }}
          filter="url(#glow)"
        />
        {/* Right eye */}
        <motion.path
          d="M97 44 L88 41 L84 44 L88 47 Z"
          fill={`${eyeColor}33`}
          stroke={eyeColor}
          strokeWidth="1.5"
          animate={{ opacity: active ? [0.7, 1, 0.7] : [0.5, 0.8, 0.5] }}
          transition={{ duration: active ? 0.6 : 2, repeat: Infinity, delay: 0.1 }}
          filter="url(#glow)"
        />
        {/* Eye glow cores */}
        <motion.ellipse cx="69" cy="44" rx="3" ry="2" fill={eyeColor}
          animate={{ opacity: active ? [0.8,1,0.8] : [0.4,0.7,0.4] }}
          transition={{ duration: active ? 0.5 : 1.8, repeat: Infinity }} />
        <motion.ellipse cx="91" cy="44" rx="3" ry="2" fill={eyeColor}
          animate={{ opacity: active ? [0.8,1,0.8] : [0.4,0.7,0.4] }}
          transition={{ duration: active ? 0.5 : 1.8, repeat: Infinity, delay:0.1 }} />

        {/* Nose/mouth visor line */}
        <path d="M77 52 L80 55 L83 52" fill="none" stroke="rgba(0,229,255,0.45)" strokeWidth="1" />
        {/* Chin detail */}
        <path d="M66 60 Q80 64 94 60" fill="none" stroke="rgba(0,229,255,0.4)" strokeWidth="1" />

        {/* ── NECK ── */}
        <path d="M70 68 L70 74 L90 74 L90 68" fill="none" stroke={bodyColor} strokeWidth="1.5" />
        <line x1="75" y1="68" x2="75" y2="74" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        <line x1="80" y1="68" x2="80" y2="74" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        <line x1="85" y1="68" x2="85" y2="74" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />

        {/* ── CHEST / TORSO ── */}
        {/* Main chest outline */}
        <path d="M42 74 L42 124 Q42 130 50 132 L110 132 Q118 130 118 124 L118 74 L108 70 L52 70 Z"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.8" />
        {/* Chest plate center lines */}
        <path d="M70 74 L62 90 L62 110 L80 114 L98 110 L98 90 L90 74"
          fill="rgba(0,229,255,0.04)" stroke="rgba(0,229,255,0.45)" strokeWidth="1" />
        {/* Collar pieces */}
        <path d="M52 70 L52 80 L60 80 L62 74" fill="none" stroke="rgba(0,229,255,0.5)" strokeWidth="1.2" />
        <path d="M108 70 L108 80 L100 80 L98 74" fill="none" stroke="rgba(0,229,255,0.5)" strokeWidth="1.2" />
        {/* Side chest details */}
        <path d="M42 88 L55 88 L55 100 L42 100" fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="0.8" />
        <path d="M118 88 L105 88 L105 100 L118 100" fill="none" stroke="rgba(0,229,255,0.35)" strokeWidth="0.8" />
        {/* Sternum line */}
        <line x1="80" y1="75" x2="80" y2="112" stroke="rgba(0,229,255,0.25)" strokeWidth="0.8" strokeDasharray="3,3" />
        {/* Rib lines */}
        <path d="M68 88 L80 86 L92 88" fill="none" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        <path d="M65 98 L80 96 L95 98" fill="none" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />

        {/* ── ARC REACTOR (chest center) ── */}
        <motion.circle cx="80" cy="94" r="14"
          fill="rgba(0,229,255,0.06)"
          stroke={eyeColor} strokeWidth="1.5"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 1.6, repeat: Infinity }}
        />
        <motion.circle cx="80" cy="94" r="10"
          fill="rgba(0,229,255,0.08)"
          stroke={eyeColor} strokeWidth="1"
          animate={{ rotate: 360 }} style={{ transformOrigin: '80px 94px' }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        <motion.circle cx="80" cy="94" r="6"
          fill={`${eyeColor}44`}
          stroke={eyeColor} strokeWidth="1.5"
          animate={{ opacity: active ? [0.6,1,0.6] : [0.4,0.7,0.4] }}
          transition={{ duration: active ? 0.8 : 2, repeat: Infinity }}
        />
        <motion.circle cx="80" cy="94" r="3"
          fill={eyeColor}
          animate={{ opacity: active ? [0.8,1,0.8] : [0.5,0.9,0.5] }}
          transition={{ duration: active ? 0.5 : 1.5, repeat: Infinity }}
        />
        {/* Reactor segments */}
        {[0,60,120,180,240,300].map((angle, i) => (
          <motion.line key={i}
            x1={80 + Math.cos(angle * Math.PI/180) * 8}
            y1={94 + Math.sin(angle * Math.PI/180) * 8}
            x2={80 + Math.cos(angle * Math.PI/180) * 12}
            y2={94 + Math.sin(angle * Math.PI/180) * 12}
            stroke={eyeColor} strokeWidth="1.5"
            animate={{ opacity: active ? [0.5,1,0.5] : [0.3,0.6,0.3] }}
            transition={{ duration: 1, repeat: Infinity, delay: i*0.1 }}
          />
        ))}

        {/* ── SHOULDER PAULDRONS ── */}
        {/* Left shoulder */}
        <path d="M42 74 L28 78 L22 90 L24 104 L36 108 L42 104"
          fill="rgba(0,229,255,0.04)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M30 84 L36 82 L38 92 L32 96" fill="none" stroke="rgba(0,229,255,0.4)" strokeWidth="0.8" />
        {/* Right shoulder */}
        <path d="M118 74 L132 78 L138 90 L136 104 L124 108 L118 104"
          fill="rgba(0,229,255,0.04)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M130 84 L124 82 L122 92 L128 96" fill="none" stroke="rgba(0,229,255,0.4)" strokeWidth="0.8" />

        {/* ── ARMS ── */}
        {/* Left upper arm */}
        <path d="M24 104 L18 122 L20 136 L30 138 L36 122 L36 108"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Left elbow joint */}
        <circle cx="27" cy="130" r="5" fill="rgba(0,229,255,0.06)" stroke="rgba(0,229,255,0.5)" strokeWidth="1.2" />
        {/* Left forearm */}
        <path d="M22 134 L16 150 L18 162 L30 164 L34 152 L30 138"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Left gauntlet */}
        <path d="M16 162 L14 172 L18 176 L28 176 L32 172 L30 164"
          fill="rgba(0,229,255,0.05)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Left repulsor */}
        <motion.circle cx="23" cy="172" r="4"
          fill={`${eyeColor}55`} stroke={eyeColor} strokeWidth="1.2"
          animate={{ opacity: active ? [0.6,1,0.6] : [0.3,0.5,0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: 0.4 }}
        />

        {/* Right upper arm */}
        <path d="M136 104 L142 122 L140 136 L130 138 L124 122 L124 108"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Right elbow joint */}
        <circle cx="133" cy="130" r="5" fill="rgba(0,229,255,0.06)" stroke="rgba(0,229,255,0.5)" strokeWidth="1.2" />
        {/* Right forearm */}
        <path d="M138 134 L144 150 L142 162 L130 164 L126 152 L130 138"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Right gauntlet */}
        <path d="M144 162 L146 172 L142 176 L132 176 L128 172 L130 164"
          fill="rgba(0,229,255,0.05)" stroke={bodyColor} strokeWidth="1.5" />
        {/* Right repulsor */}
        <motion.circle cx="137" cy="172" r="4"
          fill={`${eyeColor}55`} stroke={eyeColor} strokeWidth="1.2"
          animate={{ opacity: active ? [0.6,1,0.6] : [0.3,0.5,0.3] }}
          transition={{ duration: 1.2, repeat: Infinity, delay: 0.6 }}
        />

        {/* ── WAIST / HIP ── */}
        <path d="M50 130 L50 144 L110 144 L110 130" fill="none" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M55 132 L55 142 L65 142 L65 132" fill="rgba(0,229,255,0.04)" stroke="rgba(0,229,255,0.4)" strokeWidth="0.8" />
        <path d="M95 132 L95 142 L105 142 L105 132" fill="rgba(0,229,255,0.04)" stroke="rgba(0,229,255,0.4)" strokeWidth="0.8" />
        <line x1="80" y1="130" x2="80" y2="144" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />

        {/* ── LEGS ── */}
        {/* Left thigh */}
        <path d="M50 144 L46 182 L56 186 L66 182 L66 144"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M52 152 L58 150 L60 162 L54 166" fill="none" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        {/* Left knee */}
        <path d="M46 182 L44 192 L50 196 L62 196 L68 192 L66 182"
          fill="rgba(0,229,255,0.05)" stroke={bodyColor} strokeWidth="1.5" />
        <line x1="56" y1="182" x2="56" y2="196" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        {/* Left shin */}
        <path d="M48 196 L44 214 L48 218 L64 218 L68 214 L64 196"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M50 204 L56 202 L58 212 L52 214" fill="none" stroke="rgba(0,229,255,0.25)" strokeWidth="0.7" />

        {/* Right thigh */}
        <path d="M110 144 L114 182 L104 186 L94 182 L94 144"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M108 152 L102 150 L100 162 L106 166" fill="none" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        {/* Right knee */}
        <path d="M114 182 L116 192 L110 196 L98 196 L92 192 L94 182"
          fill="rgba(0,229,255,0.05)" stroke={bodyColor} strokeWidth="1.5" />
        <line x1="104" y1="182" x2="104" y2="196" stroke="rgba(0,229,255,0.3)" strokeWidth="0.8" />
        {/* Right shin */}
        <path d="M112 196 L116 214 L112 218 L96 218 L92 214 L96 196"
          fill="rgba(0,229,255,0.03)" stroke={bodyColor} strokeWidth="1.5" />
        <path d="M110 204 L104 202 L102 212 L108 214" fill="none" stroke="rgba(0,229,255,0.25)" strokeWidth="0.7" />

        {/* ── FLOATING DATA ANNOTATIONS ── */}
        {/* Left annotation line */}
        <line x1="22" y1="94" x2="6" y2="80" stroke="rgba(0,229,255,0.25)" strokeWidth="0.8" strokeDasharray="2,2" />
        <text x="2" y="76" fill="rgba(0,229,255,0.4)" fontSize="6" fontFamily="'Share Tech Mono',monospace">MK.L</text>

        {/* Right annotation line */}
        <line x1="138" y1="94" x2="154" y2="80" stroke="rgba(0,229,255,0.25)" strokeWidth="0.8" strokeDasharray="2,2" />
        <text x="148" y="76" fill="rgba(0,229,255,0.4)" fontSize="6" fontFamily="'Share Tech Mono',monospace">PWR</text>
      </motion.svg>

      {/* Holographic base glow beneath feet */}
      <motion.div style={{
        width: '80px', height: '8px', margin: '0 auto',
        background: 'radial-gradient(ellipse, rgba(0,229,255,0.4) 0%, transparent 70%)',
        borderRadius: '50%',
        filter: 'blur(3px)',
      }}
        animate={{ opacity: [0.4, 0.9, 0.4], scaleX: [0.8, 1.1, 0.8] }}
        transition={{ duration: 2, repeat: Infinity }}
      />
    </motion.div>
  );
}
