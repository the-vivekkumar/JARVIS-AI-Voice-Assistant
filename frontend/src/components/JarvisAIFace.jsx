import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

/**
 * FRIENDLY holographic JARVIS face
 * Smooth, rounded, warm — NOT scary, NOT angular
 * Think: friendly AI assistant with gentle glowing eyes
 */
export default function JarvisAIFace({ isListening, isSpeaking, isProcessing }) {
  const active = isListening || isSpeaking || isProcessing;

  const eyeColor = isListening  ? '#00ffb3'
                 : isSpeaking   ? '#60f0ff'
                 : isProcessing ? '#ffc107'
                 : '#00d4ff';

  const strokeBase = active ? 'rgba(0,212,255,0.75)' : 'rgba(0,212,255,0.38)';
  const glowFilter = active
    ? `drop-shadow(0 0 6px ${eyeColor}cc) drop-shadow(0 0 14px ${eyeColor}66)`
    : 'drop-shadow(0 0 4px rgba(0,212,255,0.5))';

  const eyePulse = isListening ? 0.4 : isSpeaking ? 0.55 : 1.8;

  return (
    <motion.div
      style={{ position: 'relative', zIndex: 12, marginBottom: '-6px' }}
      animate={active ? { y: [0, -3, 0] } : { y: 0 }}
      transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
    >
      {/* Gentle scan line when active */}
      <AnimatePresence>
        {active && (
          <motion.div style={{
            position: 'absolute', left: '12%', right: '12%', height: '1.5px',
            zIndex: 20, pointerEvents: 'none',
            background: `linear-gradient(to right, transparent, ${eyeColor}66, ${eyeColor}bb, ${eyeColor}66, transparent)`,
          }}
            initial={{ top: '10%', opacity: 0 }}
            animate={{ top: ['10%', '88%', '10%'], opacity: [0, 0.7, 0.7, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          />
        )}
      </AnimatePresence>

      <motion.svg
        width="128" height="108"
        viewBox="0 0 256 216"
        xmlns="http://www.w3.org/2000/svg"
        style={{ filter: glowFilter, display: 'block' }}
        animate={active ? {
          filter: [
            `drop-shadow(0 0 4px ${eyeColor}99)`,
            `drop-shadow(0 0 14px ${eyeColor}) drop-shadow(0 0 28px ${eyeColor}66)`,
            `drop-shadow(0 0 4px ${eyeColor}99)`,
          ],
        } : {}}
        transition={{ duration: eyePulse * 1.2, repeat: Infinity }}
      >
        <defs>
          <radialGradient id="friendEyeL" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="30%"  stopColor={eyeColor} stopOpacity="1" />
            <stop offset="70%"  stopColor={eyeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={eyeColor} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="friendEyeR" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="30%"  stopColor={eyeColor} stopOpacity="1" />
            <stop offset="70%"  stopColor={eyeColor} stopOpacity="0.4" />
            <stop offset="100%" stopColor={eyeColor} stopOpacity="0" />
          </radialGradient>
          <radialGradient id="faceGrad" cx="50%" cy="40%" r="60%">
            <stop offset="0%"   stopColor="rgba(0,212,255,0.08)" />
            <stop offset="100%" stopColor="rgba(0,212,255,0.01)" />
          </radialGradient>
          <filter id="friendEyeGlow">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="softFaceGlow">
            <feGaussianBlur stdDeviation="1.2" result="b" />
            <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* ── OUTER HEAD — rounded, friendly oval ── */}
        <ellipse cx="128" cy="104" rx="108" ry="98"
          fill="url(#faceGrad)"
          stroke={strokeBase} strokeWidth="1.8"
          filter="url(#softFaceGlow)"
        />

        {/* ── INNER FACE PLATE — slightly smaller oval ── */}
        <ellipse cx="128" cy="106" rx="90" ry="82"
          fill="rgba(0,8,22,0.65)"
          stroke="rgba(0,212,255,0.22)" strokeWidth="1"
        />

        {/* ── FOREHEAD ACCENT — gentle arc ── */}
        <path d="M88 42 Q128 30 168 42"
          fill="none" stroke={strokeBase} strokeWidth="1.5" strokeLinecap="round" />
        {/* Forehead center gem */}
        <motion.ellipse cx="128" cy="38" rx="7" ry="4"
          fill={`${eyeColor}33`}
          stroke={eyeColor} strokeWidth="1.2"
          animate={{ opacity: active ? [0.5, 1, 0.5] : [0.2, 0.45, 0.2] }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />
        <motion.ellipse cx="128" cy="38" rx="3.5" ry="2"
          fill={eyeColor}
          filter="url(#friendEyeGlow)"
          animate={{ opacity: active ? [0.6, 1, 0.6] : [0.2, 0.5, 0.2] }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />

        {/* ── LEFT EYE — large, warm, oval ── */}
        {/* Eye socket — soft rounded rect */}
        <rect x="44" y="74" width="72" height="42" rx="20" ry="20"
          fill="rgba(0,5,18,0.88)"
          stroke={strokeBase} strokeWidth="1.8"
        />
        {/* Eyelid arc (top) — gives friendly expression */}
        <path d="M48 84 Q80 72 112 84"
          fill="none" stroke={strokeBase} strokeWidth="1.2" strokeLinecap="round" />

        {/* Eye glow fill */}
        <motion.ellipse cx="80" cy="95" rx="26" ry="15"
          fill="url(#friendEyeL)"
          filter="url(#friendEyeGlow)"
          animate={{
            rx:      active ? [23, 29, 23] : [16, 20, 16],
            ry:      active ? [12, 17, 12] : [8, 11, 8],
            opacity: active ? [0.65, 1, 0.65] : [0.2, 0.42, 0.2],
          }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />
        {/* Pupil / iris */}
        <motion.ellipse cx="80" cy="95" rx="10" ry="8"
          fill={eyeColor}
          filter="url(#friendEyeGlow)"
          animate={{
            rx: active ? [8, 13, 8] : [5, 8, 5],
            ry: active ? [6, 10, 6] : [3.5, 6, 3.5],
            opacity: active ? [0.75, 1, 0.75] : [0.25, 0.55, 0.25],
          }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />
        {/* Bright pupil center */}
        <motion.ellipse cx="80" cy="93" rx="4" ry="3"
          fill="#ffffff"
          filter="url(#friendEyeGlow)"
          animate={{ opacity: active ? [0.6, 1, 0.6] : [0.1, 0.35, 0.1] }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />
        {/* Eye sparkle highlight */}
        <motion.circle cx="88" cy="87" r="2.5"
          fill="#ffffff" opacity="0.7"
          animate={{ opacity: active ? [0.5, 0.9, 0.5] : [0.15, 0.4, 0.15] }}
          transition={{ duration: eyePulse * 0.7, repeat: Infinity }}
        />

        {/* ── RIGHT EYE — mirror of left ── */}
        <rect x="140" y="74" width="72" height="42" rx="20" ry="20"
          fill="rgba(0,5,18,0.88)"
          stroke={strokeBase} strokeWidth="1.8"
        />
        <path d="M144 84 Q176 72 208 84"
          fill="none" stroke={strokeBase} strokeWidth="1.2" strokeLinecap="round" />

        <motion.ellipse cx="176" cy="95" rx="26" ry="15"
          fill="url(#friendEyeR)"
          filter="url(#friendEyeGlow)"
          animate={{
            rx:      active ? [23, 29, 23] : [16, 20, 16],
            ry:      active ? [12, 17, 12] : [8, 11, 8],
            opacity: active ? [0.65, 1, 0.65] : [0.2, 0.42, 0.2],
          }}
          transition={{ duration: eyePulse, repeat: Infinity, delay: 0.07 }}
        />
        <motion.ellipse cx="176" cy="95" rx="10" ry="8"
          fill={eyeColor}
          filter="url(#friendEyeGlow)"
          animate={{
            rx: active ? [8, 13, 8] : [5, 8, 5],
            ry: active ? [6, 10, 6] : [3.5, 6, 3.5],
            opacity: active ? [0.75, 1, 0.75] : [0.25, 0.55, 0.25],
          }}
          transition={{ duration: eyePulse, repeat: Infinity, delay: 0.07 }}
        />
        <motion.ellipse cx="176" cy="93" rx="4" ry="3"
          fill="#ffffff"
          filter="url(#friendEyeGlow)"
          animate={{ opacity: active ? [0.6, 1, 0.6] : [0.1, 0.35, 0.1] }}
          transition={{ duration: eyePulse, repeat: Infinity, delay: 0.07 }}
        />
        <motion.circle cx="184" cy="87" r="2.5"
          fill="#ffffff" opacity="0.7"
          animate={{ opacity: active ? [0.5, 0.9, 0.5] : [0.15, 0.4, 0.15] }}
          transition={{ duration: eyePulse * 0.7, repeat: Infinity, delay: 0.07 }}
        />

        {/* ── NOSE — subtle rounded bridge ── */}
        <path d="M122 118 Q128 126 134 118"
          fill="none" stroke="rgba(0,212,255,0.28)" strokeWidth="1.4" strokeLinecap="round" />
        <ellipse cx="128" cy="128" rx="6" ry="3.5"
          fill="none" stroke="rgba(0,212,255,0.22)" strokeWidth="1" />

        {/* ── SMILE — gentle, friendly curve ── */}
        <motion.path
          d={isSpeaking
            ? "M88 156 Q128 172 168 156"   // wide smile when speaking
            : isListening
            ? "M96 158 Q128 170 160 158"   // medium smile when listening
            : "M100 156 Q128 165 156 156"} // gentle default smile
          fill="none"
          stroke={active ? eyeColor : 'rgba(0,212,255,0.35)'}
          strokeWidth="2.2"
          strokeLinecap="round"
          filter={active ? 'url(#friendEyeGlow)' : 'none'}
          animate={{ opacity: active ? [0.7, 1, 0.7] : [0.4, 0.65, 0.4] }}
          transition={{ duration: eyePulse * 1.1, repeat: Infinity }}
        />
        {/* Smile corner dots */}
        <motion.circle cx="100" cy="157" r="2.5"
          fill={active ? eyeColor : 'rgba(0,212,255,0.3)'}
          filter={active ? 'url(#friendEyeGlow)' : 'none'}
          animate={{ opacity: active ? [0.6, 1, 0.6] : [0.2, 0.5, 0.2] }}
          transition={{ duration: eyePulse, repeat: Infinity }}
        />
        <motion.circle cx="156" cy="157" r="2.5"
          fill={active ? eyeColor : 'rgba(0,212,255,0.3)'}
          filter={active ? 'url(#friendEyeGlow)' : 'none'}
          animate={{ opacity: active ? [0.6, 1, 0.6] : [0.2, 0.5, 0.2] }}
          transition={{ duration: eyePulse, repeat: Infinity, delay: 0.1 }}
        />

        {/* ── SPEAKING WAVE — below smile when speaking ── */}
        {isSpeaking && (
          <g>
            {[0,1,2,3,4,5,6,7].map(i => (
              <motion.rect key={i}
                x={92 + i * 10} y="172" width="4" height="6" rx="2"
                fill={eyeColor}
                animate={{ height: [3, 5 + Math.random() * 10, 3], y: [175, 169, 175] }}
                transition={{ duration: 0.2 + Math.random() * 0.25, repeat: Infinity, delay: i * 0.035 }}
              />
            ))}
          </g>
        )}

        {/* ── CHIN ── rounded */}
        <path d="M100 188 Q128 198 156 188"
          fill="none" stroke="rgba(0,212,255,0.22)" strokeWidth="1.2" strokeLinecap="round" />

        {/* ── CHEEK GLOWS — friendly blush effect ── */}
        <motion.ellipse cx="48" cy="122" rx="18" ry="10"
          fill={`${eyeColor}18`}
          animate={{ opacity: active ? [0.4, 0.8, 0.4] : [0.1, 0.25, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        <motion.ellipse cx="208" cy="122" rx="18" ry="10"
          fill={`${eyeColor}18`}
          animate={{ opacity: active ? [0.4, 0.8, 0.4] : [0.1, 0.25, 0.1] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
        />

        {/* ── TECH CIRCUITS — subtle, friendly ── */}
        {/* Left temple */}
        <path d="M24 90 L44 88" stroke="rgba(0,212,255,0.2)" strokeWidth="0.9" strokeDasharray="2,3" />
        <path d="M16 100 L44 98" stroke="rgba(0,212,255,0.15)" strokeWidth="0.9" strokeDasharray="2,3" />
        <circle cx="16" cy="100" r="2" fill="none" stroke="rgba(0,212,255,0.25)" strokeWidth="0.8" />
        {/* Right temple */}
        <path d="M212 90 L232 88" stroke="rgba(0,212,255,0.2)" strokeWidth="0.9" strokeDasharray="2,3" />
        <path d="M212 100 L240 100" stroke="rgba(0,212,255,0.15)" strokeWidth="0.9" strokeDasharray="2,3" />
        <circle cx="240" cy="100" r="2" fill="none" stroke="rgba(0,212,255,0.25)" strokeWidth="0.8" />

        {/* Label annotations */}
        <text x="0" y="86" fill="rgba(0,212,255,0.35)" fontSize="6" fontFamily="Share Tech Mono,monospace">J.A.R.V.I.S</text>
        <text x="0" y="93" fill={active ? '#00ffb3' : 'rgba(0,212,255,0.22)'} fontSize="5.5" fontFamily="Share Tech Mono,monospace">
          {isListening ? 'LISTEN' : isSpeaking ? 'SPEAK' : isProcessing ? 'THINK' : 'READY'}
        </text>
      </motion.svg>

      {/* Soft base glow */}
      <motion.div style={{
        width: '70px', height: '7px', margin: '-3px auto 0',
        background: `radial-gradient(ellipse, ${eyeColor}55 0%, transparent 70%)`,
        borderRadius: '50%', filter: 'blur(4px)',
      }}
        animate={{ opacity: active ? [0.35, 0.85, 0.35] : [0.08, 0.2, 0.08] }}
        transition={{ duration: eyePulse * 1.2, repeat: Infinity }}
      />
    </motion.div>
  );
}
