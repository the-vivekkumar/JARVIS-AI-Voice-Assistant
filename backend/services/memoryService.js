'use strict';

const { v4: uuidv4 } = require('uuid');
const logger = require('../utils/logger');
const { getDB } = require('./database');

const CATEGORIES = {
  PREFERENCE: 'preference', PERSONAL: 'personal', WORK: 'work',
  HABIT: 'habit', GOAL: 'goal', FACT: 'fact', GENERAL: 'general',
};

function saveMemory({ key, value, category = 'general', importance = 5, source = 'user' }) {
  const db = getDB();
  if (!key || !value) throw new Error('Memory requires both key and value.');

  const id = uuidv4();
  const sanitizedKey = String(key).toLowerCase().trim().replace(/\s+/g, '_').slice(0, 100);

  try {
    // Try insert first
    db.run(
      'INSERT INTO memories (id, key, value, category, importance, source) VALUES (?, ?, ?, ?, ?, ?)',
      [id, sanitizedKey, String(value), category, importance, source]
    );
  } catch (e) {
    // Key already exists — update it
    db.run(
      'UPDATE memories SET value = ?, category = ?, importance = ?, updated_at = strftime(\'%s\',\'now\') WHERE key = ?',
      [String(value), category, importance, sanitizedKey]
    );
  }

  logger.info(`Memory saved: [${category}] ${sanitizedKey}`);
  return { id, key: sanitizedKey, value, category, importance };
}

function getAllMemories(limit = 100) {
  try {
    return getDB().all(
      'SELECT * FROM memories ORDER BY importance DESC, updated_at DESC LIMIT ?',
      [limit]
    );
  } catch (e) {
    logger.warn('getAllMemories error:', e.message);
    return [];
  }
}

function getMemoriesByCategory(category) {
  try {
    return getDB().all(
      'SELECT * FROM memories WHERE category = ? ORDER BY importance DESC',
      [category]
    );
  } catch (e) {
    logger.warn('getMemoriesByCategory error:', e.message);
    return [];
  }
}

function searchMemories(query) {
  try {
    const q = `%${query.toLowerCase()}%`;
    return getDB().all(
      'SELECT * FROM memories WHERE LOWER(key) LIKE ? OR LOWER(value) LIKE ? ORDER BY importance DESC LIMIT 20',
      [q, q]
    );
  } catch (e) {
    logger.warn('searchMemories error:', e.message);
    return [];
  }
}

function deleteMemory(key) {
  try {
    const result = getDB().run('DELETE FROM memories WHERE key = ?', [key]);
    return (result.changes || 0) > 0;
  } catch (e) {
    logger.warn('deleteMemory error:', e.message);
    return false;
  }
}

function clearAllMemories() {
  try {
    getDB().run('DELETE FROM memories');
    logger.info('All memories cleared.');
  } catch (e) {
    logger.warn('clearAllMemories error:', e.message);
  }
}

async function getFormattedMemories() {
  const memories = getAllMemories(50);
  if (!memories.length) return '';

  const byCategory = {};
  for (const m of memories) {
    if (!byCategory[m.category]) byCategory[m.category] = [];
    byCategory[m.category].push(`  - ${(m.key || '').replace(/_/g, ' ')}: ${m.value}`);
  }

  const lines = [];
  for (const [cat, items] of Object.entries(byCategory)) {
    lines.push(`[${cat.toUpperCase()}]`);
    lines.push(...items);
  }
  return lines.join('\n');
}

async function extractMemoriesFromExchange(userMessage, assistantMessage) {
  if (!userMessage) return;

  const patterns = [
    { regex: /(?:please )?remember (?:that )?(.+)/i,    category: 'general',    importance: 8 },
    { regex: /my name is (\w+)/i,                        category: 'personal',   importance: 9 },
    { regex: /i (?:work as|work in|am) (?:a |an )?(.+)/i, category: 'personal', importance: 7 },
    { regex: /i (?:like|love|enjoy|prefer) (.+)/i,       category: 'preference', importance: 6 },
    { regex: /i (?:dislike|hate|don't like) (.+)/i,      category: 'preference', importance: 6 },
    { regex: /i live in (.+)/i,                          category: 'personal',   importance: 7 },
    { regex: /i'?m working on (.+)/i,                    category: 'work',       importance: 6 },
    { regex: /my (?:goal|objective) is (.+)/i,           category: 'goal',       importance: 8 },
    { regex: /don'?t forget (?:that )?(.+)/i,            category: 'general',    importance: 8 },
  ];

  for (const { regex, category, importance } of patterns) {
    const match = userMessage.match(regex);
    if (match) {
      try {
        const value = (match[2] || match[1] || '').trim().slice(0, 200);
        if (value && value.length > 2) {
          const key = `${category}_${Date.now().toString(36)}`;
          saveMemory({ key, value, category, importance, source: 'auto_extract' });
        }
      } catch (e) {
        logger.debug('Memory extract error (non-fatal):', e.message);
      }
    }
  }
}

function getMemoryStats() {
  try {
    const db = getDB();
    const total = db.get('SELECT COUNT(*) as count FROM memories') || { count: 0 };
    const byCategory = db.all('SELECT category, COUNT(*) as count FROM memories GROUP BY category') || [];
    return {
      total: total.count,
      byCategory: byCategory.reduce((acc, r) => { acc[r.category] = r.count; return acc; }, {}),
    };
  } catch (e) {
    logger.warn('getMemoryStats error:', e.message);
    return { total: 0, byCategory: {} };
  }
}

module.exports = {
  saveMemory, getAllMemories, getMemoriesByCategory, searchMemories,
  deleteMemory, clearAllMemories, getFormattedMemories,
  extractMemoriesFromExchange, getMemoryStats, CATEGORIES,
};
