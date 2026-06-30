import React, { useEffect, useRef } from 'react';

const BARS = 28;

export default function VoiceVisualizer({ isListening, isSpeaking, isProcessing }) {
  const barsRef = useRef([]);
  const animRef = useRef(null);
  const active  = isListening || isSpeaking;
  const color   = isListening?'#00ffb3':isSpeaking?'#00d4ff':isProcessing?'#ffc107':'#00d4ff';

  useEffect(() => {
    cancelAnimationFrame(animRef.current);
    const animate = () => {
      const t = Date.now();
      barsRef.current.forEach((bar, i) => {
        if (!bar) return;
        let h, op;
        if (isListening) {
          h  = Math.random()*38+3; op = .7+Math.random()*.3;
        } else if (isSpeaking) {
          h  = 5+Math.sin(t/110+i*.44)*18+Math.random()*7; op = .55+Math.sin(t/200+i*.3)*.25;
        } else if (isProcessing) {
          h  = 4+Math.sin(t/280+i*.3)*6; op = .38+Math.sin(t/360+i*.2)*.18;
        } else {
          h=2+Math.sin(t/1600+i*.22)*1.5; op=.13;
        }
        bar.style.height    = `${Math.max(2,h)}px`;
        bar.style.opacity   = String(op);
        bar.style.background = color;
        bar.style.boxShadow  = active?`0 0 5px ${color}88`:'none';
      });
      animRef.current = requestAnimationFrame(animate);
    };
    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [isListening, isSpeaking, isProcessing, active, color]);

  return (
    <div className="visualizer-wrapper">
      {Array.from({length:BARS}).map((_,i)=>(
        <div key={i} ref={el=>(barsRef.current[i]=el)} className="vis-bar"
          style={{background:color, height:'2px', opacity:'0.13', transition:active?'none':'height .4s ease'}}/>
      ))}
    </div>
  );
}
