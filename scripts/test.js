#!/usr/bin/env node
'use strict';
// ─────────────────────────────────────────────────────────
//  JARVIS System Health Check — Gemini Edition
//  Run: node scripts/test.js
// ─────────────────────────────────────────────────────────

require('dotenv').config({ path: './.env' });

const http = require('http');

const GREEN = '\x1b[32m';
const RED   = '\x1b[31m';
const CYAN  = '\x1b[36m';
const AMBER = '\x1b[33m';
const RESET = '\x1b[0m';

const ok   = (m) => console.log(`${GREEN}  ✔  ${m}${RESET}`);
const fail = (m) => console.log(`${RED}  ✖  ${m}${RESET}`);
const info = (m) => console.log(`${CYAN}  →  ${m}${RESET}`);
const warn = (m) => console.log(`${AMBER}  ⚠  ${m}${RESET}`);

function get(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, { timeout: 5000 }, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve({ status: res.statusCode, body: data }));
    });
    req.on('error',   reject);
    req.on('timeout', () => { req.destroy(); reject(new Error('timeout')); });
  });
}

async function runChecks() {
  console.log(`\n${CYAN}━━━  J.A.R.V.I.S Health Check (Gemini Edition)  ━━━${RESET}\n`);

  let passed = 0, failed = 0;

  // 1. Env
  info('Checking environment...');
  if (process.env.GEMINI_API_KEY && !process.env.GEMINI_API_KEY.includes('PASTE')) {
    ok(`GEMINI_API_KEY is set (${process.env.GEMINI_API_KEY.slice(0, 8)}...)`);
    ok(`GEMINI_MODEL: ${process.env.GEMINI_MODEL || 'gemini-1.5-flash (default)'}`);
    passed++;
  } else {
    fail('GEMINI_API_KEY not configured in .env');
    warn('Get your free key from https://aistudio.google.com/apikey');
    failed++;
  }

  // 2. Backend health
  info('Checking backend...');
  try {
    const res = await get('http://127.0.0.1:5000/health');
    if (res.status === 200) {
      ok(`Backend online`);
      passed++;
    } else {
      fail(`Backend returned ${res.status}`);
      failed++;
    }
  } catch (e) {
    fail(`Backend unreachable: ${e.message}`);
    warn('Start it: cd backend && node server.js');
    failed++;
  }

  // 3. Frontend
  info('Checking frontend dev server...');
  try {
    const res = await get('http://127.0.0.1:5173');
    if (res.status === 200) { ok('Frontend online'); passed++; }
    else { warn(`Frontend returned ${res.status}`); }
  } catch (e) {
    fail(`Frontend unreachable: ${e.message}`);
    warn('Start it: cd frontend && npm run dev');
    failed++;
  }

  // 4. Gemini key validation
  info('Validating Gemini API key...');
  try {
    const res  = await get('http://127.0.0.1:5000/api/ai/validate');
    const body = JSON.parse(res.body);
    if (body.valid) {
      ok(`Gemini key valid — model: ${body.model}`);
      passed++;
    } else {
      fail(`Gemini key invalid: ${body.error}`);
      failed++;
    }
  } catch (e) {
    fail(`Validation check failed: ${e.message}`);
    failed++;
  }

  console.log('');
  console.log(`${CYAN}━━━  Results: ${passed} passed, ${failed} failed  ━━━${RESET}\n`);
  if (failed === 0) {
    console.log(`${GREEN}  All systems go. JARVIS is ready, Sir.${RESET}\n`);
  } else {
    console.log(`${AMBER}  Some checks failed. See above for details.${RESET}\n`);
  }
}

runChecks().catch(console.error);
