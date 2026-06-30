import React from 'react';
import { motion } from 'framer-motion';

export default function ReactorCore({ isListening, isSpeaking, isProcessing }) {
  const color = isListening  ? '#00ffb3'
              : isSpeaking   ? '#00d4ff'
              : isProcessing ? '#ffc107'
              : '#00d4ff';

  const glow = isListening
    ? ['0 0 20px #00ffb3,0 0 40px rgba(0,255,179,.5)','0 0 40px #00ffb3,0 0 80px rgba(0,255,179,.75)','0 0 20px #00ffb3,0 0 40px rgba(0,255,179,.5)']
    : isSpeaking
    ? ['0 0 20px #00d4ff,0 0 40px rgba(0,212,255,.5)','0 0 45px #00d4ff,0 0 90px rgba(0,212,255,.78)','0 0 20px #00d4ff,0 0 40px rgba(0,212,255,.5)']
    : isProcessing
    ? ['0 0 20px #ffc107,0 0 40px rgba(255,193,7,.5)','0 0 40px #ffc107,0 0 75px rgba(255,193,7,.72)','0 0 20px #ffc107,0 0 40px rgba(255,193,7,.5)']
    : ['0 0 16px #00d4ff,0 0 32px rgba(0,212,255,.3)','0 0 26px #00d4ff,0 0 52px rgba(0,212,255,.48)','0 0 16px #00d4ff,0 0 32px rgba(0,212,255,.3)'];

  const spd = (isListening || isSpeaking) ? 0.42 : isProcessing ? 0.32 : 1;
  const rippleActive = isListening || isSpeaking;

  return (
    <div className="reactor-core-wrapper">
      <motion.div className="reactor-ring rr1"
        style={{ borderTopColor: color, borderRightColor: color }}
        animate={{ rotate: 360 }}
        transition={{ duration: 5 * spd, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="reactor-ring rr2"
        style={{ borderBottomColor: color, borderLeftColor: color }}
        animate={{ rotate: -360 }}
        transition={{ duration: 4 * spd, repeat: Infinity, ease: 'linear' }} />
      <motion.div className="reactor-ring rr3"
        style={{ borderColor: `${color}44` }}
        animate={{ rotate: 360 }}
        transition={{ duration: 3 * spd, repeat: Infinity, ease: 'linear' }} />

      {/*
        Outward ripple rings — always mounted (3 divs), just invisible when inactive.
        Conditional mounting caused layout jank / screen bouncing on state changes.
      */}
      {[0, 1, 2].map(n => (
        <motion.div key={`core-ripple-${n}`} style={{
          position: 'absolute', borderRadius: '50%',
          border: `1px solid ${color}`,
          top: '50%', left: '50%',
        }}
          animate={rippleActive
            ? { width:[0,120], height:[0,120], x:[0,-60], y:[0,-60], opacity:[.8,0] }
            : { width:0, height:0, x:0, y:0, opacity:0 }
          }
          transition={rippleActive
            ? { duration:1.3, repeat:Infinity, delay:n*.43, ease:'easeOut' }
            : { duration:0.15 }
          }
        />
      ))}

      <motion.div className="reactor-core-ball"
        style={{ background:`radial-gradient(circle,#fff 0%,${color} 40%,rgba(0,30,80,.55) 100%)` }}
        animate={{ boxShadow: glow }}
        transition={{ duration:(isListening||isSpeaking)?.5:2, repeat:Infinity }} />

      {/*
        Processing ring — always mounted, animated in/out via opacity + scale.
        Avoids layout bounce from conditional mount/unmount.
      */}
      <motion.div className="reactor-processing-ring"
        style={{ borderTopColor:'var(--amber)', borderRightColor:'var(--amber)' }}
        animate={isProcessing
          ? { rotate: 360, opacity: 1, scale: 1 }
          : { rotate: 0,   opacity: 0, scale: 0.6 }
        }
        transition={isProcessing
          ? { rotate:{ duration:.6, repeat:Infinity, ease:'linear' }, opacity:{ duration:.2 }, scale:{ duration:.2 } }
          : { duration:.2 }
        }
      />
    </div>
  );
}
