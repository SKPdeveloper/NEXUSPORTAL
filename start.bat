@echo off
chcp 1251 >nul
echo ========================================
echo    NEXUSPORTAL - Starting Project
echo ========================================
echo.

echo [1/2] Starting Backend Server...
start "NEXUSPORTAL Server" cmd /k "cd /d %~dp0server && npm run dev"

echo [2/2] Starting Frontend...
timeout /t 3 /nobreak >nul
start "NEXUSPORTAL Frontend" cmd /k "cd /d %~dp0 && npm run dev"

echo.
echo ========================================
echo    Both services are starting...
echo ========================================
echo.
echo Server:   http://localhost:3001
echo Frontend: http://localhost:3004
echo.
echo Press any key to close this window...
pause >nul
