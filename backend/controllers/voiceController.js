'use strict';

const settingsService = require('../services/settingsService');

async function getVoiceSettings(req, res) {
  const settings = await settingsService.getVoiceSettings();
  res.json(settings);
}

async function updateVoiceSettings(req, res, next) {
  try {
    const { rate, pitch, volume, name, language } = req.body;
    const updates = [];

    if (rate !== undefined) updates.push({ key: 'voice.rate', value: rate });
    if (pitch !== undefined) updates.push({ key: 'voice.pitch', value: pitch });
    if (volume !== undefined) updates.push({ key: 'voice.volume', value: volume });
    if (name !== undefined) updates.push({ key: 'voice.name', value: name });
    if (language !== undefined) updates.push({ key: 'voice.language', value: language });

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No voice settings provided.' });
    }

    settingsService.updateMultipleSettings(updates);
    const updated = await settingsService.getVoiceSettings();
    res.json({ success: true, settings: updated });
  } catch (err) {
    next(err);
  }
}

function testConfig(req, res) {
  res.json({
    success: true,
    message: 'Voice backend configuration is accessible.',
    webSpeechApiNote: 'Speech recognition and synthesis run in the browser via Web Speech API.',
  });
}

module.exports = { getVoiceSettings, updateVoiceSettings, testConfig };
