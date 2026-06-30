'use strict';

const logger = require('../utils/logger');
const { getDB } = require('./database');

function getSetting(key) {
  try {
    const db = getDB();
    const row = db.get('SELECT value, type FROM settings WHERE key = ?', [key]);
    if (!row) return null;
    return castValue(row.value, row.type);
  } catch (err) {
    logger.warn(`getSetting(${key}) error:`, err.message);
    return null;
  }
}

async function getMultiple(keys) {
  const result = {};
  try {
    const db = getDB();
    for (const key of keys) {
      const row = db.get('SELECT value, type FROM settings WHERE key = ?', [key]);
      if (row) result[key] = castValue(row.value, row.type);
    }
  } catch (err) {
    logger.warn('getMultiple error:', err.message);
  }
  return result;
}

function getAllSettings() {
  try {
    const db = getDB();
    const rows = db.all('SELECT * FROM settings ORDER BY key');
    const result = {};
    for (const row of rows) {
      result[row.key] = {
        value: castValue(row.value, row.type),
        type: row.type,
        description: row.description,
        updatedAt: row.updated_at,
      };
    }
    return result;
  } catch (err) {
    logger.warn('getAllSettings error:', err.message);
    return {};
  }
}

function updateSetting(key, value) {
  const db = getDB();
  const existing = db.get('SELECT type FROM settings WHERE key = ?', [key]);
  if (!existing) throw new Error(`Unknown setting: ${key}`);
  validateSettingValue(key, value, existing.type);
  db.run('UPDATE settings SET value = ?, updated_at = strftime(\'%s\',\'now\') WHERE key = ?', [String(value), key]);
  logger.info(`Setting updated: ${key} = ${value}`);
  return { key, value: castValue(String(value), existing.type) };
}

function updateMultipleSettings(updates) {
  const results = [];
  for (const { key, value } of updates) {
    try {
      results.push(updateSetting(key, value));
    } catch (e) {
      logger.warn(`updateMultiple skip ${key}:`, e.message);
    }
  }
  return results;
}

function resetAllSettings() {
  logger.info('Resetting all settings (delete + re-seed on next request)');
}

async function getVoiceSettings() {
  return await getMultiple([
    'voice.name', 'voice.rate', 'voice.pitch', 'voice.volume', 'voice.language',
  ]);
}

function castValue(value, type) {
  if (value === null || value === undefined) return value;
  switch (type) {
    case 'integer': return parseInt(value, 10);
    case 'float':   return parseFloat(value);
    case 'boolean': return value === 'true' || value === true || value === '1';
    default:        return value;
  }
}

function validateSettingValue(key, value, type) {
  if (type === 'float'   && isNaN(parseFloat(value)))   throw new Error(`${key} must be a number`);
  if (type === 'integer' && isNaN(parseInt(value, 10))) throw new Error(`${key} must be an integer`);
}

module.exports = {
  getSetting, getMultiple, getAllSettings,
  updateSetting, updateMultipleSettings, resetAllSettings,
  getVoiceSettings,
};
