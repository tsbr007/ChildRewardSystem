@echo off
setlocal EnableDelayedExpansion

echo ==============================================
echo Joe Reward System - Smart Launcher
echo ==============================================

:: Change to the directory where this script is located
cd /d "%~dp0"

:: Read ports from app.properties
set BACKEND_PORT=8001
set FRONTEND_PORT=5173

for /f "tokens=1,2 delims==" %%a in (app.properties) do (
    if "%%a"=="BACKEND_PORT" set BACKEND_PORT=%%b
    if "%%a"=="FRONTEND_PORT" set FRONTEND_PORT=%%b
)

echo Backend Port: !BACKEND_PORT!
echo Frontend Port: !FRONTEND_PORT!
echo.

:: Check if Backend is running
powershell -Command "if (Get-NetTCPConnection -LocalPort !BACKEND_PORT! -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo [STARTING] Backend server on port !BACKEND_PORT!...
    start "Joe Backend API" cmd /c "cd backend && call venv\Scripts\activate && python main.py"
) else (
    echo [OK] Backend server is already running.
)

:: Check if Frontend is running
powershell -Command "if (Get-NetTCPConnection -LocalPort !FRONTEND_PORT! -State Listen -ErrorAction SilentlyContinue) { exit 0 } else { exit 1 }"
if errorlevel 1 (
    echo [STARTING] Frontend UI on port !FRONTEND_PORT!...
    start "Joe Frontend UI" cmd /c "cd frontend && npm run dev"
    
    :: Give the Vite dev server a couple of seconds to boot up before opening the browser
    timeout /t 3 > NUL
) else (
    echo [OK] Frontend UI is already running.
)

:: Launch the browser
set URL=http://localhost:!FRONTEND_PORT!
echo.
echo Launching browser to !URL!
start "" "!URL!"

echo.
echo ==============================================
echo Everything is ready! 
echo Keep any new black windows open to keep the servers running.
echo ==============================================
pause
