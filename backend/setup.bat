@echo off
REM ============================================================
REM Task Sync Hub - Backend Setup Script
REM Run this to install dependencies and start the server
REM ============================================================

echo ==================================
echo Task Sync Hub - Backend Setup
echo ==================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python 3.9+ from https://www.python.org/
    pause
    exit /b 1
)

echo Python found!
python --version
echo.

REM Install dependencies
echo Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)
echo.

echo ==================================
echo Setup Complete!
echo ==================================
echo.
echo IMPORTANT: Before running the server:
echo 1. Edit .env file and update DB_PASSWORD
echo 2. Make sure PostgreSQL is running
echo 3. Make sure N8N workflow is active
echo.
echo To start the server, run:
echo   python app.py
echo.
pause
