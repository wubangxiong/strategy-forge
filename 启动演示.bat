@echo off
setlocal
title Strategy Forge Demo
cd /d "%~dp0"

rem 1) On the author machine (start-project.ps1 exists): full demo flow
set "DRIVER=%~dp0..\..\start-project.ps1"
if exist "%DRIVER%" (
  where pwsh >nul 2>nul
  if errorlevel 1 (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%DRIVER%" -Preset "strategy-factory"
  ) else (
    pwsh -NoProfile -ExecutionPolicy Bypass -File "%DRIVER%" -Preset "strategy-factory"
  )
  exit /b
)

rem 2) Standalone download: serve locally and open the page
echo Starting local demo server, a browser window will open...
echo Close this window to stop.
if exist "%~dp0serve.ps1" (
  where pwsh >nul 2>nul
  if errorlevel 1 (
    powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
  ) else (
    pwsh -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
  )
) else (
  start "" "%~dp0index.html"
)
