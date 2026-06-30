'use strict';

const aiService    = require('../services/aiService');
const systemService = require('../services/systemService');
const logger       = require('../utils/logger');

// ─────────────────────────────────────────────────────────
//  POST /api/ai/chat
// ─────────────────────────────────────────────────────────
async function chat(req, res, next) {
  const requestId = req.requestId || 'unknown';

  try {
    const { message, sessionId, contextMessages = [] } = req.body;

    logger.info(`[${requestId}] CHAT REQUEST`);
    logger.info(`[${requestId}]   sessionId:  ${sessionId || 'MISSING'}`);
    logger.info(`[${requestId}]   message:    "${(message || '').slice(0, 80)}"`);
    logger.info(`[${requestId}]   context:    ${contextMessages.length} messages`);
    logger.info(`[${requestId}]   GEMINI KEY: ${process.env.GEMINI_API_KEY ? 'SET' : 'MISSING'}`);

    // Validation
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required.' });
    }
    if (!sessionId) {
      return res.status(400).json({ error: 'sessionId is required.' });
    }
    if (message.length > 4000) {
      return res.status(400).json({ error: 'Message too long (max 4000 chars).' });
    }

    // API key check — return helpful error, don't crash
    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('PASTE')) {
      logger.error(`[${requestId}] GEMINI_API_KEY not configured`);
      return res.status(503).json({
        error: 'GEMINI_API_KEY not configured. Edit .env and add your Google AI Studio key from https://aistudio.google.com/apikey',
        code: 'API_KEY_MISSING',
      });
    }

    systemService.logEvent('chat_message', sessionId, { messageLength: message.length });

    logger.info(`[${requestId}] Calling Gemini API...`);
    const result = await aiService.sendMessage(sessionId, message.trim(), contextMessages);

    logger.info(`[${requestId}] ✔ Response — ${result.elapsedMs}ms, ${result.tokensUsed} tokens`);
    logger.info(`[${requestId}]   Preview: "${result.message.slice(0, 80)}"`);

    res.json({
      success: true,
      response: result.message,
      tokensUsed: result.tokensUsed,
      elapsedMs:  result.elapsedMs,
      model:      result.model,
      requestId,
    });

  } catch (err) {
    logger.error(`[${requestId}] CHAT ERROR: ${err.message}`);

    // Translate Gemini API errors into readable messages
    if (err.message?.includes('API_KEY_INVALID') || err.message?.includes('400 Bad Request')) {
      return res.status(401).json({
        error: 'Invalid Gemini API key. Get your key from https://aistudio.google.com/apikey',
        code: 'AUTH_FAILED',
        requestId,
      });
    }
    if (err.message?.includes('403')) {
      return res.status(403).json({
        error: 'Gemini API key does not have permission. Check your Google AI Studio settings.',
        code: 'FORBIDDEN',
        requestId,
      });
    }
    if (err.message?.includes('429') || err.message?.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'Gemini rate limit reached. Please wait a moment, Sir.',
        code: 'RATE_LIMITED',
        requestId,
      });
    }
    if (err.message?.includes('503') || err.message?.includes('overloaded')) {
      return res.status(503).json({
        error: 'Gemini API is temporarily unavailable. Retrying momentarily.',
        code: 'OVERLOADED',
        requestId,
      });
    }
    if (err.message?.includes('ECONNREFUSED') || err.message?.includes('ENOTFOUND')) {
      return res.status(503).json({
        error: 'Cannot reach Google AI. Check your internet connection.',
        code: 'NETWORK_ERROR',
        requestId,
      });
    }

    next(err);
  }
}

// ─────────────────────────────────────────────────────────
//  POST /api/ai/session
// ─────────────────────────────────────────────────────────
function createSession(req, res) {
  try {
    const sessionId = aiService.createSession();
    logger.info(`Session created: ${sessionId}`);
    systemService.logEvent('session_created', sessionId);
    res.json({ sessionId });
  } catch (err) {
    logger.error('Session creation error:', err.message);
    res.status(500).json({ error: 'Failed to create session: ' + err.message });
  }
}

// ─────────────────────────────────────────────────────────
//  GET /api/ai/history/:sessionId
// ─────────────────────────────────────────────────────────
function getHistory(req, res) {
  const { sessionId } = req.params;
  const limit  = parseInt(req.query.limit) || 30;
  const history = aiService.getSessionHistory(sessionId, limit);
  res.json({ sessionId, messages: history, count: history.length });
}

// ─────────────────────────────────────────────────────────
//  POST /api/ai/validate
// ─────────────────────────────────────────────────────────
async function validateKey(req, res) {
  logger.info('API key validation requested');
  const result = await aiService.validateApiKey();
  logger.info(`Gemini key valid: ${result.valid}`);
  res.json(result);
}

// ─────────────────────────────────────────────────────────
//  DELETE /api/ai/session/:sessionId
// ─────────────────────────────────────────────────────────
function clearSession(req, res) {
  try {
    const { sessionId } = req.params;
    const db = require('../services/database').getDB();
    db.run('DELETE FROM conversations WHERE session_id = ?', [sessionId]);
    logger.info(`Session cleared: ${sessionId}`);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

module.exports = { chat, createSession, getHistory, validateKey, clearSession };
