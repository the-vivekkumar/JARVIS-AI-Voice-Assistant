import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getShortDate, getDayOfWeek, formatUptime } from '../utils/time.js';
import { useAppStore } from '../utils/store.js';

export default function SidePanelLeft() {
  return (
    <>
      <LeftOuterPanel />
      <LeftInnerPanel />
    </>
  );
}

function LeftOuterPanel() {
  const { sessionStart, exchangeCount } = useAppStore();
  const [uptime,  setUptime]  = useState('00:00:00');
  const [stats,   setStats]   = useState({ cpu:8.4, ram:52, disk:34, net:18, temp:35.8 });
  const [history, setHistory] = useState(()=>Array.from({length:20},()=>Math.random()*60+10));

  useEffect(() => {
    const id = setInterval(() => {
      setUptime(formatUptime(Math.floor((Date.now()-sessionStart)/1000)));
      const cpu = +(Math.random()*18+4).toFixed(1);
      setStats({ cpu, ram:Math.floor(Math.random()*22+48), disk:Math.floor(Math.random()*8+30), net:Math.floor(Math.random()*45+5), temp:+(Math.random()*4+34).toFixed(1) });
      setHistory(prev=>[...prev.slice(1), cpu]);
    }, 2800);
    return ()=>clearInterval(id);
  }, [sessionStart]);

  return (
    <div className="hud-panel left-outer">
      <div className="panel-section">
        <div className="panel-lbl">SYSTEM VITALS</div>
        <GaugeRow name="CPU"  val={stats.cpu}  unit="%" max={100} color="#00d4ff"/>
        <GaugeRow name="RAM"  val={stats.ram}  unit="%" max={100} color="#ff6a00"/>
        <GaugeRow name="DISK" val={stats.disk} unit="%" max={100} color="#00ffb3"/>
        <GaugeRow name="NET"  val={stats.net}  unit="%" max={100} color="#bf40ff"/>
        <GaugeRow name="TEMP" val={stats.temp} unit="°" max={80}  color="#ffc107"/>
      </div>
      <div className="panel-section">
        <div className="panel-lbl">CPU HISTORY</div>
        <div className="mini-graph">
          {history.map((v,i)=>(
            <div key={i} className="mg-bar"
              style={{height:`${v/100*24}px`, background:`rgba(0,212,255,${0.3+v/200})`}}/>
          ))}
        </div>
      </div>
      <div className="panel-section">
        <div className="circ-gauge-wrap">
          <CircGauge value={stats.cpu} max={100} label="CPU" color="#00d4ff" size={78}/>
        </div>
      </div>
      <div className="panel-section">
        <div className="panel-lbl">SESSION</div>
        <div className="s-row"><span className="s-key">EXCHANGES</span><span className="s-val on">{exchangeCount}</span></div>
        <div className="s-row"><span className="s-key">UPTIME</span><span className="s-val speak">{uptime}</span></div>
        <div className="s-row"><span className="s-key">BUILD</span><span className="s-val" style={{color:'rgba(255,106,0,.55)'}}>v7.0</span></div>
      </div>
      <div style={{marginTop:'auto',textAlign:'center',paddingTop:'6px'}}>
        <div style={{fontSize:'7px',letterSpacing:'3px',color:'rgba(255,106,0,.25)'}}>⬡ STARK INDUSTRIES ⬡</div>
      </div>
    </div>
  );
}

function LeftInnerPanel() {
  const [time,  setTime]  = useState(new Date());
  const [lines, setLines] = useState(makeLines());

  useEffect(()=>{
    const id = setInterval(()=>{ setTime(new Date()); setLines(makeLines()); }, 3000);
    return ()=>clearInterval(id);
  },[]);

  return (
    <div className="hud-panel left-inner">
      <div className="hud-clock">
        <div className="hud-clock-time">
          {time.toLocaleTimeString('en-US',{hour12:false,hour:'2-digit',minute:'2-digit'})}
        </div>
        <div className="hud-clock-date">{getShortDate()}</div>
        <div style={{fontSize:'7.5px',color:'rgba(255,106,0,.4)',letterSpacing:'2px',marginTop:'2px'}}>{getDayOfWeek()}</div>
      </div>
      <div className="panel-section">
        <div className="panel-lbl">NETWORK</div>
        <div className="s-row"><span className="s-key">STATUS</span><span className="s-val on">SECURED</span></div>
        <div className="s-row"><span className="s-key">LATENCY</span><span className="s-val speak">{Math.floor(Math.random()*8+12)}ms</span></div>
        <div className="s-row"><span className="s-key">PROTOCOL</span><span className="s-val">TLS 1.3</span></div>
      </div>
      <div className="panel-section">
        <div className="panel-lbl">SIGNAL</div>
        <WaveStrip color="#00d4ff"/>
      </div>
      <div className="panel-section" style={{flex:1,overflow:'hidden'}}>
        <div className="panel-lbl">DATA STREAM</div>
        <div className="lp-datastream">
          <motion.div
            animate={{y:[0,-lines.length*14/2]}}
            transition={{duration:6,repeat:Infinity,ease:'linear'}}>
            {[...lines,...lines].map((l,i)=>(
              <div key={i} style={{fontSize:'8.5px',color:'rgba(0,212,255,.38)',padding:'1px 10px',lineHeight:'14px'}}>{l}</div>
            ))}
          </motion.div>
        </div>
      </div>
      <div className="panel-section">
        <div className="circ-gauge-wrap">
          <CircGauge value={54} max={100} label="MEM" color="#ff6a00" size={66}/>
        </div>
      </div>
    </div>
  );
}

function GaugeRow({ name, val, unit, max, color }) {
  const pct = Math.min(100,(val/max)*100);
  return (
    <div className="gauge-row">
      <span className="gauge-name">{name}</span>
      <div className="gauge-track">
        <div className="gauge-fill" style={{width:`${pct}%`,background:`linear-gradient(90deg,${color}66,${color})`}}/>
      </div>
      <span className="gauge-val" style={{color}}>{val}{unit}</span>
    </div>
  );
}

function CircGauge({ value, max, label, color, size=78 }) {
  const r    = (size/2)-7;
  const circ = 2*Math.PI*r;
  const fill = circ*(Math.min(value,max)/max);
  const cx   = size/2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      <circle cx={cx} cy={cx} r={r} fill="none" stroke="rgba(0,212,255,.1)" strokeWidth="5"/>
      <motion.circle cx={cx} cy={cx} r={r} fill="none"
        stroke={color} strokeWidth="5" strokeLinecap="round"
        strokeDasharray={`${fill} ${circ}`}
        style={{transformOrigin:`${cx}px ${cx}px`,rotate:'-90deg'}}
        animate={{strokeDasharray:[`${fill} ${circ}`]}} transition={{duration:1}}/>
      {[0,60,120,180,240,300].map(a=>{
        const rad=(a-90)*Math.PI/180;
        const x1=cx+(r-5)*Math.cos(rad), y1=cx+(r-5)*Math.sin(rad);
        const x2=cx+(r-1)*Math.cos(rad), y2=cx+(r-1)*Math.sin(rad);
        return <line key={a} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(0,212,255,.3)" strokeWidth="1"/>;
      })}
      <text x={cx} y={cx-2} textAnchor="middle" fill={color}
        fontSize={size>72?"13":"10"} fontFamily="Orbitron,monospace" fontWeight="700">{value}</text>
      <text x={cx} y={cx+8} textAnchor="middle" fill="rgba(0,212,255,.5)"
        fontSize="5.5" fontFamily="Share Tech Mono,monospace" letterSpacing="1">{label}</text>
    </svg>
  );
}

function WaveStrip({ color }) {
  return (
    <div className="wave-strip">
      {Array.from({length:30}).map((_,i)=>(
        <motion.div key={i} className="wave-bar" style={{background:color}}
          animate={{height:[2,4+Math.random()*14,2]}}
          transition={{duration:.3+Math.random()*.5,repeat:Infinity,delay:i*.04}}/>
      ))}
    </div>
  );
}

function makeLines() {
  return [
    '> KERNEL 0xFF2A','> SYNC 8192MB','> AUTH OK',
    '> GEMINI LIVE','> VOICE READY','> MEM LOAD 54%',
    '> NET STABLE','> SEC PASS',
  ];
}
