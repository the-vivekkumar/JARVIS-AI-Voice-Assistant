'use strict';

const settingsService = require('../services/settingsService');

function getAll(req, res) {
  const settings = settingsService.getAllSettings();
  res.json(settings);
}

async function getVoice(req, res) {
  const voice = await settingsService.getVoiceSettings();
  res.json(voice);
}

function getOne(req, res) {
  const { key } = req.params;
  const value = settingsService.getSetting(key);
  
  if (value === null) {
    return res.status(404).json({ error: `Setting not found: ${key}` });
  }
  res.json({ key, value });
}

function updateOne(req, res, next) {
  try {
    const { key } = req.params;
    const { value } = req.body;

    if (value === undefined) {
      return res.status(400).json({ error: 'value is required.' });
    }

    const result = settingsService.updateSetting(key, value);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

function updateMultiple(req, res, next) {
  try {
    const { settings } = req.body;
    
    if (!Array.isArray(settings) || settings.length === 0) {
      return res.status(400).json({ error: 'settings array is required.' });
    }

    const results = settingsService.updateMultipleSettings(settings);
    res.json({ success: true, updated: results });
  } catch (err) {
    next(err);
  }
}

function reset(req, res) {
  settingsService.resetAllSettings();
  res.json({ success: true, message: 'All settings reset to defaults.' });
}

module.exports = { getAll, getVoice, getOne, updateOne, updateMultiple, reset };
