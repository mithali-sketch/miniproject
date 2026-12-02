@echo off
title DynamicZone-Twin - Frontend React
color 0E
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0client"
echo Starting DynamicZone-Twin React Frontend (Vite) on port 3000...
npm run dev
pause
