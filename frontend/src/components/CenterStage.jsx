import React, { useEffect, useRef, useCallback, useState } from 'react';
import { useAppStore } from '../utils/store.js';

const TWO_PI = Math.PI * 2;

export default function CenterStage({ onToggle, onTest }) {
  const { isListening, isSpeaking, isProcessing, statusText, transcript } = useAppStore();

  const canvasRef  = useRef(null);
  const stateRef   = useRef({ isListening:false, isSpeaking:false, isProcessing:false, t:0 });
  const rafRef     = useRef(null);

  // Single lyric line — one sentence at a time
  // visible: true = lyricIn animation, false = lyricOut animation
  const [lyric,        setLyric]        = useState(null);   // { text, role, key }
  const [lyricVisible, setLyricVisible] = useState(false);

  const clearTimerRef   = useRef(null);
  const replaceTimerRef = useRef(null);
  const pendingRef      = useRef(null);
  const prevTranscriptId = useRef(null); // track by id, not length — length stays at 8 after a few turns
  const lyricKeyRef = useRef(0); // always-incrementing key — guarantees unique per sentence

  useEffect(() => {
    if (!transcript || transcript.length === 0) return;
    const latest = transcript[transcript.length - 1];
    if (!latest || latest.id === prevTranscriptId.current) return;
    prevTranscriptId.current = latest.id;

    // Always increment key so React sees a brand new element, triggering fresh animation
    lyricKeyRef.current += 1;
    const entry = { text: latest.text, role: latest.role, key: lyricKeyRef.current };

    clearTimeout(clearTimerRef.current);

    if (!lyric || !lyricVisible) {
      setLyric(entry);
      setLyricVisible(true);
    } else {
      pendingRef.current = entry;
      setLyricVisible(false);
      clearTimeout(replaceTimerRef.current);
      replaceTimerRef.current = setTimeout(() => {
        const next = pendingRef.current;
        if (next) {
          pendingRef.current = null;
          setLyric(next);
          setLyricVisible(true);
        }
      }, 420);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transcript]);

  // When JARVIS finishes speaking — wait 1s then fade out the last sentence
  useEffect(() => {
    if (!isSpeaking && lyric && lyricVisible) {
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(() => {
        setLyricVisible(false);
        // fully remove after fade completes
        setTimeout(() => setLyric(null), 420);
      }, 1000);
    }
    // If speaking resumes, cancel the clear
    if (isSpeaking) {
      clearTimeout(clearTimerRef.current);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSpeaking]);

  // Keep stateRef in sync — also update directly (not just via useEffect)
  // so the canvas RAF loop sees changes on the very next frame
  stateRef.current.isListening  = isListening;
  stateRef.current.isSpeaking   = isSpeaking;
  stateRef.current.isProcessing = isProcessing;

  // ── Canvas draw loop ──
  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W / 2, cy = H / 2;

    const { isListening, isSpeaking, isProcessing } = stateRef.current;
    const t = (stateRef.current.t += 0.016);
    const active = isListening || isSpeaking || isProcessing;

    ctx.clearRect(0, 0, W, H);

    const [r, g, b] = isListening  ? [0, 255, 179]
                    : isProcessing ? [255, 193, 7]
                    : [0, 212, 255];
    const rgba  = (a) => `rgba(${r},${g},${b},${a})`;
    const pulse = 0.5 + 0.5 * Math.sin(t * (isListening ? 4 : isSpeaking ? 2.8 : 1.2));

    // ── 1. JARVIS LOGO ──
    const logoY = 88;

    ctx.save();
    ctx.font = '400 9px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '5px';
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,106,0,0.38)';
    ctx.fillText('STARK INDUSTRIES', cx, logoY - 34);
    ctx.restore();

    ctx.save();
    ctx.font = '900 68px "Orbitron", monospace';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '10px';
    ctx.shadowColor = `rgba(${r},${g},${b},${active ? 0.9 : 0.6})`;
    ctx.shadowBlur  = active ? 32 + pulse * 22 : 16;
    ctx.fillStyle   = '#ffffff';
    ctx.fillText('JARVIS', cx, logoY);
    ctx.shadowBlur  = 0; ctx.shadowColor = 'transparent';
    ctx.restore();

    ctx.save();
    ctx.font = '500 9px "Share Tech Mono", monospace';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '6px';
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    ctx.fillStyle = rgba(0.35);
    ctx.fillText('PERSONAL AI COMPANION SYSTEM', cx, logoY + 22);
    ctx.restore();

    ctx.save();
    ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    const lineW = 150;
    const lineGrd = ctx.createLinearGradient(cx - lineW/2, 0, cx + lineW/2, 0);
    lineGrd.addColorStop(0, 'rgba(255,106,0,0)');
    lineGrd.addColorStop(0.5, `rgba(255,106,0,${active ? 0.6 : 0.35})`);
    lineGrd.addColorStop(1, 'rgba(255,106,0,0)');
    ctx.beginPath();
    ctx.moveTo(cx - lineW/2, logoY + 30);
    ctx.lineTo(cx + lineW/2, logoY + 30);
    ctx.strokeStyle = lineGrd; ctx.lineWidth = 1; ctx.setLineDash([]);
    ctx.stroke();
    ctx.restore();

    // ── 2. VISUALIZER CIRCLE ──
    const vcx = cx;
    const logoBottom = 118;
    const buttonTop  = H - 200;
    const vcy = logoBottom + (buttonTop - logoBottom) / 2;
    const BASE_R  = 95;
    const MAX_BAR = 68;
    const BARS    = 80;

    const ambientR = BASE_R + (active ? MAX_BAR * 0.6 : 10);
    const ambGrd = ctx.createRadialGradient(vcx, vcy, BASE_R * 0.4, vcx, vcy, ambientR * 1.3);
    ambGrd.addColorStop(0, rgba(active ? 0.07 + pulse * 0.05 : 0.02));
    ambGrd.addColorStop(1, rgba(0));
    ctx.beginPath(); ctx.arc(vcx, vcy, ambientR * 1.3, 0, TWO_PI);
    ctx.fillStyle = ambGrd; ctx.fill();

    const rings = [
      { rad:220, spd: 0.14, dash:0,  thick:0.5, a:0.06 },
      { rad:188, spd:-0.22, dash:16, thick:0.6, a:0.10 },
      { rad:155, spd: 0.38, dash:0,  thick:0.9, a:0.18 },
      { rad:125, spd:-0.55, dash:0,  thick:0.7, a:0.14 },
      { rad: BASE_R + MAX_BAR + 14, spd: 0.70, dash:6, thick:0.5, a:0.08 },
    ];
    rings.forEach(({ rad, spd, dash, thick, a }) => {
      const alpha = active ? Math.min(a * 2.4, 0.75) : a;
      ctx.save();
      ctx.translate(vcx, vcy); ctx.rotate(t * spd);
      ctx.strokeStyle = rgba(alpha); ctx.lineWidth = thick;
      ctx.setLineDash(dash > 0 ? [dash, rad * TWO_PI * 0.03] : []);
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, TWO_PI); ctx.stroke();
      if (dash === 0) {
        const ticks = rad > 180 ? 8 : rad > 120 ? 12 : 24;
        ctx.setLineDash([]);
        for (let i = 0; i < ticks; i++) {
          const ang = (i / ticks) * TWO_PI;
          ctx.beginPath();
          ctx.moveTo((rad - 4) * Math.cos(ang), (rad - 4) * Math.sin(ang));
          ctx.lineTo((rad + 3) * Math.cos(ang), (rad + 3) * Math.sin(ang));
          ctx.strokeStyle = rgba(alpha * 0.55); ctx.lineWidth = 0.8; ctx.stroke();
        }
      }
      ctx.restore();
    });

    for (let i = 0; i < BARS; i++) {
      const angle = (i / BARS) * TWO_PI - Math.PI / 2;
      let bh;
      if (isListening)       bh = 6 + Math.random() * MAX_BAR * 0.9;
      else if (isSpeaking)   bh = 4 + Math.sin(t*5.5+i*0.20)*MAX_BAR*0.34 + Math.sin(t*9.0+i*0.45)*MAX_BAR*0.18 + Math.abs(Math.sin(t*2.5+i*0.09))*MAX_BAR*0.22;
      else if (isProcessing) bh = 3 + Math.sin(t*3.2+i*0.28)*MAX_BAR*0.20 + Math.abs(Math.sin(t*1.6+i*0.14))*MAX_BAR*0.12;
      else                   bh = 2 + Math.sin(t*0.9+i*0.20)*3;
      bh = Math.max(2, bh);
      const innerX = vcx + BASE_R * Math.cos(angle), innerY = vcy + BASE_R * Math.sin(angle);
      const outerX = vcx + (BASE_R + bh) * Math.cos(angle), outerY = vcy + (BASE_R + bh) * Math.sin(angle);
      const intensity = bh / MAX_BAR;
      ctx.beginPath(); ctx.moveTo(innerX, innerY); ctx.lineTo(outerX, outerY);
      ctx.strokeStyle = rgba(active ? 0.45 + intensity * 0.55 : 0.14);
      ctx.lineWidth = active ? 2.2 : 1.4; ctx.setLineDash([]); ctx.stroke();
      if (active && bh > MAX_BAR * 0.55) {
        ctx.beginPath(); ctx.arc(outerX, outerY, 1.5, 0, TWO_PI);
        ctx.fillStyle = rgba(0.9); ctx.fill();
      }
    }

    ctx.beginPath(); ctx.arc(vcx, vcy, BASE_R, 0, TWO_PI);
    ctx.strokeStyle = rgba(active ? 0.45 + pulse * 0.25 : 0.18);
    ctx.lineWidth = 1.2; ctx.setLineDash([]); ctx.stroke();

    ctx.save(); ctx.translate(vcx, vcy); ctx.rotate(t * (active ? 3.2 : 1.0));
    ctx.beginPath(); ctx.arc(0, 0, BASE_R * 0.55, 0, Math.PI * 1.3);
    ctx.strokeStyle = rgba(active ? 0.8 + pulse * 0.2 : 0.28);
    ctx.lineWidth = active ? 2.5 : 1.5; ctx.setLineDash([]); ctx.stroke();
    ctx.restore();

    ctx.save(); ctx.translate(vcx, vcy); ctx.rotate(-t * (active ? 2.1 : 0.65));
    ctx.beginPath(); ctx.arc(0, 0, BASE_R * 0.55, 0, Math.PI * 0.75);
    ctx.strokeStyle = rgba(active ? 0.55 : 0.16);
    ctx.lineWidth = 1; ctx.setLineDash([5, 10]); ctx.stroke();
    ctx.restore();

    const coreR   = BASE_R * 0.50;
    const coreGrd = ctx.createRadialGradient(vcx, vcy, 0, vcx, vcy, coreR);
    coreGrd.addColorStop(0, rgba(active ? 0.18 + pulse * 0.10 : 0.05));
    coreGrd.addColorStop(0.6, rgba(active ? 0.06 : 0.02));
    coreGrd.addColorStop(1, rgba(0));
    ctx.beginPath(); ctx.arc(vcx, vcy, coreR, 0, TWO_PI);
    ctx.fillStyle = coreGrd; ctx.fill();

    const dotR   = 9 + pulse * 5 * (active ? 1 : 0.2);
    const dotGrd = ctx.createRadialGradient(vcx, vcy, 0, vcx, vcy, dotR);
    dotGrd.addColorStop(0, `rgba(255,255,255,${active ? 0.95 : 0.55})`);
    dotGrd.addColorStop(0.45, rgba(active ? 0.88 : 0.38));
    dotGrd.addColorStop(1, rgba(0));
    ctx.beginPath(); ctx.arc(vcx, vcy, dotR, 0, TWO_PI);
    ctx.fillStyle = dotGrd; ctx.fill();

    for (let n = 0; n < 3; n++) {
      const phase = ((t * 0.48 + n * 0.334) % 1);
      const ripR  = phase * (BASE_R + MAX_BAR + 30);
      const alpha = active ? (1 - phase) * 0.45 : 0;
      if (alpha > 0.005) {
        ctx.beginPath(); ctx.arc(vcx, vcy, ripR, 0, TWO_PI);
        ctx.strokeStyle = rgba(alpha); ctx.lineWidth = 1.2; ctx.setLineDash([]); ctx.stroke();
      }
    }

    rafRef.current = requestAnimationFrame(draw);
  }, []);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const container = canvas.parentElement;
    const ro = new ResizeObserver(() => {
      canvas.width  = container.clientWidth;
      canvas.height = container.clientHeight;
    });
    ro.observe(container);
    canvas.width  = container.clientWidth;
    canvas.height = container.clientHeight;
    return () => ro.disconnect();
  }, []);

  const color    = isListening ? '#00ffb3' : isProcessing ? '#ffc107' : '#00d4ff';
  const btnLabel = isListening  ? 'STOP LISTENING'
                 : isProcessing ? 'PROCESSING...'
                 : isSpeaking   ? 'JARVIS SPEAKING'
                 : 'SPEAK TO JARVIS';

  // Status visible when listening or processing — lyrics take over when speaking
  const showStatus = isListening || isProcessing || (!isSpeaking);

  return (
    <div className="center-stage" style={{ width:'100%', height:'100%' }}>
      <canvas ref={canvasRef} style={{
        position:'absolute', inset:0, width:'100%', height:'100%', display:'block',
      }}/>

      {/* ── Status text — hidden while JARVIS is speaking ── */}
      <div style={{
        position: 'absolute', left:0, right:0, bottom:'172px',
        height:'20px', minHeight:'20px', maxHeight:'20px',
        display:'flex', alignItems:'center', justifyContent:'center',
        overflow:'hidden', pointerEvents:'none', zIndex:2,
        opacity: showStatus ? 1 : 0,
        transition: 'opacity 0.3s',
      }}>
        <span style={{
          fontFamily:"'Share Tech Mono', monospace",
          fontSize:'10px', letterSpacing:'3px',
          color: isListening ? '#00ffb3' : isProcessing ? '#ffc107' : 'rgba(0,212,255,0.32)',
          textShadow:`0 0 12px ${color}`,
          whiteSpace:'nowrap', transition:'color 0.3s',
        }}>
          {statusText}
        </span>
      </div>

      {/* ── Button group ── */}
      <div style={{
        position:'absolute', bottom:'28px', left:'50%', transform:'translateX(-50%)',
        display:'flex', flexDirection:'column', alignItems:'center', gap:'7px', zIndex:2,
        height:'86px', minHeight:'86px', maxHeight:'86px', overflow:'hidden',
      }}>
        <button onClick={onToggle} disabled={isProcessing} style={{
          height:'38px', minHeight:'38px', maxHeight:'38px',
          fontFamily:"'Orbitron', monospace", fontSize:'10px', fontWeight:700,
          letterSpacing:'3px', color:'#00040e',
          background: isListening  ? 'linear-gradient(135deg,#00ffb3,#00cc88)'
                    : isProcessing ? 'linear-gradient(135deg,#ffc107,#cc9500)'
                    : isSpeaking   ? 'linear-gradient(135deg,#60f0ff,#00d4ff)'
                    :                'linear-gradient(135deg,#00d4ff,#0099bb)',
          border:'none', padding:'0 36px',
          clipPath:'polygon(12px 0%,100% 0%,calc(100% - 12px) 100%,0% 100%)',
          cursor:'pointer', whiteSpace:'nowrap', transition:'background 0.3s',
          boxShadow:`0 0 20px ${color}66`,
          display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0,
        }}>
          {btnLabel}
        </button>
        <div style={{
          height:'14px', minHeight:'14px',
          fontFamily:"'Share Tech Mono', monospace", fontSize:'8px', letterSpacing:'2px',
          color:'rgba(0,212,255,0.22)', whiteSpace:'nowrap', flexShrink:0,
          display:'flex', alignItems:'center',
        }}>
          SPACE TO TOGGLE · ESC TO STOP
        </div>
        <button onClick={onTest} style={{
          height:'20px', minHeight:'20px',
          fontFamily:"'Share Tech Mono', monospace", fontSize:'8px', letterSpacing:'2px',
          color:'rgba(0,212,255,0.22)', border:'1px solid rgba(0,212,255,0.1)',
          background:'transparent', padding:'0 14px', cursor:'pointer', transition:'all 0.18s',
          flexShrink:0, display:'flex', alignItems:'center',
        }}
          onMouseEnter={e=>{ e.currentTarget.style.color='#00d4ff'; e.currentTarget.style.borderColor='rgba(0,212,255,0.35)'; }}
          onMouseLeave={e=>{ e.currentTarget.style.color='rgba(0,212,255,0.22)'; e.currentTarget.style.borderColor='rgba(0,212,255,0.1)'; }}
        >
          TEST PIPELINE
        </button>
      </div>

      {/* ── Lyrics — one sentence at a time, karaoke style ── */}
      <style>{`
        @keyframes lyricIn {
          from { opacity:0; transform:translateY(20px) scale(0.97); }
          to   { opacity:1; transform:translateY(0px)  scale(1); }
        }
        @keyframes lyricOut {
          from { opacity:1; transform:translateY(0px); }
          to   { opacity:0; transform:translateY(-16px); }
        }
        .lyric-in  { animation: lyricIn  0.4s cubic-bezier(0.22,1,0.36,1) forwards; }
        .lyric-out { animation: lyricOut 0.38s ease forwards; }
      `}</style>

      <div style={{
        position:'absolute',
        bottom:'122px',
        left:'50%', transform:'translateX(-50%)',
        width:'min(780px, 92%)',
        height:'80px', minHeight:'80px', maxHeight:'80px',
        overflow:'hidden',
        display:'flex', alignItems:'center', justifyContent:'center',
        zIndex:3, pointerEvents:'none',
      }}>
        {lyric && (
          <div
            key={lyric.key}
            className={lyricVisible ? 'lyric-in' : 'lyric-out'}
            style={{
              fontFamily: lyric.role === 'jarvis' ? "'Orbitron', monospace" : "'Share Tech Mono', monospace",
              fontSize:   lyric.role === 'jarvis' ? '15px' : '12px',
              fontWeight: lyric.role === 'jarvis' ? 700 : 400,
              letterSpacing: lyric.role === 'jarvis' ? '2px' : '1.5px',
              color: lyric.role === 'jarvis'
                ? (isSpeaking ? '#00eeff' : 'rgba(0,212,255,0.85)')
                : 'rgba(200,230,255,0.7)',
              textShadow: lyric.role === 'jarvis' && isSpeaking
                ? '0 0 22px rgba(0,212,255,0.75), 0 0 8px rgba(0,212,255,0.5)'
                : 'none',
              textAlign:'center', lineHeight:1.55,
              padding:'0 20px',
              whiteSpace:'normal',
              wordBreak:'break-word',
              overflow:'hidden',
              width:'100%',
            }}
          >
            {lyric.text}
          </div>
        )}
      </div>

    </div>
  );
}