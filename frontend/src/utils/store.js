import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
  // ─── App phase ───
  phase: 'startup',
  setPhase: (phase) => set({ phase }),

  // ─── Backend ───
  backendOnline: false,
  setBackendOnline: (status) => set({ backendOnline: status }),

  // ─── Session ───
  sessionId: null,
  exchangeCount: 0,
  sessionStart: Date.now(),
  initSession: (sessionId) => {
    console.log('[Store] Session initialized:', sessionId);
    set({ sessionId, sessionStart: Date.now() });
  },
  incrementExchanges: () => set((s) => ({ exchangeCount: s.exchangeCount + 1 })),

  // ─── Voice / Listening state ───
  isListening:  false,
  isSpeaking:   false,
  isProcessing: false,
  setListening:  (v) => set({ isListening: v }),
  setSpeaking:   (v) => set({ isSpeaking: v }),
  setProcessing: (v) => set({ isProcessing: v }),

  // ─── Status text ───
  statusText: 'AWAITING YOUR COMMAND, SIR',
  setStatusText: (text) => set({ statusText: text }),

  // ─── Conversation context sent to API ───
  conversationMessages: [],
  addMessage: (role, content) => {
    console.log(`[Store] addMessage — role:${role} content:"${content.slice(0, 60)}"`);
    set((s) => ({
      conversationMessages: [
        ...s.conversationMessages.slice(-28),
        { role, content },
      ],
    }));
  },
  clearConversation: () => set({ conversationMessages: [] }),

  // ─── Visible transcript ───
  transcript: [],
  addTranscript: (role, text) =>
    set((s) => ({
      transcript: [...s.transcript.slice(-8), { role, text, id: Date.now() + Math.random() }],
    })),
  clearTranscript: () => set({ transcript: [] }),

  // ─── Settings cache ───
  settings: {},
  setSettings:   (settings)       => set({ settings }),
  updateSetting: (key, value)     =>
    set((s) => ({ settings: { ...s.settings, [key]: { ...s.settings[key], value } } })),

  // ─── UI panel state ───
  settingsPanelOpen: false,
  memoryPanelOpen:   false,
  setSettingsPanelOpen: (v) => set({ settingsPanelOpen: v }),
  setMemoryPanelOpen:   (v) => set({ memoryPanelOpen: v }),

  // ─── System stats (HUD display) ───
  systemStats: {
    cpu: '08.2',
    memory: '3.84',
    network: 'SECURED',
    uptime: '00:00',
  },
  updateSystemStats: (stats) =>
    set((s) => ({ systemStats: { ...s.systemStats, ...stats } })),
}));
