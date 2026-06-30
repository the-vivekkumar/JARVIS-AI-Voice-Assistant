import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { voiceEngine } from '../audio/voiceEngine.js';
import { audioManager } from '../audio/audioManager.js';
import { getStartupGreeting } from '../utils/time.js';
import '../styles/startup.css';

const MODULES = [
  { id:0, label:'SYSTEM CORE',       color:'#00d4ff', t:350  },
  { id:1, label:'NEURAL ENGINE',     color:'#00d4ff', t:750  },
  { id:2, label:'VOICE RECOGNITION', color:'#00ffb3', t:1100 },
  { id:3, label:'AI MODULES',        color:'#00d4ff', t:1450 },
  { id:4, label:'SECURITY SYSTEMS',  color:'#ff6a00', t:1800 },
  { id:5, label:'MEMORY DATABASE',   color:'#00d4ff', t:2100 },
  { id:6, label:'NETWORK SYSTEMS',   color:'#00d4ff', t:2400 },
  { id:7, label:'USER PROFILE',      color:'#00ffb3', t:2700 },
];

const EYE_POWER  = 1100;
const EYE_FULL   = 2000;
const FACE_ONLINE= 2700;
const WELCOME_T  = 3050;
const DONE_T     = 5600;

export default function StartupScreen({ onComplete }) {
  const [loaded,    setLoaded]   = useState([]);
  const [progress,  setProgress] = useState(0);
  const [eyePhase,  setEyePhase] = useState(0);
  const [welcome,   setWelcome]  = useState(false);
  const [online,    setOnline]   = useState(false);
  const refs = useRef([]);
  const add  = (fn,t) => { const id=setTimeout(fn,t); refs.current.push(id); };

  useEffect(() => {
    add(() => audioManager.playBoot(), 100);
    MODULES.forEach((m,i) => {
      add(() => {
        setLoaded(prev => [...prev, i]);
        setProgress(Math.round(((i+1)/MODULES.length)*93));
      }, m.t);
    });
    add(() => setEyePhase(1), EYE_POWER);
    add(() => setEyePhase(2), EYE_FULL);
    add(() => { setEyePhase(3); setOnline(true); }, FACE_ONLINE);
    add(() => { setProgress(100); setWelcome(true); }, WELCOME_T);
    add(() => voiceEngine.speak(getStartupGreeting()), WELCOME_T+300);
    add(() => { audioManager.playTransition(); onComplete(); }, DONE_T);
    return () => refs.current.forEach(clearTimeout);
  }, [onComplete]);

  return (
    <motion.div className="su-root"
      initial={{opacity:0}} animate={{opacity:1}}
      exit={{opacity:0,scale:1.03}} transition={{duration:.65}}>
      <div className="su-bg"/>
      <div className="su-scan" style={{animationDelay:'0s'}}/>
      <div className="su-scan" style={{animationDelay:'1.6s'}}/>
      {['tl','tr','bl','br'].map(c=><div key={c} className={`su-corner ${c}`}/>)}

      <motion.div className="su-brand"
        initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} transition={{delay:.3,duration:.5}}>
        <span className="su-brand-icon">⬡</span>
        <span className="su-brand-text">STARK INDUSTRIES</span>
        <span className="su-brand-icon">⬡</span>
      </motion.div>

      <div className="su-layout">
        {/* LEFT — boot panel */}
        <motion.div className="su-left"
          initial={{opacity:0,x:-24}} animate={{opacity:1,x:0}} transition={{delay:.5,duration:.65}}>
          <LeftBootPanel modules={MODULES} loaded={loaded} progress={progress}/>
        </motion.div>

        {/* RIGHT — Iron Man face */}
        <motion.div className="su-right"
          initial={{opacity:0,x:24}} animate={{opacity:1,x:0}} transition={{delay:.55,duration:.65}}>
          <IronManStartupFace eyePhase={eyePhase} online={online} welcome={welcome}/>
        </motion.div>
      </div>

      {/* Welcome overlay */}
      <AnimatePresence>
        {welcome && (
          <motion.div className="su-welcome"
            initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}
            exit={{opacity:0}} transition={{duration:.45}}>
            <div className="su-welcome-line1">WELCOME BACK, SIR</div>
            <div className="su-welcome-line2">ALL SYSTEMS ONLINE</div>
            <motion.div className="su-welcome-line3"
              animate={{opacity:[.5,1,.5]}} transition={{duration:1,repeat:Infinity}}>
              J.A.R.V.I.S READY
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/* ── Left boot panel ── */
function LeftBootPanel({ modules, loaded, progress }) {
  const lines = ['> INIT KERNEL 0xFF','> LOAD NEURAL_NET','> SYNC 8192MB','> AUTH BIOMETRIC OK',
                 '> GEMINI API LINK','> VOICE ENGINE ON','> STARK OS 7.0','> PERSONA: JARVIS'];
  return (
    <div className="lp-root">
      <div className="lp-title">SYSTEM INITIALIZATION</div>
      <div className="lp-subtitle">J.A.R.V.I.S BOOT SEQUENCE v7.0</div>
      {/* HUD circle */}
      <div className="lp-hud-wrap">
        <svg className="lp-hud-svg" viewBox="0 0 160 160">
          <circle cx="80" cy="80" r="72" fill="none" stroke="rgba(0,212,255,.1)" strokeWidth="1"/>
          <circle cx="80" cy="80" r="60" fill="none" stroke="rgba(0,212,255,.07)" strokeWidth="1" strokeDasharray="4 4"/>
          <circle cx="80" cy="80" r="48" fill="none" stroke="rgba(0,212,255,.1)" strokeWidth="1.2"/>
          <motion.circle cx="80" cy="80" r="72" fill="none" stroke="rgba(0,212,255,.65)" strokeWidth="1.8"
            strokeDasharray="80 372" strokeLinecap="round"
            style={{transformOrigin:'80px 80px'}}
            animate={{rotate:360}} transition={{duration:3.5,repeat:Infinity,ease:'linear'}}/>
          <motion.circle cx="80" cy="80" r="48" fill="none" stroke="rgba(0,255,179,.5)" strokeWidth="1"
            strokeDasharray="40 262"
            style={{transformOrigin:'80px 80px'}}
            animate={{rotate:-360}} transition={{duration:5.5,repeat:Infinity,ease:'linear'}}/>
          <motion.circle cx="80" cy="80" r="60" fill="none" stroke="rgba(0,212,255,.85)" strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray={`${progress*3.77} 377`}
            style={{transformOrigin:'80px 80px',rotate:'-90deg'}}
            transition={{duration:.35}}/>
          <text x="80" y="76" textAnchor="middle" fill="rgba(0,212,255,.9)" fontSize="20"
            fontFamily="Orbitron,monospace" fontWeight="700">{progress}%</text>
          <text x="80" y="90" textAnchor="middle" fill="rgba(0,212,255,.4)" fontSize="7"
            fontFamily="Share Tech Mono,monospace" letterSpacing="2">BOOT PROGRESS</text>
        </svg>
      </div>
      {/* Modules */}
      <div className="lp-modules">
        {modules.map((m,i)=>{
          const done = loaded.includes(i);
          return (
            <motion.div key={m.id} className="lp-module"
              initial={{opacity:0,x:-10}}
              animate={{opacity:done?1:loaded.length>=i?.4:.2,x:0}}
              transition={{delay:i*.05,duration:.2}}>
              <div className="lp-mod-left">
                <span className="lp-mod-dot" style={{background:done?m.color:'rgba(0,212,255,.18)',
                  boxShadow:done?`0 0 6px ${m.color}`:'none'}}/>
                <span className="lp-mod-name">{m.label}</span>
              </div>
              <div className="lp-mod-right">
                <div className="lp-bar-track">
                  <motion.div className="lp-bar-fill" style={{background:m.color}}
                    animate={{width:done?'100%':'0%'}} transition={{duration:.5}}/>
                </div>
                <span className="lp-mod-pct" style={{color:done?m.color:'rgba(0,212,255,.3)'}}>{done?'100%':'...'}</span>
                <span className="lp-mod-status" style={{color:done?'#00ffb3':'rgba(0,212,255,.25)'}}>{done?'ONLINE':'......'}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
      {/* Data stream */}
      <div className="lp-datastream">
        <motion.div className="ds-inner"
          animate={{y:[0,-lines.length*18/2]}}
          transition={{duration:7,repeat:Infinity,ease:'linear'}}>
          {[...lines,...lines].map((l,i)=>(
            <div key={i} style={{fontSize:'9px',color:'rgba(0,212,255,.4)',padding:'1px 10px',lineHeight:'18px'}}>{l}</div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════
   IRON MAN STARTUP FACE — sleek helmet wireframe
   Based on Iron Man Mk VII: smooth visor, angular jaw,
   glowing eye slits, arc reactor in chest visible below
════════════════════════════════════════════════════ */
function IronManStartupFace({ eyePhase, online, welcome }) {
  const eyeOn   = eyePhase >= 1;
  const eyeOpen = eyePhase >= 2;
  const full    = eyePhase >= 3;

  const eyeCol = welcome ? '#00ffb3' : '#00d4ff';
  const str    = full ? 'rgba(0,212,255,.82)' : eyeOn ? 'rgba(0,212,255,.52)' : 'rgba(0,212,255,.22)';
  const glow   = full
    ? `drop-shadow(0 0 8px rgba(0,212,255,.9)) drop-shadow(0 0 22px rgba(0,212,255,.45))`
    : eyeOn ? `drop-shadow(0 0 4px rgba(0,212,255,.5))`
    : `drop-shadow(0 0 2px rgba(0,212,255,.2))`;

  return (
    <div className="rh-root">
      {/* Rings behind face */}
      {[{w:380,dur:22,dir:1},{w:330,dur:15,dir:-1},{w:280,dur:9,dir:1}].map((r,i)=>(
        <motion.div key={i} style={{
          position:'absolute',borderRadius:'50%',
          width:r.w,height:r.w,
          border:`1px ${i===1?'dashed':'solid'} rgba(0,212,255,.1)`,
          top:'50%',left:'50%',
          transform:'translate(-50%,-50%)',pointerEvents:'none',
        }}
          animate={{rotate:r.dir*360}} transition={{duration:r.dur,repeat:Infinity,ease:'linear'}}/>
      ))}

      {/* Power ripples */}
      {eyePhase>=1 && [0,1,2].map(n=>(
        <motion.div key={n} style={{
          position:'absolute',borderRadius:'50%',
          border:`1.5px solid rgba(0,212,255,.55)`,
          top:'50%',left:'50%',pointerEvents:'none',
        }}
          animate={{width:[0,400],height:[0,400],x:[0,-200],y:[0,-200],opacity:[.75,0]}}
          transition={{duration:1.9,repeat:Infinity,delay:n*.63,ease:'easeOut'}}/>
      ))}

      {/* Face scan when online */}
      {full && (
        <motion.div style={{
          position:'absolute',left:'14%',right:'14%',height:'2px',zIndex:20,pointerEvents:'none',
          background:`linear-gradient(to right,transparent,${eyeCol}88,${eyeCol},${eyeCol}88,transparent)`,
          boxShadow:`0 0 8px ${eyeCol}`,
        }}
          animate={{top:['8%','92%','8%'],opacity:[0,1,1,0]}}
          transition={{duration:2.2,repeat:Infinity,ease:'easeInOut'}}/>
      )}

      {/* Base glow */}
      <motion.div style={{
        position:'absolute',bottom:'28px',left:'50%',transform:'translateX(-50%)',
        width:'180px',height:'14px',
        background:'radial-gradient(ellipse,rgba(0,212,255,.5) 0%,transparent 70%)',
        filter:'blur(5px)',pointerEvents:'none',
      }}
        animate={{opacity:full?[.4,.9,.4]:eyeOn?[.1,.3,.1]:.04}}
        transition={{duration:2,repeat:Infinity}}/>

      {/* THE IRON MAN HELMET SVG */}
      <motion.svg className="rh-svg" viewBox="0 0 320 400" xmlns="http://www.w3.org/2000/svg"
        style={{filter:glow}}
        animate={full?{filter:[
          `drop-shadow(0 0 5px rgba(0,212,255,.6))`,
          `drop-shadow(0 0 20px rgba(0,212,255,1))`,
          `drop-shadow(0 0 5px rgba(0,212,255,.6))`,
        ]}:{}} transition={{duration:2,repeat:Infinity}}>
        <defs>
          <radialGradient id="eyeGradL" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={eyeCol} stopOpacity="1"/>
            <stop offset="50%" stopColor={eyeCol} stopOpacity=".6"/>
            <stop offset="100%" stopColor={eyeCol} stopOpacity="0"/>
          </radialGradient>
          <radialGradient id="eyeGradR" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={eyeCol} stopOpacity="1"/>
            <stop offset="50%" stopColor={eyeCol} stopOpacity=".6"/>
            <stop offset="100%" stopColor={eyeCol} stopOpacity="0"/>
          </radialGradient>
          <filter id="eyeB"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
          <filter id="faceB"><feGaussianBlur stdDeviation="1.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        </defs>

        {/* ── CROWN / TOP ── */}
        <path d="M110 20 Q110 2 160 0 Q210 2 210 20 L218 58 Q218 72 160 74 Q102 72 102 58 Z"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="2.2" filter="url(#faceB)"/>
        {/* Crown ridge */}
        <path d="M130 8 L160 5 L190 8" fill="none" stroke={str} strokeWidth="2"/>
        <line x1="160" y1="0" x2="160" y2="20" stroke={`rgba(0,212,255,.5)`} strokeWidth="1.2" strokeDasharray="3,3"/>
        {/* Forehead side plates */}
        <path d="M106 26 L122 22 L128 38 L110 42" fill="rgba(0,212,255,.05)" stroke={str} strokeWidth="1.5"/>
        <path d="M214 26 L198 22 L192 38 L210 42" fill="rgba(0,212,255,.05)" stroke={str} strokeWidth="1.5"/>
        {/* Forehead center plate */}
        <path d="M128 14 L160 11 L192 14 L190 30 L160 28 L130 30 Z"
          fill="rgba(0,212,255,.06)" stroke={str} strokeWidth="1.5"/>

        {/* ── MAIN VISOR FACEPLATE ── sleek Iron Man shape */}
        <path d="M72 60 Q68 34 160 32 Q252 34 248 60 L254 162 Q256 185 160 188 Q64 185 66 162 Z"
          fill="rgba(0,10,25,.65)" stroke={str} strokeWidth="2.5" filter="url(#faceB)"/>

        {/* ── VISOR BROW — the iconic angular Iron Man brow ── */}
        {/* Left brow — sharp downward angle toward center */}
        <path d="M74 72 L82 62 L148 60 L155 72 L148 80 L82 78 Z"
          fill="rgba(0,5,18,.9)" stroke={str} strokeWidth="2"/>
        {/* Right brow */}
        <path d="M246 72 L238 62 L172 60 L165 72 L172 80 L238 78 Z"
          fill="rgba(0,5,18,.9)" stroke={str} strokeWidth="2"/>
        {/* Brow center connecting bridge */}
        <path d="M148 68 L160 65 L172 68" fill="none" stroke={str} strokeWidth="1.8"/>

        {/* ── LEFT EYE SLIT — long angular Iron Man eye ── */}
        {eyeOn && (
          <motion.ellipse cx="111" cy="69" rx="32" ry="10"
            fill="url(#eyeGradL)" filter="url(#eyeB)"
            animate={{rx:eyeOpen?[28,36,28]:[18,24,18], ry:eyeOpen?[8,13,8]:[5,8,5], opacity:eyeOpen?[.7,1,.7]:[.3,.6,.3]}}
            transition={{duration:welcome?.45:eyeOpen?.65:1.4,repeat:Infinity}}/>
        )}
        {eyeOn && (
          <motion.ellipse cx="111" cy="69" rx="15" ry="6"
            fill={eyeCol} filter="url(#eyeB)"
            animate={{rx:eyeOpen?[12,18,12]:[6,10,6], opacity:eyeOpen?[.75,1,.75]:[.25,.55,.25]}}
            transition={{duration:welcome?.4:eyeOpen?.55:1.2,repeat:Infinity}}/>
        )}
        <path d="M76 72 L84 63 L148 61 L154 71 L148 79 L84 77 Z"
          fill="none" stroke={eyeOn?eyeCol:str} strokeWidth={eyeOn?'2':'1.5'}
          filter={eyeOn?'url(#eyeB)':'none'}/>
        {/* Eye scan line */}
        {eyeOpen && (
          <motion.line x1="78" y1="70" x2="152" y2="70"
            stroke={eyeCol} strokeWidth="1.2" opacity=".55"
            animate={{y1:[64,76,64],y2:[64,76,64]}}
            transition={{duration:1.3,repeat:Infinity}}/>
        )}

        {/* ── RIGHT EYE SLIT ── */}
        {eyeOn && (
          <motion.ellipse cx="209" cy="69" rx="32" ry="10"
            fill="url(#eyeGradR)" filter="url(#eyeB)"
            animate={{rx:eyeOpen?[28,36,28]:[18,24,18], ry:eyeOpen?[8,13,8]:[5,8,5], opacity:eyeOpen?[.7,1,.7]:[.3,.6,.3]}}
            transition={{duration:welcome?.45:eyeOpen?.65:1.4,repeat:Infinity,delay:.08}}/>
        )}
        {eyeOn && (
          <motion.ellipse cx="209" cy="69" rx="15" ry="6"
            fill={eyeCol} filter="url(#eyeB)"
            animate={{rx:eyeOpen?[12,18,12]:[6,10,6], opacity:eyeOpen?[.75,1,.75]:[.25,.55,.25]}}
            transition={{duration:welcome?.4:eyeOpen?.55:1.2,repeat:Infinity,delay:.08}}/>
        )}
        <path d="M244 72 L236 63 L172 61 L166 71 L172 79 L236 77 Z"
          fill="none" stroke={eyeOn?eyeCol:str} strokeWidth={eyeOn?'2':'1.5'}
          filter={eyeOn?'url(#eyeB)':'none'}/>
        {eyeOpen && (
          <motion.line x1="168" y1="70" x2="242" y2="70"
            stroke={eyeCol} strokeWidth="1.2" opacity=".55"
            animate={{y1:[64,76,64],y2:[64,76,64]}}
            transition={{duration:1.3,repeat:Infinity,delay:.08}}/>
        )}

        {/* ── NOSE / CENTER RIDGE ── */}
        <line x1="160" y1="32" x2="160" y2="188" stroke="rgba(0,212,255,.15)" strokeWidth="1" strokeDasharray="5,5"/>
        <path d="M152 108 L158 118 L160 122 L162 118 L168 108"
          fill="none" stroke={str} strokeWidth="1.8"/>

        {/* ── CHEEK ARMOR PLATES ── */}
        <path d="M68 95 L74 82 L74 110 L66 118"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="1.8"/>
        <path d="M252 95 L246 82 L246 110 L254 118"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="1.8"/>
        {/* Cheek detail lines */}
        {[0,1].map(i=>(
          <g key={i}>
            <line x1="70" y1={88+i*14} x2="82" y2={86+i*14} stroke={str} strokeWidth=".9" opacity=".5"/>
            <line x1="250" y1={88+i*14} x2="238" y2={86+i*14} stroke={str} strokeWidth=".9" opacity=".5"/>
          </g>
        ))}

        {/* ── TEMPLE PANELS ── */}
        <path d="M66 62 L52 68 L46 92 L50 116 L64 120"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="2"/>
        <path d="M254 62 L268 68 L274 92 L270 116 L256 120"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="2"/>
        {[0,1,2].map(i=>(
          <g key={i}>
            <line x1="48" y1={76+i*14} x2="64" y2={74+i*14} stroke={str} strokeWidth=".9" opacity=".5"/>
            <line x1="272" y1={76+i*14} x2="256" y2={74+i*14} stroke={str} strokeWidth=".9" opacity=".5"/>
          </g>
        ))}

        {/* ── LOWER FACEPLATE ── */}
        <path d="M74 162 L80 144 L92 136 L160 134 L228 136 L240 144 L246 162"
          fill="rgba(0,212,255,.03)" stroke={str} strokeWidth="2"/>

        {/* ── MOUTH / CHIN GRILLE ── */}
        <path d="M106 170 Q106 162 160 160 Q214 162 214 170 L212 184 Q212 194 160 196 Q108 194 108 184 Z"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="1.8"/>
        {[0,1,2,3,4,5].map(i=>(
          <line key={i} x1={114+i*14} y1="165" x2={113+i*14} y2="191"
            stroke="rgba(0,212,255,.32)" strokeWidth="1.3"/>
        ))}
        <line x1="108" y1="173" x2="212" y2="173" stroke="rgba(0,212,255,.22)" strokeWidth=".8"/>
        <line x1="108" y1="181" x2="212" y2="181" stroke="rgba(0,212,255,.22)" strokeWidth=".8"/>

        {/* ── CHIN ── */}
        <path d="M120 206 L160 212 L200 206 L198 222 Q160 228 122 222 Z"
          fill="rgba(0,212,255,.05)" stroke={str} strokeWidth="1.8"/>

        {/* ── NECK ── */}
        <path d="M118 230 L118 250 L202 250 L202 230"
          fill="rgba(0,212,255,.03)" stroke={str} strokeWidth="2"/>
        {[0,1,2,3].map(i=>(
          <line key={i} x1={126+i*20} y1="230" x2={126+i*20} y2="250"
            stroke="rgba(0,212,255,.28)" strokeWidth=".9"/>
        ))}

        {/* ── SHOULDER TOPS ── */}
        <path d="M66 124 L46 132 L38 156 L50 172 L72 178 L78 162"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="2.2"/>
        <path d="M254 124 L274 132 L282 156 L270 172 L248 178 L242 162"
          fill="rgba(0,212,255,.04)" stroke={str} strokeWidth="2.2"/>
        {[0,1].map(i=>(
          <g key={i}>
            <line x1={44+i*6} y1={140+i*6} x2={62+i*4} y2={138+i*4} stroke={str} strokeWidth=".9" opacity=".5"/>
            <line x1={276-i*6} y1={140+i*6} x2={258-i*4} y2={138+i*4} stroke={str} strokeWidth=".9" opacity=".5"/>
          </g>
        ))}

        {/* ── ARC REACTOR IN CHEST (visible below neck) ── */}
        <motion.circle cx="160" cy="285" r="28"
          fill="rgba(0,212,255,.06)" stroke={eyeCol} strokeWidth="1.8"
          animate={{opacity:full?[.6,1,.6]:[.2,.4,.2]}}
          transition={{duration:1.8,repeat:Infinity}}/>
        <motion.circle cx="160" cy="285" r="20"
          fill="rgba(0,212,255,.08)" stroke={eyeCol} strokeWidth="1.2"
          style={{transformOrigin:'160px 285px'}}
          animate={{rotate:360}} transition={{duration:4,repeat:Infinity,ease:'linear'}}/>
        <motion.circle cx="160" cy="285" r="12"
          fill={`${eyeCol}55`} stroke={eyeCol} strokeWidth="1.5"
          animate={{opacity:full?[.5,1,.5]:[.1,.3,.1]}}
          transition={{duration:1.2,repeat:Infinity}}/>
        <motion.circle cx="160" cy="285" r="5"
          fill={eyeCol}
          animate={{opacity:full?[.7,1,.7]:[.15,.4,.15]}}
          transition={{duration:.8,repeat:Infinity}}/>
        {/* Reactor triangle */}
        <motion.path d="M160 276 L168 290 L152 290 Z"
          fill="none" stroke={eyeCol} strokeWidth="1.5"
          animate={{opacity:full?[.6,1,.6]:[.1,.3,.1]}}
          transition={{duration:1,repeat:Infinity}}/>
        {/* Reactor segments */}
        {[0,60,120,180,240,300].map((a,i)=>{
          const r=a*Math.PI/180;
          return <motion.line key={i}
            x1={160+Math.cos(r)*16} y1={285+Math.sin(r)*16}
            x2={160+Math.cos(r)*24} y2={285+Math.sin(r)*24}
            stroke={eyeCol} strokeWidth="1.5"
            animate={{opacity:full?[.4,1,.4]:[.1,.3,.1]}}
            transition={{duration:1.2,repeat:Infinity,delay:i*.1}}/>;
        })}

        {/* ── TECH ANNOTATIONS ── */}
        <line x1="46" y1="84" x2="16" y2="64" stroke="rgba(0,212,255,.18)" strokeWidth=".8" strokeDasharray="2,3"/>
        <rect x="2" y="52" width="36" height="18" rx="1"
          fill="rgba(0,212,255,.06)" stroke="rgba(0,212,255,.25)" strokeWidth=".8"/>
        <text x="5" y="63" fill="rgba(0,212,255,.65)" fontSize="7" fontFamily="Share Tech Mono,monospace">EYE-L</text>
        <text x="5" y="70" fill={eyeOn?'#00ffb3':'rgba(0,212,255,.3)'} fontSize="6" fontFamily="Share Tech Mono,monospace">
          {full?'ACTIVE':eyeOn?'BOOT':'OFFLINE'}
        </text>

        <line x1="274" y1="84" x2="304" y2="64" stroke="rgba(0,212,255,.18)" strokeWidth=".8" strokeDasharray="2,3"/>
        <rect x="282" y="52" width="36" height="18" rx="1"
          fill="rgba(0,212,255,.06)" stroke="rgba(0,212,255,.25)" strokeWidth=".8"/>
        <text x="285" y="63" fill="rgba(0,212,255,.65)" fontSize="7" fontFamily="Share Tech Mono,monospace">EYE-R</text>
        <text x="285" y="70" fill={eyeOn?'#00ffb3':'rgba(0,212,255,.3)'} fontSize="6" fontFamily="Share Tech Mono,monospace">
          {full?'ACTIVE':eyeOn?'BOOT':'OFFLINE'}
        </text>

        <text x="140" y="52" fill="rgba(0,212,255,.4)" fontSize="8" fontFamily="Share Tech Mono,monospace">MARK VII</text>
        <motion.circle cx="160" cy="40" r="5"
          fill="rgba(0,212,255,.1)" stroke={eyeOn?eyeCol:str} strokeWidth="1.4"
          animate={{opacity:eyeOn?[.4,1,.4]:[.1,.25,.1]}}
          transition={{duration:1.2,repeat:Infinity}}/>
      </motion.svg>

      {/* JARVIS ONLINE badge */}
      <AnimatePresence>
        {online && (
          <motion.div className="rh-online-badge"
            initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}}
            transition={{duration:.4}}>
            <motion.span className="rh-online-dot"
              animate={{opacity:[1,0,1]}} transition={{duration:.6,repeat:Infinity}}/>
            J.A.R.V.I.S &nbsp; ONLINE
          </motion.div>
        )}
      </AnimatePresence>

      {/* Voice bar */}
      <AnimatePresence>
        {online && (
          <motion.div className="rh-voice-bar"
            initial={{opacity:0}} animate={{opacity:1}} transition={{delay:.3}}>
            {Array.from({length:22}).map((_,i)=>(
              <motion.div key={i} className="rh-voice-tick"
                animate={{height:[3,3+Math.random()*18,3]}}
                transition={{duration:.35+Math.random()*.55,repeat:Infinity,delay:i*.04}}/>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
