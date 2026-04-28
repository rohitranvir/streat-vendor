@echo off
title VendorConnect India - Dev Server
color 0A

echo.
echo  ==========================================
echo    VendorConnect India - Starting Up...
echo  ==========================================
echo.
echo  [*] Frontend  --^>  http://localhost:5173
echo  [*] Backend   --^>  http://localhost:5000
echo  [*] Health    --^>  http://localhost:5000/api/health
echo.
echo  Press Ctrl+C to stop all servers.
echo  ==========================================
echo.

cd /d "%~dp0"
npm run dev

pause
