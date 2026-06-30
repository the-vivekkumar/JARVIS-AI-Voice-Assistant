'use strict';

const os = require('os');
const { getDB } = require('./database');
const logger = require('../utils/logger');

const startTime = Date.now();

function getSystemInfo() {
  const uptime   = Math.floor((Date.now() - startTime) / 1000);
  const memTotal = os.totalmem();
  const memFree  = os.freemem();
  const memUsed  = memTotal - memFree;
  const cpus     = os.cpus();

  return {
    uptime,
    uptimeFormatted: formatUptime(uptime),
    platform:    os.platform(),
    arch:        os.arch(),
    nodeVersion: process.version,
    memory: {
      total:       formatBytes(memTotal),
      used:        formatBytes(memUsed),
      free:        formatBytes(memFree),
      usedPercent: ((memUsed / memTotal) * 100).toFixed(1),
    },
    cpu: {
      model: cpus[0]?.model || 'Unknown',
      cores: cpus.length,
      load:  os.loadavg()[0].toFixed(2),
    },
    jarvis: {
      version:     '1.0.0',
      startTime:   new Date(startTime).toISOString(),
      environment: process.env.NODE_ENV,
    },
  };
}

function getSessionStats(sessionId) {
  try {
    const db = getDB();
    const session = db.get('SELECT * FROM sessions WHERE id = ?', [sessionId]);
    if (!session) return null;
    const messageCount = db.get('SELECT COUNT(*) as count FROM conversations WHERE session_id = ?', [sessionId]);
    return {
      sessionId,
      startedAt:     new Date((session.started_at || 0) * 1000).toISOString(),
      exchangeCount: session.exchange_count,
      totalTokens:   session.total_tokens,
      messageCount:  messageCount?.count || 0,
    };
  } catch (e) {
    logger.warn('getSessionStats error:', e.message);
    return null;
  }
}

function getOverallStats() {
  try {
    const db = getDB();
    const sessions  = db.get('SELECT COUNT(*) as count FROM sessions')      || { count: 0 };
    const messages  = db.get('SELECT COUNT(*) as count FROM conversations')  || { count: 0 };
    const tokens    = db.get('SELECT SUM(total_tokens) as total FROM sessions') || { total: 0 };
    const memories  = db.get('SELECT COUNT(*) as count FROM memories')       || { count: 0 };
    return {
      totalSessions:  sessions.count,
      totalMessages:  messages.count,
      totalTokens:    tokens.total || 0,
      totalMemories:  memories.count,
    };
  } catch (e) {
    logger.warn('getOverallStats error:', e.message);
    return { totalSessions: 0, totalMessages: 0, totalTokens: 0, totalMemories: 0 };
  }
}

function logEvent(eventType, sessionId = null, data = {}) {
  try {
    getDB().run(
      'INSERT INTO analytics (event_type, session_id, data) VALUES (?, ?, ?)',
      [eventType, sessionId, JSON.stringify(data)]
    );
  } catch (e) {
    logger.debug('Analytics log error (non-fatal):', e.message);
  }
}

function formatUptime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

function formatBytes(bytes) {
  if (bytes < 1024)               return bytes + ' B';
  if (bytes < 1024 * 1024)        return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1024 * 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  return (bytes / (1024 * 1024 * 1024)).toFixed(2) + ' GB';
}

module.exports = { getSystemInfo, getSessionStats, getOverallStats, logEvent };
