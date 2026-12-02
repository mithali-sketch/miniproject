# DynamicZone-Twin PowerShell Launcher
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host "                DYNAMICZONE-TWIN INDUSTRIAL IOT WORKER SAFETY                 " -ForegroundColor Green
Write-Host "       Edge-Intelligent Safety Monitoring with Adaptive Warning Zones         " -ForegroundColor Yellow
Write-Host "==============================================================================" -ForegroundColor Cyan
Write-Host ""

# Ensure Node & npm are in session path
$env:Path = "$env:LOCALAPPDATA\Programs\nodejs;$env:Path"

Write-Host "Checking Node.js & npm..." -ForegroundColor Cyan
& node -v
& npm -v

Write-Host "`nStarting Backend Server on port 5000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$env:LOCALAPPDATA\Programs\nodejs;' + `$env:Path; Set-Location 'd:\miniproject\server'; Write-Host '--- DynamicZone-Twin Backend API ---' -ForegroundColor Cyan; npm start"

Start-Sleep -Seconds 2

Write-Host "Starting Frontend Client on port 3000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$env:LOCALAPPDATA\Programs\nodejs;' + `$env:Path; Set-Location 'd:\miniproject\client'; Write-Host '--- DynamicZone-Twin Frontend Web ---' -ForegroundColor Yellow; npm run dev"

Start-Sleep -Seconds 3

Write-Host "`n==============================================================================" -ForegroundColor Green
Write-Host "  Both services launched successfully in dedicated windows!" -ForegroundColor White
Write-Host "  Frontend Dashboard : http://localhost:3000" -ForegroundColor Cyan
Write-Host "  Backend REST API   : http://localhost:5000" -ForegroundColor Cyan
Write-Host "  WebSocket Stream   : ws://localhost:5000" -ForegroundColor Cyan
Write-Host "==============================================================================" -ForegroundColor Green
