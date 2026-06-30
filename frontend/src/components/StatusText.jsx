import React from 'react';
import { useAppStore } from '../utils/store.js';
export default function StatusText() {
  const { statusText, isListening, isSpeaking, isProcessing } = useAppStore();
  const color = isListening  ? 'var(--green)'
              : isSpeaking   ? 'var(--cyan)'
              : isProcessing ? 'var(--amber)'
              : 'var(--text-dim)';
  return (
    <div className="status-text" style={{color, transition:'color .2s'}}>
      {isListening && <span style={{marginRight:'8px',color:'var(--green)',animation:'blink .5s infinite'}}>●</span>}
      {isSpeaking  && <span style={{marginRight:'8px',color:'var(--cyan)',animation:'blink .7s infinite'}}>◀</span>}
      {statusText}
      {isSpeaking  && <span style={{marginLeft:'8px',color:'var(--cyan)',animation:'blink .7s infinite'}}>▶</span>}
    </div>
  );
}
