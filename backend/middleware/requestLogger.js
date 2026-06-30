'use strict';

const logger = require('../utils/logger');

function requestLogger(req, res, next) {
  const start = Date.now();
  const requestId = req.requestId;

  res.on('finish', () => {
    const elapsed = Date.now() - start;
    const level = res.statusCode >= 500 ? 'error'
                : res.statusCode >= 400 ? 'warn'
                : 'debug';

    logger[level](`${req.method} ${req.path} ${res.statusCode} ${elapsed}ms`, {
      requestId,
      ip: req.ip,
    });
  });

  next();
}

module.exports = requestLogger;
