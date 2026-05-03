@echo off
REM ============================================================
REM Task Sync Hub - Frontend Server
REM Run this to start a local web server for the frontend
REM ============================================================

echo ==================================
echo Task Sync Hub - Frontend Server
echo ==================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed
    echo Please install Python from https://www.python.org/
    pause
    exit /b 1
)

echo Starting web server on http://localhost:3000
echo.
echo IMPORTANT: Keep this window open while using the app
echo.
echo To access the app, open your browser and go to:
echo   http://localhost:3000
echo.
echo Press CTRL+C to stop the server
echo.

REM Start Python HTTP server on port 3000
python -m http.server 3000

pause
