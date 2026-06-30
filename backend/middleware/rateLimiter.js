'use strict';

const rateLimit = require('express-rate-limit');
const logger = require('../utils/logger');

const rateLimiter = {
  // AI chat endpoint — more restrictive
  ai: rateLimit({
    windowMs: 60 * 1000, // 1 minute window
    max: 60,             // 60 requests per minute (1 per second average)
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res) => {
      logger.warn(`Rate limit hit: ${req.ip} on ${req.path}`);
      res.status(429).json({
        error: 'Too many requests. Please slow down, Sir.',
        retryAfter: Math.ceil(req.rateLimit.resetTime / 1000),
      });
    },
    skip: (req) => {
      // Skip rate limiting from localhost (Electron app)
      return req.ip === '127.0.0.1' || req.ip === '::1';
    },
  }),

  // General API endpoints — more lenient
  general: rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
    skip: (req) => req.ip === '127.0.0.1' || req.ip === '::1',
  }),
};

module.exports = { rateLimiter };
