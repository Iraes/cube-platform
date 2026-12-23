@echo off
setlocal
cd /d "%~dp0"
node.exe --import tsx scripts/telegram.ts
if errorlevel 1 (
  pause
  exit /b 1
)
