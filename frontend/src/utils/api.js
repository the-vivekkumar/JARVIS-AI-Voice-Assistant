// ─────────────────────────────────────────────────────────
//  JARVIS API Client — with full request/response logging
// ─────────────────────────────────────────────────────────

import axios from 'axios';

// Vite injects VITE_ vars at build time from frontend/.env
// Fallback chain: env var → proxy (if using vite dev server) → direct
const BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

console.log('[JARVIS API] Base URL:', BASE_URL);

const client = axios.create({
  baseURL: BASE_URL,
  timeout: 90000,   // 90s — Claude can take a while
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  withCredentials: false,
});

// ─── Request interceptor — log every outbound request ───
client.interceptors.request.use(
  (config) => {
    config.headers['X-Request-Time'] = Date.now();
    const fullUrl = `${config.baseURL}${config.url}`;
    console.log(`[JARVIS API] → ${config.method?.toUpperCase()} ${fullUrl}`);
    if (config.data) {
      const preview = JSON.stringify(config.data).slice(0, 200);
      console.log(`[JARVIS API]   Body: ${preview}`);
    }
    return config;
  },
  (error) => {
    console.error('[JARVIS API] Request setup error:', error);
    return Promise.reject(error);
  }
);

// ─── Response interceptor — log every response ───
client.interceptors.response.use(
  (response) => {
    const elapsed = Date.now() - (response.config.headers['X-Request-Time'] || Date.now());
    console.log(`[JARVIS API] ← ${response.status} ${response.config.url} (${elapsed}ms)`);
    if (response.data?.response) {
      console.log(`[JARVIS API]   AI response: "${response.data.response.slice(0, 120)}"`);
    }
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || 'unknown';
    const msg = error.response?.data?.error || error.message || 'Network error';

    console.error(`[JARVIS API] ✖ ${status || 'ERR'} ${url}: ${msg}`);

    if (!error.response) {
      console.error('[JARVIS API] No response — backend may be offline or CORS is blocking');
      console.error('[JARVIS API] Check: is the backend running on port 5000?');
    }

    return Promise.reject(new Error(msg));
  }
);

// ─────────────────────────────────────────────────────────
//  API Methods
// ─────────────────────────────────────────────────────────
export const api = {
  // Health
  health: () => client.get('/health'),

  // AI
  createSession: () => client.post('/api/ai/session'),

  chat: (sessionId, message, contextMessages = []) => {
    console.log(`[JARVIS API] chat() called — sessionId: ${sessionId}, msg: "${message.slice(0,60)}"`);
    if (!sessionId) {
      console.error('[JARVIS API] chat() called with null sessionId!');
      return Promise.reject(new Error('No session ID — backend may still be initializing.'));
    }
    return client.post('/api/ai/chat', { sessionId, message, contextMessages });
  },

  getHistory:   (sessionId, limit = 30) => client.get(`/api/ai/history/${sessionId}?limit=${limit}`),
  clearSession: (sessionId) => client.delete(`/api/ai/session/${sessionId}`),
  validateApiKey: () => client.post('/api/ai/validate'),

  // Memory
  getMemories:  (limit = 100) => client.get(`/api/memory?limit=${limit}`),
  saveMemory:   (key, value, category = 'general', importance = 5) =>
                  client.post('/api/memory', { key, value, category, importance }),
  deleteMemory: (key) => client.delete(`/api/memory/${encodeURIComponent(key)}`),
  clearMemories: () => client.delete('/api/memory'),
  searchMemories: (query) => client.get(`/api/memory/search?q=${encodeURIComponent(query)}`),
  getMemoryStats: () => client.get('/api/memory/stats'),

  // Settings
  getSettings:    () => client.get('/api/settings'),
  updateSettings: (settingsArray) => client.put('/api/settings', { settings: settingsArray }),
  updateSetting:  (key, value) => client.put(`/api/settings/${encodeURIComponent(key)}`, { value }),
  getVoiceSettings: () => client.get('/api/settings/voice'),
  resetSettings:  () => client.post('/api/settings/reset'),

  // System
  getSystemInfo:  () => client.get('/api/system/info'),
  getSystemStats: () => client.get('/api/system/stats'),
};

export default api;
