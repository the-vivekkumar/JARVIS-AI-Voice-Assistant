#!/usr/bin/env node
'use strict';

const { execSync } = require('child_process');
const fs   = require('fs');
const path = require('path');

const ROOT  = path.join(__dirname, '..');
const CYAN  = '\x1b[36m';
const GREEN = '\x1b[32m';
const RED   = '\x1b[31m';
const AMBER = '\x1b[33m';
const BOLD  = '\x1b[1m';
const RESET = '\x1b[0m';

const log  = (m) => console.log(`${CYAN}[JARVIS]${RESET} ${m}`);
const ok   = (m) => console.log(`${GREEN}  ✔  ${m}${RESET}`);
const warn = (m) => console.log(`${AMBER}  ⚠  ${m}${RESET}`);
const err  = (m) => console.log(`${RED}  ✖  ${m}${RESET}`);

function run(cmd, cwd = ROOT) {
  execSync(cmd, { stdio: 'inherit', cwd });
}

async function setup() {
  console.log(`\n${BOLD}${CYAN}`);
  console.log('  ╔══════════════════════════════════════════════╗');
  console.log('  ║   J.A.R.V.I.S — Setup (Gemini Edition)      ║');
  console.log('  ╚══════════════════════════════════════════════╝');
  console.log(RESET);

  // Check Node version
  const major = parseInt(process.version.slice(1).split('.')[0]);
  if (major < 18) {
    err(`Node.js 18+ required. You have ${process.version}. Download from https://nodejs.org`);
    process.exit(1);
  }
  ok(`Node.js ${process.version}`);

  // Check / create .env
  const envPath        = path.join(ROOT, '.env');
  const envExamplePath = path.join(ROOT, '.env.example');

  if (!fs.existsSync(envPath)) {
    if (fs.existsSync(envExamplePath)) {
      fs.copyFileSync(envExamplePath, envPath);
      warn('.env created from .env.example');
    }
  }

  if (fs.existsSync(envPath)) {
    const content = fs.readFileSync(envPath, 'utf8');
    if (content.includes('PASTE_YOUR_GOOGLE')) {
      warn('GEMINI_API_KEY not set yet!');
      warn('After setup, edit .env and replace PASTE_YOUR_GOOGLE_AI_STUDIO_KEY_HERE');
      warn('Get your FREE key from: https://aistudio.google.com/apikey');
    } else {
      ok('.env configured with API key');
    }
  }

  // Create required directories
  for (const dir of [path.join(ROOT, 'logs'), path.join(ROOT, 'backend', 'data')]) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  }
  ok('Directories ready');

  log('Installing root dependencies...');
  run('npm install --ignore-scripts', ROOT);
  ok('Root dependencies installed');

  log('Installing backend dependencies (includes Google Gemini SDK)...');
  run('npm install --ignore-scripts', path.join(ROOT, 'backend'));
  ok('Backend dependencies installed');

  log('Installing frontend dependencies...');
  run('npm install', path.join(ROOT, 'frontend'));
  ok('Frontend dependencies installed');

  console.log('');
  console.log(`${BOLD}${GREEN}  ╔══════════════════════════════════════════════╗`);
  console.log(`  ║         Setup Complete!                      ║`);
  console.log(`  ╚══════════════════════════════════════════════╝${RESET}`);
  console.log('');
  console.log(`${AMBER}  Next steps:${RESET}`);
  console.log(`  1. Get your FREE key → ${CYAN}https://aistudio.google.com/apikey${RESET}`);
  console.log(`  2. Edit ${CYAN}.env${RESET} → set ${CYAN}GEMINI_API_KEY=your-key-here${RESET}`);
  console.log(`  3. Run ${CYAN}npm start${RESET} or ${CYAN}./scripts/start.sh${RESET}`);
  console.log(`  4. Open ${CYAN}http://localhost:5173${RESET} in Chrome or Edge`);
  console.log('');
}

setup().catch(e => { console.error('Setup failed:', e.message); process.exit(1); });
