'use strict';

const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');

// POST /api/ai/chat — main conversation endpoint
router.post('/chat', aiController.chat);

// POST /api/ai/session — create a new session
router.post('/session', aiController.createSession);

// GET /api/ai/history/:sessionId — get conversation history
router.get('/history/:sessionId', aiController.getHistory);

// POST /api/ai/validate — validate API key
router.post('/validate', aiController.validateKey);

// DELETE /api/ai/session/:sessionId — clear session history
router.delete('/session/:sessionId', aiController.clearSession);

module.exports = router;
