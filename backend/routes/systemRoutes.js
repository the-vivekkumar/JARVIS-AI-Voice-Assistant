'use strict';

const express = require('express');
const router = express.Router();
const systemController = require('../controllers/systemController');

router.get('/info', systemController.getInfo);
router.get('/stats', systemController.getStats);
router.get('/session/:sessionId', systemController.getSessionStats);

module.exports = router;
