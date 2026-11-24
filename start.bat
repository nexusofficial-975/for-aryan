@echo off
cd /d "%~dp0"

:: Check if node_modules exists
if not exist "node_modules" (
  echo Installing dependencies...
  npm install --legacy-peer-deps
)

echo Starting dev server on http://localhost:3000
npm run dev
pause