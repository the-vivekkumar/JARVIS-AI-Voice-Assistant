import React from 'react';
import { motion } from 'framer-motion';

export default function OrbitalRings({ isListening, isSpeaking, isProcessing }) {
  const active = isListening || isSpeaking || isProcessing;
  const ac = isListening  ? 'rgba(0,255,179,OPACITY)'
           : isSpeaking   ? 'rgba(0,212,255,OPACITY)'
           : isProcessing ? 'rgba(255,193,7,OPACITY)'
           : 'rgba(0,212,255,OPACITY)';
  const mk = (o) => ac.replace('OPACITY', String(o));

  const rings = [
    { size:480, dir: 1, dur:22, op:.07, thick:1,   dash:false, hi:false },
    { size:420, dir:-1, dur:16, op:.11, thick:1,   dash:true,  hi:false },
    { size:360, dir: 1, dur:11, op:.24, thick:1.5, dash:false, hi:true  },
    { size:300, dir:-1, dur: 8, op:.17, thick:1,   dash:false, hi:false },
    { size:240, dir: 1, dur: 6, op:.32, thick:1.5, dash:false, hi:true  },
    { size:180, dir:-1, dur: 4, op:.18, thick:1,   dash:true,  hi:false },
  ];

  const rippleColor = isListening ? 'rgba(0,255,179,0.6)' : 'rgba(0,212,255,0.6)';

  return (
    <div className="orbital-rings-wrapper">
      {rings.map((r, i) => {
        const opacity = active && r.hi ? Math.min(r.op * 2.5, 1) : r.op;
        const border  = `${r.thick}px ${r.dash?'dashed':'solid'} ${mk(opacity)}`;
        return (
          <motion.div key={i} className={`orbit-ring${r.dash?' dashed':''}`}
            style={{ width:r.size, height:r.size, border }}
            animate={{ rotate:r.dir===1?360:-360, scale:active?1.04:1 }}
            transition={{
              rotate:{ duration:active?r.dur*.55:r.dur, repeat:Infinity, ease:'linear' },
              scale:{ duration:.4 },
            }}>
            <div className="orbit-node" style={{
              opacity: active?1:.35,
              background: isListening?'var(--green)':isProcessing?'var(--amber)':'var(--cyan)',
            }}/>
          </motion.div>
        );
      })}

      {/*
        Energy ripples — always mounted (3 divs), just invisible when inactive.
        This prevents conditional mount/unmount from causing layout bounce.
      */}
      {[0, 1, 2].map(n => (
        <motion.div key={`ripple-${n}`} style={{
          position: 'absolute', borderRadius: '50%',
          border: `1px solid ${rippleColor}`,
          top: '50%', left: '50%', pointerEvents: 'none',
        }}
          animate={active
            ? { width:[0,500], height:[0,500], x:[0,-250], y:[0,-250], opacity:[.65,0] }
            : { width:0, height:0, x:0, y:0, opacity:0 }
          }
          transition={active
            ? { duration:1.9, repeat:Infinity, delay:n*.63, ease:'easeOut' }
            : { duration:0.2 }
          }
        />
      ))}
    </div>
  );
}
