'use strict';

const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'J.A.R.V.I.S Backend',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

router.get('/ping', (req, res) => {
  res.send('pong');
});

module.exports = router;
