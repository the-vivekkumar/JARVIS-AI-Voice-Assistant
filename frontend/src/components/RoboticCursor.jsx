import React, { useEffect, useRef, useState } from 'react';

export default function RoboticCursor() {
  const [pos,      setPos]   = useState({ x:-100, y:-100 });
  const [trail,    setTrail] = useState([]);
  const [clicking, setClick] = useState(false);
  const [scanning, setScan]  = useState(false);
  const posRef  = useRef({ x:-100, y:-100 });
  const animRef = useRef(null);

  useEffect(() => {
    const onMove = (e) => { posRef.current = { x:e.clientX, y:e.clientY }; };
    const onDown = () => { setClick(true); setScan(true); setTimeout(()=>setScan(false), 550); };
    const onUp   = () => setClick(false);
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('mouseup',   onUp);

    let trailBuf = [];
    const animate = () => {
      setPos({ ...posRef.current });
      trailBuf.push({ ...posRef.current, id: Date.now()+Math.random() });
      if (trailBuf.length > 6) trailBuf.shift();
      setTrail([...trailBuf]);
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);

    return () => {
      document.removeEventListener('mousemove', onMove);
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('mouseup',   onUp);
      cancelAnimationFrame(animRef.current);
    };
  }, []);

  const size  = clicking ? 17 : 22;
  const color = clicking ? '#00ffb3' : '#00d4ff';

  return (
    <>
      {/* Motion trail */}
      {trail.map((p,i) => (
        <div key={p.id} style={{
          position:'fixed', left:p.x, top:p.y, pointerEvents:'none', zIndex:99997,
          width:`${2.5+i*.5}px`, height:`${2.5+i*.5}px`, borderRadius:'50%',
          background:`rgba(0,212,255,${0.05+i*.06})`,
          transform:'translate(-50%,-50%)',
        }}/>
      ))}

      {/* Main cursor — robotic targeting reticle */}
      <div style={{
        position:'fixed', left:pos.x, top:pos.y,
        transform:'translate(-50%,-50%)',
        pointerEvents:'none', zIndex:99999,
      }}>
        <svg
          width={size*2.6} height={size*2.6}
          viewBox={`${-size*1.3} ${-size*1.3} ${size*2.6} ${size*2.6}`}
          style={{overflow:'visible'}}
        >
          {/* Outer dashed rotating ring */}
          <circle cx="0" cy="0" r={size}
            fill="none" stroke={`${color}55`} strokeWidth="1"
            strokeDasharray="4 6"
            style={{animation:'spin 3s linear infinite', transformOrigin:'0 0'}}/>

          {/* Inner solid ring */}
          <circle cx="0" cy="0" r={size*.54}
            fill="none" stroke={`${color}88`} strokeWidth="1"/>

          {/* 4 L-bracket corners */}
          <path d={`M ${-size*.9} ${-size*.35} L ${-size*.9} ${-size*.9} L ${-size*.35} ${-size*.9}`}
            fill="none" stroke={color} strokeWidth="1.5"/>
          <path d={`M ${size*.35} ${-size*.9} L ${size*.9} ${-size*.9} L ${size*.9} ${-size*.35}`}
            fill="none" stroke={color} strokeWidth="1.5"/>
          <path d={`M ${size*.9} ${size*.35} L ${size*.9} ${size*.9} L ${size*.35} ${size*.9}`}
            fill="none" stroke={color} strokeWidth="1.5"/>
          <path d={`M ${-size*.35} ${size*.9} L ${-size*.9} ${size*.9} L ${-size*.9} ${size*.35}`}
            fill="none" stroke={color} strokeWidth="1.5"/>

          {/* Cross hairs with center gap */}
          <line x1={-size*1.15} y1="0" x2={-size*.6} y2="0" stroke={color} strokeWidth="1.2"/>
          <line x1={ size*.6}   y1="0" x2={ size*1.15} y2="0" stroke={color} strokeWidth="1.2"/>
          <line x1="0" y1={-size*1.15} x2="0" y2={-size*.6} stroke={color} strokeWidth="1.2"/>
          <line x1="0" y1={ size*.6}   x2="0" y2={ size*1.15} stroke={color} strokeWidth="1.2"/>

          {/* Center dot */}
          <circle cx="0" cy="0" r="2"
            fill={clicking ? color : 'none'}
            stroke={color} strokeWidth="1.2"/>

          {/* Diagonal tick marks */}
          <line x1={-size*.18} y1={-size*.18} x2={-size*.08} y2={-size*.08} stroke={`${color}66`} strokeWidth="1"/>
          <line x1={ size*.08} y1={-size*.08} x2={ size*.18} y2={-size*.18} stroke={`${color}66`} strokeWidth="1"/>
          <line x1={ size*.08} y1={ size*.08} x2={ size*.18} y2={ size*.18} stroke={`${color}66`} strokeWidth="1"/>
          <line x1={-size*.18} y1={ size*.18} x2={-size*.08} y2={ size*.08} stroke={`${color}66`} strokeWidth="1"/>

          {/* Click / scan ripple */}
          {scanning && (
            <circle cx="0" cy="0" r={size*.38}
              fill="none" stroke={color} strokeWidth="1.5" opacity=".65"
              style={{animation:'scanRipple .55s ease-out forwards', transformOrigin:'0 0'}}/>
          )}
        </svg>
      </div>

      {/* Radial glow under cursor */}
      <div style={{
        position:'fixed', left:pos.x, top:pos.y,
        transform:'translate(-50%,-50%)',
        width:'38px', height:'38px', borderRadius:'50%',
        background:`radial-gradient(circle, ${clicking?'rgba(0,255,179,.16)':'rgba(0,212,255,.09)'} 0%, transparent 70%)`,
        pointerEvents:'none', zIndex:99998, transition:'background .15s',
      }}/>

      {/* Inline keyframe for scan ripple */}
      <style>{`
        @keyframes scanRipple {
          0%   { r:8;  opacity:.8; }
          100% { r:32; opacity:0;  }
        }
      `}</style>
    </>
  );
}
