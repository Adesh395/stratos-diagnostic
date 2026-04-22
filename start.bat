@echo off
echo Starting StratosAI...

SET NODE_OPTIONS=
SET ELECTRON_RUN_AS_NODE=
SET VSCODE_ESM_ENTRYPOINT=

echo Starting backend on port 3001...
start "StratosAI Backend" cmd /k "SET NODE_OPTIONS= && SET ELECTRON_RUN_AS_NODE= && cd /d "C:\Users\adesh\AI Diagnostic System\stratos-ai\backend" && "C:\nvm4w\nodejs\node.exe" server.js"

timeout /t 2 /nobreak >nul

echo Starting frontend on port 5173...
start "StratosAI Frontend" cmd /k "cd /d "C:\Users\adesh\AI Diagnostic System\stratos-ai\frontend" && npm run dev"

echo.
echo Both servers starting in separate windows.
echo Open: http://localhost:5173
