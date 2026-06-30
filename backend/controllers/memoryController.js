'use strict';

const memoryService = require('../services/memoryService');
const logger = require('../utils/logger');

function getAll(req, res) {
  const limit = parseInt(req.query.limit) || 100;
  const memories = memoryService.getAllMemories(limit);
  res.json({ memories, count: memories.length });
}

function getStats(req, res) {
  const stats = memoryService.getMemoryStats();
  res.json(stats);
}

function search(req, res) {
  const { q } = req.query;
  if (!q) return res.status(400).json({ error: 'Query parameter q is required.' });

  const results = memoryService.searchMemories(q);
  res.json({ results, count: results.length });
}

function getByCategory(req, res) {
  const { category } = req.params;
  const memories = memoryService.getMemoriesByCategory(category);
  res.json({ memories, count: memories.length });
}

function save(req, res, next) {
  try {
    const { key, value, category, importance, source } = req.body;

    if (!key || !value) {
      return res.status(400).json({ error: 'key and value are required.' });
    }

    const memory = memoryService.saveMemory({
      key, value, category, importance, source,
    });

    res.json({ success: true, memory });
  } catch (err) {
    next(err);
  }
}

function remove(req, res) {
  const { key } = req.params;
  const deleted = memoryService.deleteMemory(key);

  if (!deleted) {
    return res.status(404).json({ error: `Memory not found: ${key}` });
  }
  res.json({ success: true, message: `Memory '${key}' deleted.` });
}

function clearAll(req, res) {
  memoryService.clearAllMemories();
  res.json({ success: true, message: 'All memories cleared.' });
}

module.exports = { getAll, getStats, search, getByCategory, save, remove, clearAll };
