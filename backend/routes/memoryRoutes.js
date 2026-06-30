'use strict';

const express = require('express');
const router = express.Router();
const memoryController = require('../controllers/memoryController');

router.get('/', memoryController.getAll);
router.get('/stats', memoryController.getStats);
router.get('/search', memoryController.search);
router.get('/category/:category', memoryController.getByCategory);
router.post('/', memoryController.save);
router.delete('/:key', memoryController.remove);
router.delete('/', memoryController.clearAll);

module.exports = router;
