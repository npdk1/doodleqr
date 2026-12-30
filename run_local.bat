@echo off
cd /d "%~dp0"
if not exist ".tmp" mkdir ".tmp"
if not exist ".cache\npm" mkdir ".cache\npm"
set "TEMP=%~dp0.tmp"
set "TMP=%~dp0.tmp"
set "npm_config_cache=%~dp0.cache\npm"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install || (echo npm install failed & pause & exit /b 1)
)
node server\server.mjs
pause
