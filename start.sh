#!/usr/bin/env bash
# ==============================================================================
# All India Tenders Frontend (all-india-tenders-fe) — Startup Script
# Starts Vite React Frontend on port 3000 (proxies /api -> http://127.0.0.1:8000)
# ==============================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
export PATH="/Users/karan/.local/bin:/opt/homebrew/bin:$PATH"

GREEN='\033[0;32m'
ORANGE='\033[0;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

echo -e "${ORANGE}"
echo "======================================================================"
echo "    🇮🇳   ALL INDIA TENDERS — FRONTEND (React + Vite + TypeScript)"
echo "======================================================================"
echo -e "${NC}"

cd "$SCRIPT_DIR"

echo -e "${CYAN}[1/3] Checking port 3000...${NC}"
if lsof -t -i :3000 > /dev/null 2>&1; then
    echo "Stopping existing process on port 3000..."
    kill -9 $(lsof -t -i :3000) 2>/dev/null || true
fi

echo -e "\n${CYAN}[2/3] Checking Node dependencies...${NC}"
if [ ! -d "node_modules" ]; then
    echo "Installing npm dependencies..."
    npm install
fi

echo -e "\n${CYAN}[3/3] Starting Vite Dev Server on port 3000...${NC}"
if [[ "$OSTYPE" == "darwin"* ]]; then
    (sleep 2 && open "http://localhost:3000" || true) &
elif command -v xdg-open &> /dev/null; then
    (sleep 2 && xdg-open "http://localhost:3000" || true) &
fi

echo -e "  🌐 ${BLUE}Frontend Web App:${NC}  http://localhost:3000"
echo -e "  🔌 ${BLUE}Backend API Proxy:${NC} /api -> http://127.0.0.1:8000 (from all-india-tenders-be)"
echo -e "Press ${ORANGE}Ctrl + C${NC} anytime to stop.\n"

npm run dev
