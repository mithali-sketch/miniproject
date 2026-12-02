@echo off
title DynamicZone-Twin - Backend API
color 0B
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
cd /d "%~dp0server"
echo Starting DynamicZone-Twin Backend API & WebSocket Server on port 5000...
npm start
pause
