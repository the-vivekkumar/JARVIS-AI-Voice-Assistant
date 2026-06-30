import React from 'react';
import { motion } from 'framer-motion';
export default function JarvisLogo() {
  return (
    <motion.div className="jarvis-logo-wrapper"
      initial={{opacity:0,y:-14}} animate={{opacity:1,y:0}}
      transition={{delay:.25,duration:.7}}>
      <div className="stark-label">STARK INDUSTRIES</div>
      <div className="jarvis-logo-text">JARVIS</div>
      <div className="jarvis-logo-sub">PERSONAL AI COMPANION SYSTEM</div>
      <div className="orange-line"/>
    </motion.div>
  );
}
