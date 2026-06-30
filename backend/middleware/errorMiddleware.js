'use strict';

const logger = require('../utils/logger');

function errorHandler(err, req, res, next) {
  const statusCode = err.statusCode || err.status || 500;
  const message = statusCode < 500 ? err.message : 'Internal server error.';

  logger.error(`${req.method} ${req.path} — ${statusCode}: ${err.message}`, {
    stack: err.stack,
    requestId: req.requestId,
  });

  res.status(statusCode).json({
    error: message,
    requestId: req.requestId,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
}

function notFoundHandler(req, res) {
  logger.warn(`404: ${req.method} ${req.path}`);
  res.status(404).json({
    error: `Route not found: ${req.method} ${req.path}`,
  });
}

module.exports = { errorHandler, notFoundHandler };
