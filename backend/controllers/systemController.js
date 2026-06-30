'use strict';

const systemService = require('../services/systemService');

function getInfo(req, res) {
  const info = systemService.getSystemInfo();
  res.json(info);
}

function getStats(req, res) {
  const stats = systemService.getOverallStats();
  res.json(stats);
}

function getSessionStats(req, res) {
  const { sessionId } = req.params;
  const stats = systemService.getSessionStats(sessionId);

  if (!stats) {
    return res.status(404).json({ error: 'Session not found.' });
  }
  res.json(stats);
}

module.exports = { getInfo, getStats, getSessionStats };
