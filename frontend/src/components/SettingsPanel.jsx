import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useAppStore } from '../utils/store.js';
import { api } from '../utils/api.js';
import { voiceEngine } from '../audio/voiceEngine.js';
import { audioManager } from '../audio/audioManager.js';

// Current working models as of June 2026
// gemini-1.5-* are retired (404 error)
// gemini-2.0-* retiring June 1 2026
const GEMINI_MODELS = [
  { value: 'gemini-2.5-flash',      label: 'Gemini 2.5 Flash  (Recommended · Free)' },
  { value: 'gemini-2.5-flash-lite', label: 'Gemini 2.5 Flash Lite  (Fastest · Free)' },
  { value: 'gemini-2.5-pro',        label: 'Gemini 2.5 Pro  (Smartest · Free limit)' },
];

export default function SettingsPanel() {
  const { setSettingsPanelOpen } = useAppStore();
  const [settings, setSettings] = useState({});
  const [voices,   setVoices]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [testing,  setTesting]  = useState(false);

  useEffect(() => {
    loadSettings();
    setVoices(voiceEngine.getAvailableVoices());
  }, []);

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      const flat = {};
      for (const [key, entry] of Object.entries(data)) flat[key] = entry.value;
      setSettings(flat);
    } catch (err) {
      toast.error('Could not load settings: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (key, value) => setSettings(prev => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    try {
      const updates = Object.entries(settings).map(([key, value]) => ({ key, value }));
      await api.updateSettings(updates);
      voiceEngine.updateSettings({
        rate:      parseFloat(settings['voice.rate']),
        pitch:     parseFloat(settings['voice.pitch']),
        volume:    parseFloat(settings['voice.volume']),
        voiceName: settings['voice.name'],
        language:  settings['voice.language'],
      });
      const soundEnabled = settings['ui.sound_fx'] === true || settings['ui.sound_fx'] === 'true';
      audioManager.setEnabled(soundEnabled);
      toast.success('Settings saved, Sir.');
      audioManager.playSuccess();
    } catch (err) {
      toast.error('Save failed: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTestVoice = () => {
    voiceEngine.updateSettings({
      rate:   parseFloat(settings['voice.rate']),
      pitch:  parseFloat(settings['voice.pitch']),
      volume: parseFloat(settings['voice.volume']),
    });
    voiceEngine.speak('Voice settings applied, Sir. How does this sound?');
  };

  const handleValidateKey = async () => {
    setTesting(true);
    try {
      const result = await api.validateApiKey();
      if (result.valid) {
        toast.success(`Gemini key valid ✔  Model: ${result.model}`);
        audioManager.playSuccess();
      } else {
        toast.error('Key invalid: ' + result.error);
        audioManager.playError();
      }
    } catch (err) {
      toast.error('Validation failed: ' + err.message);
    } finally {
      setTesting(false);
    }
  };

  const close = () => setSettingsPanelOpen(false);

  return (
    <motion.div
      className="overlay-panel settings-panel"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 40 }}
      transition={{ duration: 0.3 }}
    >
      <div className="panel-header">
        <div className="panel-title">SYSTEM SETTINGS</div>
        <button className="panel-close-btn" onClick={close}>✕</button>
      </div>

      {loading ? (
        <div className="panel-loading">LOADING CONFIGURATION...</div>
      ) : (
        <div className="panel-body">

          {/* API Key */}
          <div className="settings-group">
            <div className="settings-group-title">GEMINI API KEY</div>
            <p style={{ fontSize: '11px', color: 'rgba(0,229,255,0.4)', lineHeight: 1.6, marginBottom: '8px' }}>
              Key stored in <code style={{ color: 'rgba(0,229,255,0.7)' }}>.env</code> file.<br />
              Get free key: <span style={{ color: '#00e5ff' }}>aistudio.google.com/apikey</span>
            </p>
            <button
              className="setting-test-btn"
              style={{ width: '100%' }}
              onClick={handleValidateKey}
              disabled={testing}
            >
              {testing ? 'TESTING CONNECTION...' : 'TEST API KEY'}
            </button>
          </div>

          {/* AI Model */}
          <div className="settings-group">
            <div className="settings-group-title">AI MODEL</div>
            <SettingRow label="Gemini Model">
              <select
                className="setting-select"
                value={settings['ai.model'] || 'gemini-2.5-flash'}
                onChange={e => handleChange('ai.model', e.target.value)}
              >
                {GEMINI_MODELS.map(m => (
                  <option key={m.value} value={m.value}>{m.label}</option>
                ))}
              </select>
            </SettingRow>
            <SettingRow label={`Max Tokens: ${settings['ai.max_tokens'] || 600}`}>
              <input type="range" className="setting-range" min="100" max="1500" step="50"
                value={settings['ai.max_tokens'] || 600}
                onChange={e => handleChange('ai.max_tokens', e.target.value)} />
            </SettingRow>
          </div>

          {/* Voice */}
          <div className="settings-group">
            <div className="settings-group-title">VOICE PARAMETERS</div>
            <SettingRow label="Voice">
              <select
                className="setting-select"
                value={settings['voice.name'] || 'Daniel'}
                onChange={e => handleChange('voice.name', e.target.value)}
              >
                {voices.length > 0
                  ? voices.map(v => <option key={v.name} value={v.name}>{v.name} ({v.lang})</option>)
                  : <option value="Daniel">Daniel (default)</option>}
              </select>
            </SettingRow>
            <SettingRow label={`Rate: ${parseFloat(settings['voice.rate'] || 0.9).toFixed(2)}`}>
              <input type="range" className="setting-range" min="0.5" max="1.8" step="0.05"
                value={settings['voice.rate'] || 0.9}
                onChange={e => handleChange('voice.rate', e.target.value)} />
            </SettingRow>
            <SettingRow label={`Pitch: ${parseFloat(settings['voice.pitch'] || 0.85).toFixed(2)}`}>
              <input type="range" className="setting-range" min="0.5" max="1.5" step="0.05"
                value={settings['voice.pitch'] || 0.85}
                onChange={e => handleChange('voice.pitch', e.target.value)} />
            </SettingRow>
            <SettingRow label={`Volume: ${parseFloat(settings['voice.volume'] || 1).toFixed(2)}`}>
              <input type="range" className="setting-range" min="0" max="1" step="0.05"
                value={settings['voice.volume'] || 1}
                onChange={e => handleChange('voice.volume', e.target.value)} />
            </SettingRow>
            <button className="setting-test-btn" onClick={handleTestVoice}>TEST VOICE</button>
          </div>

          {/* Interface */}
          <div className="settings-group">
            <div className="settings-group-title">INTERFACE</div>
            <SettingRow label="Animations">
              <ToggleSwitch
                checked={settings['ui.animations'] === true || settings['ui.animations'] === 'true'}
                onChange={v => handleChange('ui.animations', v)} />
            </SettingRow>
            <SettingRow label="Sound Effects">
              <ToggleSwitch
                checked={settings['ui.sound_fx'] === true || settings['ui.sound_fx'] === 'true'}
                onChange={v => handleChange('ui.sound_fx', v)} />
            </SettingRow>
            <SettingRow label="Startup Voice">
              <ToggleSwitch
                checked={settings['ui.startup_voice'] === true || settings['ui.startup_voice'] === 'true'}
                onChange={v => handleChange('ui.startup_voice', v)} />
            </SettingRow>
          </div>

          <button
            className={`settings-save-btn ${saving ? 'saving' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'SAVING...' : 'SAVE SETTINGS'}
          </button>
        </div>
      )}
    </motion.div>
  );
}

function SettingRow({ label, children }) {
  return (
    <div className="setting-row">
      <div className="setting-label">{label}</div>
      <div className="setting-control">{children}</div>
    </div>
  );
}

function ToggleSwitch({ checked, onChange }) {
  return (
    <button className={`toggle-switch ${checked ? 'on' : 'off'}`} onClick={() => onChange(!checked)}>
      {checked ? 'ON' : 'OFF'}
    </button>
  );
}
