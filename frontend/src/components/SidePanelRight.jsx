import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAppStore } from '../utils/store.js';

export default function SidePanelRight() {
  return (
    <>
      <RightInnerPanel />
      <RightOuterPanel />
    </>
  );
}

function RightInnerPanel() {
  const { isListening, isSpeaking, isProcessing, backendOnline } = useAppStore();
  const state = isListening?{label:'LISTENING',cls:'on'}:isProcessing?{label:'THINKING',cls:'think'}:isSpeaking?{label:'SPEAKING',cls:'speak'}:{label:'STANDBY',cls:'on'};
  const ac    = isListening?'var(--green)':isProcessing?'var(--amber)':isSpeaking?'var(--cyan)':'rgba(0,212,255,.25)';
  const active= isListening||isSpeaking||isProcessing;

  return (
    <div className="hud-panel right-inner">
      <div className="panel-section">
        <div className="panel-lbl">AI CORE STATUS</div>
        {[
          ['BACKEND', backendOnline?'ONLINE':'OFFLINE', backendOnline?'on':'off'],
          ['GEMINI',  'CONNECTED', 'on'],
          ['STATE',   state.label,  state.cls],
          ['MEMORY',  'ACTIVE',    'on'],
          ['VOICE',   isListening?'ACTIVE':'READY', isListening?'on':'speak'],
        ].map(([k,v,c])=>(
          <div key={k} className="s-row">
            <span className="s-key">{k}</span>
            <span className={`s-val ${c}`}>{v}</span>
          </div>
        ))}
      </div>

      <div className="panel-section">
        <div className="panel-lbl">ACTIVE STATE</div>
        <motion.div style={{
          textAlign:'center', padding:'7px 0',
          fontFamily:'var(--font-hud)', fontSize:'11px', fontWeight:'700',
          letterSpacing:'3px', color:ac,
          textShadow:active?`0 0 10px ${ac}`:'none', transition:'all .3s',
        }}
          animate={active?{opacity:[.65,1,.65]}:{opacity:1}}
          transition={{duration:isListening?.45:.85,repeat:Infinity}}>
          {state.label}
        </motion.div>
        <div style={{display:'flex',gap:'2.5px',justifyContent:'center',height:'18px',alignItems:'flex-end'}}>
          {Array.from({length:16}).map((_,i)=>(
            <motion.div key={i} style={{width:'5px',borderRadius:'1px',background:ac,minHeight:'2px'}}
              animate={active?{height:[2,3+Math.random()*14,2]}:{height:2}}
              transition={{duration:.28+Math.random()*.38,repeat:Infinity,delay:i*.035}}/>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-lbl">VOICE OUTPUT</div>
        <div style={{display:'flex',alignItems:'center',gap:'2px',height:'26px'}}>
          {Array.from({length:24}).map((_,i)=>(
            <motion.div key={i} style={{
              width:'4px', borderRadius:'2px',
              background:isSpeaking?'var(--cyan)':'rgba(0,212,255,.18)',
              minHeight:'2px',
            }}
              animate={isSpeaking?{height:[2,4+Math.sin(i*.4)*10+Math.random()*8,2]}:{height:2}}
              transition={{duration:.2+Math.random()*.3,repeat:Infinity,delay:i*.03}}/>
          ))}
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-lbl">MODULES</div>
        {[
          ['SPEECH REC',true],['SYNTHESIS',true],
          ['CONTEXT',true],['LONG MEM',true],
          ['GEMINI LLM',backendOnline],
        ].map(([n,ok])=>(
          <div key={n} className="s-row">
            <span className="s-key">{n}</span>
            <span className={`s-val ${ok?'on':'off'}`}>{ok?'▶ OK':'✖ OFF'}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function RightOuterPanel() {
  const [tick, setTick] = useState(0);
  useEffect(()=>{ const id=setInterval(()=>setTick(t=>t+1),2500); return()=>clearInterval(id); },[]);
  const tempC    = (22+Math.sin(tick*.3)*3).toFixed(0);
  const humidity = (45+Math.cos(tick*.2)*8).toFixed(0);
  const windSpeed= (12+Math.sin(tick*.4)*4).toFixed(0);

  return (
    <div className="hud-panel right-outer">
      <div className="panel-section">
        <div className="panel-lbl">AUTHORIZATION</div>
        <div className="s-row"><span className="s-key">USER</span><span className="s-val on">VERIFIED</span></div>
        <div className="s-row"><span className="s-key">LEVEL</span><span className="s-val" style={{color:'rgba(255,106,0,.65)'}}>ALPHA-7</span></div>
        <div className="s-row"><span className="s-key">ENCRYPT</span><span className="s-val on">AES-256</span></div>
        <div className="s-row"><span className="s-key">FIREWALL</span><span className="s-val on">ACTIVE</span></div>
      </div>

      <div className="panel-section">
        <div className="panel-lbl">ENVIRONMENT SCAN</div>
        <div style={{display:'flex',justifyContent:'center',padding:'3px 0'}}>
          <RadarWidget tick={tick}/>
        </div>
      </div>

      <div className="panel-section">
        <div className="panel-lbl">ENVIRONMENT</div>
        <div className="s-row"><span className="s-key">TEMP</span><span className="s-val speak">{tempC}°C</span></div>
        <div className="s-row"><span className="s-key">HUMIDITY</span><span className="s-val speak">{humidity}%</span></div>
        <div className="s-row"><span className="s-key">WIND</span><span className="s-val speak">{windSpeed} km/h</span></div>
        <div className="s-row"><span className="s-key">CONDITIONS</span><span className="s-val on">NOMINAL</span></div>
      </div>

      <div className="panel-section">
        <div className="panel-lbl">NET THROUGHPUT</div>
        <div style={{display:'flex',justifyContent:'center'}}>
          <SmallCircGauge value={tick%80+10} label="NET" color="#bf40ff"/>
        </div>
      </div>

      <div style={{marginTop:'auto',textAlign:'center',paddingTop:'6px'}}>
        <div style={{fontSize:'7px',letterSpacing:'3px',color:'rgba(255,106,0,.25)'}}>⬡ STARK TECH ⬡</div>
      </div>
    </div>
  );
}

function RadarWidget({ tick }) {
  const size = 90; const cx = size/2;
  const sweepAngle = (tick*18)%360;
  const sweepRad   = (sweepAngle-90)*Math.PI/180;
  const r          = cx-6;
  const blips = [{a:45,d:.55},{a:160,d:.75},{a:290,d:.40},{a:210,d:.88}];
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {[.33,.66,1].map((f,i)=>(
        <circle key={i} cx={cx} cy={cx} r={r*f} fill="none" stroke="rgba(0,212,255,.15)" strokeWidth=".8"/>
      ))}
      <line x1={cx} y1={cx-r} x2={cx} y2={cx+r} stroke="rgba(0,212,255,.1)" strokeWidth=".8"/>
      <line x1={cx-r} y1={cx} x2={cx+r} y2={cx} stroke="rgba(0,212,255,.1)" strokeWidth=".8"/>
      <motion.path
        d={`M ${cx} ${cx} L ${cx+r*Math.cos(sweepRad)} ${cx+r*Math.sin(sweepRad)} A ${r} ${r} 0 0 1 ${cx+r*Math.cos(sweepRad-.7)} ${cx+r*Math.sin(sweepRad-.7)} Z`}
        fill="rgba(0,212,255,.12)"
        animate={{opacity:[.4,.9,.4]}} transition={{duration:.4,repeat:Infinity}}/>
      <line x1={cx} y1={cx} x2={cx+r*Math.cos(sweepRad)} y2={cx+r*Math.sin(sweepRad)}
        stroke="rgba(0,212,255,.7)" strokeWidth="1"/>
      {blips.map((b,i)=>{
        const rad=(b.a-90)*Math.PI/180;
        const x=cx+r*b.d*Math.cos(rad), y=cx+r*b.d*Math.sin(rad);
        return (
          <motion.circle key={i} cx={x} cy={y} r="2" fill="var(--green)"
            animate={{opacity:[.3,1,.3],r:[1.5,2.5,1.5]}}
            transition={{duration:.8+i*.3,repeat:Infinity,delay:i*.2}}/>
        );
      })}
      <circle cx={cx} cy={cx} r="2.5" fill="var(--cyan)" opacity=".8"/>
    </svg>
  );
}

function SmallCircGauge({ value, label, color }) {
  const size=66; const cx=size/2; const r=cx-7;
  const circ=2*Math.PI*r; const fill=circ*(Math.min(value,100)/100);
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(0,212,255,.1)" strokeWidth="4"/>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke={color} strokeWidth="4"
        strokeLinecap="round" strokeDasharray={`${fill} ${circ}`}
        style={{transformOrigin:`${cx}px ${cx}px`,transform:'rotate(-90deg)'}}/>
      <text x={cx} y={cx+1} textAnchor="middle" fill={color}
        fontSize="10" fontFamily="Orbitron,monospace" fontWeight="700">{value}%</text>
      <text x={cx} y={cx+10} textAnchor="middle" fill="rgba(0,212,255,.4)"
        fontSize="5.5" fontFamily="Share Tech Mono,monospace" letterSpacing="1">{label}</text>
    </svg>
  );
}
