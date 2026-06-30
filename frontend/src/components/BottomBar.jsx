import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../utils/store.js';

const MAX = 10;
function ts() { return new Date().toLocaleTimeString('en-US',{hour12:false,hour:'2-digit',minute:'2-digit',second:'2-digit'}); }

export default function BottomBar() {
  const { isListening, isSpeaking, isProcessing, exchangeCount } = useAppStore();
  const [lines, setLines] = useState([
    {id:1,time:ts(),pre:'[INIT]',cls:'info',msg:'J.A.R.V.I.S operating system online.'},
    {id:2,time:ts(),pre:'[OK]',  cls:'ok',  msg:'All systems nominal. Awaiting your command, Sir.'},
  ]);
  const logRef  = useRef(null);
  const idRef   = useRef(3);
  const prevRef = useRef({isListening:false,isProcessing:false,isSpeaking:false,exchangeCount:0});

  const push = (pre,cls,msg) => setLines(p=>[...p.slice(-(MAX-1)),{id:idRef.current++,time:ts(),pre,cls,msg}]);

  useEffect(()=>{
    const p=prevRef.current;
    if (isListening  && !p.isListening)  push('[MIC]', 'ok',    'Voice recognition active.');
    if (!isListening && p.isListening)   push('[MIC]', 'info',  'Voice recognition stopped.');
    if (isProcessing && !p.isProcessing) push('[AI]',  'info',  'Sending request to Gemini API...');
    if (!isProcessing && p.isProcessing) push('[AI]',  'ok',    'Response generated successfully.');
    if (isSpeaking   && !p.isSpeaking)   push('[TTS]', 'speech','Speech synthesis started.');
    if (!isSpeaking  && p.isSpeaking)    push('[TTS]', 'speech','Speech synthesis complete.');
    if (exchangeCount>p.exchangeCount)   push('[LOG]', 'ok',    `Exchange #${exchangeCount} complete.`);
    prevRef.current={isListening,isProcessing,isSpeaking,exchangeCount};
  },[isListening,isProcessing,isSpeaking,exchangeCount]);

  useEffect(()=>{ if(logRef.current) logRef.current.scrollTop=logRef.current.scrollHeight; },[lines]);

  const statusMsg   = isListening?'● LISTENING — SPEAK NOW':isProcessing?'⏳ PROCESSING...':isSpeaking?'🔊 JARVIS SPEAKING':'READY · SPACE OR CLICK TO SPEAK';
  const statusColor = isListening?'var(--green)':isProcessing?'var(--amber)':isSpeaking?'var(--cyan)':'rgba(0,212,255,.3)';

  return (
    <div className="bottom-bar">
      <div className="bottom-top-row">
        <span style={{color:'rgba(255,106,0,.38)',letterSpacing:'3px'}}>COMMAND CONSOLE</span>
        <AnimatePresence mode="wait">
          <motion.span key={statusMsg} className="bottom-status-text" style={{color:statusColor}}
            initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} transition={{duration:.14}}>
            {statusMsg}
          </motion.span>
        </AnimatePresence>
        <span>J.A.R.V.I.S · GEMINI · PRIVATE</span>
      </div>
      <div className="console-log" ref={logRef}>
        <AnimatePresence initial={false}>
          {lines.map(l=>(
            <motion.div key={l.id} className="console-line"
              initial={{opacity:0,x:-8}} animate={{opacity:1,x:0}} transition={{duration:.18}}>
              <span className="console-time">{l.time}</span>
              <span className={`console-prefix ${l.cls}`}>{l.pre}</span>
              <span className="console-msg">{l.msg}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
