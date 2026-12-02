@echo off
title DynamicZone-Twin - Launcher
color 0A

echo ==============================================================================
echo                DYNAMICZONE-TWIN INDUSTRIAL IOT WORKER SAFETY
echo       Edge-Intelligent Safety Monitoring with Adaptive Warning Zones
echo ==============================================================================
echo.
echo Setting up local environment...
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"

echo Starting Backend Server on port 5000...
start "DynamicZone-Twin Backend API" cmd /k "set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH% && cd /d %~dp0server && npm start"

timeout /t 2 /nobreak > nul

echo Starting Frontend Web Client on port 3000...
start "DynamicZone-Twin Frontend Web" cmd /k "set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH% && cd /d %~dp0client && npm run dev"

timeout /t 3 /nobreak > nul

echo.
echo ==============================================================================
echo  Both services launched successfully!
echo  Frontend Dashboard: http://localhost:3000
echo  Backend REST API:   http://localhost:5000
echo  WebSocket Stream:   ws://localhost:5000
echo ==============================================================================
echo.
pause
