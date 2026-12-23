@echo off
title DR Detection System Launcher
color 0A

echo ========================================
echo Diabetic Retinopathy Detection System
echo ========================================
echo.

:: Check Node.js version
node --version > tmp.txt
set /p NODE_VERSION=<tmp.txt
del tmp.txt
echo Node.js version: %NODE_VERSION%

:: Extract major version
for /f "tokens=1 delims=." %%a in ("%NODE_VERSION:~1%") do set NODE_MAJOR=%%a

if %NODE_MAJOR% LSS 20 (
    echo WARNING: Node.js version %NODE_VERSION% detected.
    echo Vite requires Node.js 20.19+ or 22.12+
    echo.
    echo Please upgrade Node.js from: https://nodejs.org/
    echo Or install nvm-windows to manage versions.
    echo.
    pause
    exit /b 1
)

echo Node.js version is compatible!
echo.

:: Check Python environment
if not exist "..\dr_env\Scripts\activate" (
    echo Creating virtual environment...
    cd ..
    python -m venv dr_env
    cd docker
)

:: Start Backend
echo Starting Backend Server...
start "DR Backend" cmd /k "cd .. && dr_env\Scripts\activate && cd backend && python app.py"

:: Wait for backend to initialize
timeout /t 5 /nobreak > nul

:: Start Frontend
echo Starting Frontend Server...
start "DR Frontend" cmd /k "cd ..\frontend && npm run dev"

echo.
echo ========================================
echo System Starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:5173
echo ========================================
echo.
echo Press any key to stop all servers...
pause > nul

:: Kill processes
taskkill /F /IM python.exe /FI "WINDOWTITLE eq DR Backend*" 2>nul
taskkill /F /IM node.exe /FI "WINDOWTITLE eq DR Frontend*" 2>nul

echo All servers stopped.
pause