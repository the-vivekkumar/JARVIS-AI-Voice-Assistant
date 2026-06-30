'use strict';

// ─────────────────────────────────────────────────────────
//  J.A.R.V.I.S Backend Server — Gemini Edition
// ─────────────────────────────────────────────────────────

const path = require('path');
const fs   = require('fs');

// Load .env from multiple possible locations
const envPaths = [
  path.join(__dirname, '../.env'),
  path.join(__dirname, '.env'),
  path.join(process.cwd(), '.env'),
];
for (const p of envPaths) {
  if (fs.existsSync(p)) {
    require('dotenv').config({ path: p });
    console.log(`[JARVIS] Loaded .env from: ${p}`);
    break;
  }
}

const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const compression = require('compression');
const morgan     = require('morgan');

const logger         = require('./utils/logger');
const { initDatabase } = require('./services/database');
const { errorHandler, notFoundHandler } = require('./middleware/errorMiddleware');
const { rateLimiter }  = require('./middleware/rateLimiter');
const { securityHeaders } = require('./middleware/security');
const requestLogger  = require('./middleware/requestLogger');

const aiRoutes       = require('./routes/aiRoutes');
const memoryRoutes   = require('./routes/memoryRoutes');
const settingsRoutes = require('./routes/settingsRoutes');
const systemRoutes   = require('./routes/systemRoutes');
const voiceRoutes    = require('./routes/voiceRoutes');
const healthRoutes   = require('./routes/healthRoutes');

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Security ──
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false }));
app.use(securityHeaders);

// ── CORS — allow all origins for local personal use ──
app.use(cors({ origin: true, credentials: true, methods: ['GET','POST','PUT','DELETE','OPTIONS'] }));
app.options('*', cors());

// ── Body & compression ──
app.use(compression());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ──
app.use(morgan('dev'));
app.use(requestLogger);

// ── Rate limiting ──
app.use('/api/ai', rateLimiter.ai);
app.use('/api/',   rateLimiter.general);

// ── Routes ──
app.use('/health',        healthRoutes);
app.use('/api/ai',        aiRoutes);
app.use('/api/memory',    memoryRoutes);
app.use('/api/settings',  settingsRoutes);
app.use('/api/system',    systemRoutes);
app.use('/api/voice',     voiceRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// ─────────────────────────────────────────────────────────
//  Startup
// ─────────────────────────────────────────────────────────
async function startServer() {
  try {
    logger.info('═══════════════════════════════════════════════');
    logger.info('  J.A.R.V.I.S Backend — Gemini Edition');
    logger.info('═══════════════════════════════════════════════');
    logger.info(`NODE_ENV:           ${process.env.NODE_ENV || 'not set'}`);
    logger.info(`PORT:               ${PORT}`);
    logger.info(`GEMINI_API_KEY set: ${!!process.env.GEMINI_API_KEY}`);
    logger.info(`GEMINI_MODEL:       ${process.env.GEMINI_MODEL || 'gemini-2.5-flash (default)'}`);

    if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY.includes('PASTE')) {
      logger.warn('⚠  GEMINI_API_KEY not configured!');
      logger.warn('   Edit .env and paste your key from https://aistudio.google.com/apikey');
      logger.warn('   Server will start but AI responses will fail until key is set.');
    } else {
      logger.info('✔  Gemini API key configured.');
    }

    await initDatabase();
    logger.info('✔  Database online.');

    // Seed Gemini model name into settings DB
    const settingsService = require('./services/settingsService');
    try {
      settingsService.updateSetting('ai.model', process.env.GEMINI_MODEL || 'gemini-2.5-flash');
    } catch (e) { /* ignore if already set */ }

    const server = app.listen(PORT, '0.0.0.0', () => {
      logger.info('═══════════════════════════════════════════════');
      logger.info(`✔  JARVIS Backend online → http://127.0.0.1:${PORT}`);
      logger.info(`✔  Health check        → http://127.0.0.1:${PORT}/health`);
      logger.info('═══════════════════════════════════════════════');
    });

    process.on('SIGTERM', () => gracefulShutdown(server));
    process.on('SIGINT',  () => gracefulShutdown(server));

  } catch (err) {
    logger.error('Fatal startup error:', err.message);
    logger.error(err.stack);
    process.exit(1);
  }
}

function gracefulShutdown(server) {
  logger.info('Shutting down...');
  server.close(() => {
    logger.info('JARVIS backend offline. Goodbye, Sir.');
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000);
}

startServer();
module.exports = app;
