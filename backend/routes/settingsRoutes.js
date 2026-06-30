'use strict';

const express = require('express');
const router = express.Router();
const settingsController = require('../controllers/settingsController');

router.get('/', settingsController.getAll);
router.get('/voice', settingsController.getVoice);
router.get('/:key', settingsController.getOne);
router.put('/', settingsController.updateMultiple);
router.put('/:key', settingsController.updateOne);
router.post('/reset', settingsController.reset);

module.exports = router;
