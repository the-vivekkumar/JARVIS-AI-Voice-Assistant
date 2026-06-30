import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'react-hot-toast';
import { useAppStore } from '../utils/store.js';
import { api } from '../utils/api.js';
import { audioManager } from '../audio/audioManager.js';

export default function MemoryPanel() {
  const { setMemoryPanelOpen } = useAppStore();
  const [memories, setMemories] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newCategory, setNewCategory] = useState('general');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    setLoading(true);
    try {
      const [memData, statsData] = await Promise.all([
        api.getMemories(),
        api.getMemoryStats(),
      ]);
      setMemories(memData.memories);
      setStats(statsData);
    } catch (err) {
      toast.error('Could not load memories: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!searchQuery.trim()) return loadMemories();
    try {
      const data = await api.searchMemories(searchQuery);
      setMemories(data.results);
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleAdd = async () => {
    if (!newKey.trim() || !newValue.trim()) {
      toast.error('Both key and value are required.');
      return;
    }
    try {
      await api.saveMemory(newKey, newValue, newCategory);
      toast.success('Memory saved, Sir.');
      audioManager.playSuccess();
      setNewKey('');
      setNewValue('');
      loadMemories();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleDelete = async (key) => {
    try {
      await api.deleteMemory(key);
      setMemories((prev) => prev.filter((m) => m.key !== key));
      toast.success('Memory deleted.');
      audioManager.playClick();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Clear ALL memories? This cannot be undone.')) return;
    try {
      await api.clearMemories();
      setMemories([]);
      toast.success('All memories cleared, Sir.');
    } catch (err) {
      toast.error(err.message);
    }
  };

  const close = () => setMemoryPanelOpen(false);

  const categoryColors = {
    personal: '#00e5ff',
    preference: '#00ff88',
    work: '#ffb020',
    goal: '#c84bff',
    habit: '#ff6644',
    fact: '#88ccff',
    general: '#aaaaaa',
  };

  return (
    <motion.div
      className="overlay-panel memory-panel"
      initial={{ opacity: 0, x: -40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      transition={{ duration: 0.3 }}
    >
      <div className="panel-header">
        <div className="panel-title">MEMORY BANK</div>
        <div className="panel-header-right">
          {stats && <span className="memory-count">{stats.total} ENTRIES</span>}
          <button className="panel-close-btn" onClick={close}>✕</button>
        </div>
      </div>

      <div className="panel-body">
        {/* Add new memory */}
        <div className="memory-add-form">
          <div className="settings-group-title">ADD MEMORY</div>
          <input
            className="memory-input"
            placeholder="Key (e.g. my_job)"
            value={newKey}
            onChange={(e) => setNewKey(e.target.value)}
          />
          <input
            className="memory-input"
            placeholder="Value (e.g. Software Engineer)"
            value={newValue}
            onChange={(e) => setNewValue(e.target.value)}
          />
          <select
            className="setting-select"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            {['general', 'personal', 'preference', 'work', 'goal', 'habit', 'fact'].map((c) => (
              <option key={c} value={c}>{c.toUpperCase()}</option>
            ))}
          </select>
          <button className="settings-save-btn" onClick={handleAdd}>
            SAVE MEMORY
          </button>
        </div>

        {/* Search */}
        <div className="memory-search-row">
          <input
            className="memory-input"
            placeholder="Search memories..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          />
          <button className="setting-test-btn" onClick={handleSearch}>SEARCH</button>
        </div>

        {/* Memory list */}
        <div className="memory-list">
          {loading ? (
            <div className="panel-loading">LOADING MEMORIES...</div>
          ) : memories.length === 0 ? (
            <div className="memory-empty">No memories stored yet, Sir.</div>
          ) : (
            <AnimatePresence>
              {memories.map((m) => (
                <motion.div
                  key={m.key}
                  className="memory-entry"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="memory-entry-top">
                    <span
                      className="memory-category-badge"
                      style={{ background: `${categoryColors[m.category] || '#aaa'}22`, color: categoryColors[m.category] || '#aaa', borderColor: categoryColors[m.category] || '#aaa' }}
                    >
                      {m.category}
                    </span>
                    <button className="memory-delete-btn" onClick={() => handleDelete(m.key)}>✕</button>
                  </div>
                  <div className="memory-key">{m.key.replace(/_/g, ' ')}</div>
                  <div className="memory-value">{m.value}</div>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>

        {memories.length > 0 && (
          <button className="memory-clear-btn" onClick={handleClearAll}>
            CLEAR ALL MEMORIES
          </button>
        )}
      </div>
    </motion.div>
  );
}
