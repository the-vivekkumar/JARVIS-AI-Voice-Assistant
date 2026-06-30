@echo off
title J.A.R.V.I.S — Stark Industries OS

echo.
echo  ╔═══════════════════════════════════════════════╗
echo  ║   J.A.R.V.I.S — Stark Industries OS          ║
echo  ║   Powered by Google Gemini                    ║
echo  ╚═══════════════════════════════════════════════╝
echo.

cd /d "%~dp0.."

if not exist ".env" (
    echo  [ERROR] .env file not found. Run: node scripts/setup.js
    pause & exit /b 1
)

findstr /c:"PASTE_YOUR_GOOGLE" .env >nul 2>&1
if %errorlevel% == 0 (
    echo  [ERROR] GEMINI_API_KEY not configured!
    echo  Edit .env and paste your key from https://aistudio.google.com/apikey
    pause & exit /b 1
)

echo  [OK] Configuration validated

if not exist "backend\node_modules" (
    echo  [INFO] Installing dependencies...
    node scripts/setup.js
)

echo  [INFO] Starting J.A.R.V.I.S backend...
start "JARVIS Backend" cmd /k "cd backend && node server.js"

echo  [INFO] Starting frontend (browser will open automatically)...
start "JARVIS Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo  ╔═══════════════════════════════════════════════╗
echo  ║   JARVIS is starting up...                    ║
echo  ║   Browser will open at http://localhost:5173  ║
echo  ║   Use Chrome or Edge for voice support        ║
echo  ╚═══════════════════════════════════════════════╝
echo.
