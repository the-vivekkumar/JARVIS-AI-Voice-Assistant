'use strict';

const { v4: uuidv4 } = require('uuid');

// Attach a unique request ID to every request
function securityHeaders(req, res, next) {
  req.requestId = uuidv4();
  
  // Security headers
  res.setHeader('X-Request-ID', req.requestId);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'no-referrer');
  
  // Remove identifying headers
  res.removeHeader('X-Powered-By');
  res.setHeader('Server', 'J.A.R.V.I.S');

  next();
}

module.exports = { securityHeaders };
