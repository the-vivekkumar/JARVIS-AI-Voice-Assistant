#!/bin/bash
# J.A.R.V.I.S — Stark Industries OS Launch Script

CYAN='\033[0;36m'
GREEN='\033[0;32m'
RED='\033[0;31m'
AMBER='\033[0;33m'
NC='\033[0m'
BOLD='\033[1m'

echo ""
echo -e "${BOLD}${CYAN}  ╔═══════════════════════════════════════════════╗"
echo -e "  ║   J.A.R.V.I.S — Stark Industries OS          ║"
echo -e "  ║   Powered by Google Gemini                    ║"
echo -e "  ╚═══════════════════════════════════════════════╝${NC}"
echo ""

cd "$(dirname "$0")/.."

if [ ! -f ".env" ]; then
    echo -e "${RED}  ✖  .env file not found. Run: node scripts/setup.js${NC}"
    exit 1
fi

if grep -q "PASTE_YOUR_GOOGLE" .env 2>/dev/null; then
    echo -e "${RED}  ✖  GEMINI_API_KEY not configured!${NC}"
    echo -e "${AMBER}     Edit .env and paste your key from https://aistudio.google.com/apikey${NC}"
    exit 1
fi

echo -e "${GREEN}  ✔  Configuration validated${NC}"

if [ ! -d "backend/node_modules" ]; then
    echo -e "${AMBER}  ⚠  Installing dependencies...${NC}"
    node scripts/setup.js
fi

echo -e "${CYAN}  →  Starting backend...${NC}"
echo -e "${CYAN}  →  Starting frontend (browser opens automatically)...${NC}"
echo ""
echo -e "${GREEN}  Browser will open at: ${BOLD}http://localhost:5173${NC}"
echo -e "${AMBER}  Use Chrome or Edge for full voice support${NC}"
echo ""

npm start
