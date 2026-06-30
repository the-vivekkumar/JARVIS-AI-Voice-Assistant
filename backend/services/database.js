'use strict';

const initSqlJs = require('sql.js');
const path = require('path');
const fs   = require('fs');
const logger = require('../utils/logger');

const DB_PATH = process.env.DB_PATH
  ? path.resolve(__dirname, '../../', process.env.DB_PATH.replace('./', ''))
  : path.join(__dirname, '../data/jarvis.db');

let db         = null;
let sqlJs      = null;
let saveInterval = null;

function persistDB() {
  if (!db) return;
  try {
    const data   = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    logger.error('DB persist error:', err.message);
  }
}

async function initDatabase() {
  const dataDir = path.dirname(DB_PATH);
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  sqlJs = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    db = new sqlJs.Database(fs.readFileSync(DB_PATH));
    logger.info('Existing database loaded from disk.');
  } else {
    db = new sqlJs.Database();
    logger.info('New database created.');
  }

  createTables();
  seedDefaultSettings();

  saveInterval = setInterval(persistDB, 30000);
  process.on('exit',   persistDB);
  process.on('SIGINT',  () => { persistDB(); process.exit(0); });
  process.on('SIGTERM', () => { persistDB(); process.exit(0); });

  logger.info(`Database ready at: ${DB_PATH}`);
  return db;
}

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      session_id TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      timestamp INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      tokens_used INTEGER DEFAULT 0,
      metadata TEXT DEFAULT '{}'
    );
    CREATE INDEX IF NOT EXISTS idx_conv_session ON conversations(session_id, timestamp);

    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL DEFAULT 'general',
      key TEXT NOT NULL UNIQUE,
      value TEXT NOT NULL,
      importance INTEGER NOT NULL DEFAULT 5,
      source TEXT DEFAULT 'conversation',
      created_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );
    CREATE INDEX IF NOT EXISTS idx_mem_cat ON memories(category, importance);

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'string',
      description TEXT,
      updated_at INTEGER NOT NULL DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      started_at INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      ended_at INTEGER,
      exchange_count INTEGER DEFAULT 0,
      total_tokens INTEGER DEFAULT 0,
      metadata TEXT DEFAULT '{}'
    );

    CREATE TABLE IF NOT EXISTS analytics (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      session_id TEXT,
      timestamp INTEGER NOT NULL DEFAULT (strftime('%s','now')),
      data TEXT DEFAULT '{}'
    );
  `);
  logger.info('Database tables ready.');
}

function seedDefaultSettings() {
  const defaults = [
    ['voice.name',        process.env.VOICE_NAME    || 'Daniel',            'string',  'TTS voice name'],
    ['voice.rate',        process.env.VOICE_RATE    || '0.90',              'float',   'Speech rate'],
    ['voice.pitch',       process.env.VOICE_PITCH   || '0.85',              'float',   'Speech pitch'],
    ['voice.volume',      process.env.VOICE_VOLUME  || '1.0',               'float',   'Speech volume'],
    ['voice.language',    process.env.VOICE_LANGUAGE|| 'en-US',             'string',  'Recognition language'],
    ['ai.model',          process.env.GEMINI_MODEL  || 'gemini-2.5-flash',  'string',  'Gemini model'],
    ['ai.max_tokens',     '600',                                             'integer', 'Max tokens'],
    ['ai.temperature',    '0.9',                                             'float',   'Temperature'],
    ['ui.animations',     'true',                                            'boolean', 'Enable animations'],
    ['ui.sound_fx',       'true',                                            'boolean', 'Enable sound effects'],
    ['ui.startup_voice',  'true',                                            'boolean', 'Startup voice'],
    ['ui.theme',          'cyan',                                            'string',  'Interface theme'],
    ['memory.persistence','true',                                            'boolean', 'Persist memory'],
    ['memory.max_entries','100',                                             'integer', 'Max memory entries'],
    ['wake_word.enabled', 'true',                                            'boolean', 'Wake word'],
    ['wake_word.phrase',  'jarvis',                                          'string',  'Wake word phrase'],
    ['user.name',         'Sir',                                             'string',  'Address'],
    ['jarvis.personality','default',                                         'string',  'Personality mode'],
  ];

  const stmt = db.prepare('INSERT OR IGNORE INTO settings (key, value, type, description) VALUES (?, ?, ?, ?)');
  for (const row of defaults) stmt.run(row);
  stmt.free();
  persistDB();
}

// ─────────────────────────────────────────────────────────
//  sql.js wrapper — mimics better-sqlite3 synchronous API
// ─────────────────────────────────────────────────────────
function getDB() {
  if (!db) throw new Error('Database not initialized. Call initDatabase() first.');

  return {
    run: (sql, params = []) => {
      const stmt = db.prepare(sql);
      stmt.run(Array.isArray(params) ? params : Object.values(params));
      stmt.free();
      persistDB();
      return { changes: db.getRowsModified() };
    },

    get: (sql, params = []) => {
      const stmt   = db.prepare(sql);
      const result = stmt.getAsObject(Array.isArray(params) ? params : Object.values(params));
      stmt.free();
      if (!result || Object.keys(result).length === 0) return undefined;
      return result;
    },

    all: (sql, params = []) => {
      const stmt = db.prepare(sql);
      const p    = Array.isArray(params) ? params : Object.values(params);
      if (p.length > 0) stmt.bind(p);
      const rows = [];
      while (stmt.step()) rows.push(stmt.getAsObject());
      stmt.free();
      return rows;
    },

    exec: (sql) => {
      db.run(sql);
      persistDB();
    },

    prepare: (sql) => {
      const stmt = db.prepare(sql);
      return {
        run: (...args) => {
          const params = args.length === 1 && typeof args[0] === 'object' && !Array.isArray(args[0])
            ? Object.values(args[0]) : args.flat();
          stmt.run(params);
          stmt.free();
          persistDB();
          return { changes: db.getRowsModified() };
        },
        get: (...args) => {
          const params = args.length === 1 && typeof args[0] === 'object' && !Array.isArray(args[0])
            ? Object.values(args[0]) : args.flat();
          const result = stmt.getAsObject(params);
          stmt.free();
          if (!result || Object.keys(result).length === 0) return undefined;
          return result;
        },
        all: (...args) => {
          const params = args.length === 1 && typeof args[0] === 'object' && !Array.isArray(args[0])
            ? Object.values(args[0]) : args.flat();
          if (params.length > 0) stmt.bind(params);
          const rows = [];
          while (stmt.step()) rows.push(stmt.getAsObject());
          stmt.free();
          return rows;
        },
        free: () => { try { stmt.free(); } catch (e) {} },
      };
    },

    transaction: (fn) => fn,
    pragma:      ()   => {},
  };
}

module.exports = { initDatabase, getDB };
