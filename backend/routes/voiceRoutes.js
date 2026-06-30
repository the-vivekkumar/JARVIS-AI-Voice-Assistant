'use strict';

const express = require('express');
const router = express.Router();
const voiceController = require('../controllers/voiceController');

router.get('/settings', voiceController.getVoiceSettings);
router.post('/settings', voiceController.updateVoiceSettings);
router.get('/test', voiceController.testConfig);

module.exports = router;
