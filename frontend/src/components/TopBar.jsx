import React from 'react';
import { useAppStore } from '../utils/store.js';

export default function TopBar({ onDebugToggle }) {
  const { setSettingsPanelOpen, setMemoryPanelOpen, settingsPanelOpen, memoryPanelOpen } = useAppStore();
  return (
    <div className="top-bar">
      <div className="top-bar-left">
        <span className="top-bar-brand">⬡ STARK INDUSTRIES</span>
        <span style={{color:'rgba(0,212,255,.14)'}}>|</span>
        <span className="status-dot"/>
        <span>J.A.R.V.I.S ONLINE</span>
      </div>
      <div className="top-bar-center"/>
      <div className="top-bar-right">
        <button className={`hud-btn ${memoryPanelOpen?'active':''}`}
          onClick={()=>{setMemoryPanelOpen(!memoryPanelOpen);setSettingsPanelOpen(false);}}>MEM</button>
        <button className={`hud-btn ${settingsPanelOpen?'active':''}`}
          onClick={()=>{setSettingsPanelOpen(!settingsPanelOpen);setMemoryPanelOpen(false);}}>⚙</button>
        <button className="hud-btn" onClick={onDebugToggle}>DBG</button>
        <span style={{color:'rgba(255,106,0,.45)',fontSize:'8px',letterSpacing:'2px'}}>ALPHA-7</span>
      </div>
    </div>
  );
}
