import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppStore } from '../utils/store.js';
export default function TranscriptLog() {
  const { transcript } = useAppStore();
  const endRef = useRef(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:'smooth'}); },[transcript]);
  return (
    <div className="transcript-log">
      <AnimatePresence initial={false}>
        {transcript.map(e=>(
          <motion.div key={e.id} className={`transcript-line ${e.role}`}
            initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:.2}}>
            <span className="transcript-role-label">{e.role==='user'?'SIR':'JARVIS'}</span>
            <span className="transcript-text">{e.text}</span>
          </motion.div>
        ))}
      </AnimatePresence>
      <div ref={endRef}/>
    </div>
  );
}
