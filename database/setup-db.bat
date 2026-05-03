@echo off
REM ============================================================
REM Task Sync Hub - Database Setup Script
REM Run this to create the database and tables
REM ============================================================

echo ==================================
echo Task Sync Hub - Database Setup
echo ==================================
echo.

REM Find PostgreSQL installation
set PSQL_PATH=
if exist "C:\Program Files\PostgreSQL\18\bin\psql.exe" set PSQL_PATH=C:\Program Files\PostgreSQL\18\bin\psql.exe
if exist "C:\Program Files\PostgreSQL\17\bin\psql.exe" set PSQL_PATH=C:\Program Files\PostgreSQL\17\bin\psql.exe
if exist "C:\Program Files\PostgreSQL\16\bin\psql.exe" set PSQL_PATH=C:\Program Files\PostgreSQL\16\bin\psql.exe
if exist "C:\Program Files\PostgreSQL\15\bin\psql.exe" set PSQL_PATH=C:\Program Files\PostgreSQL\15\bin\psql.exe
if exist "C:\Program Files\PostgreSQL\14\bin\psql.exe" set PSQL_PATH=C:\Program Files\PostgreSQL\14\bin\psql.exe

if "%PSQL_PATH%"=="" (
    echo ERROR: Could not find psql.exe
    echo Please make sure PostgreSQL is installed
    pause
    exit /b 1
)

echo Found PostgreSQL at: %PSQL_PATH%
echo.

REM Create database
echo Creating database 'task_sync_hub'...
"%PSQL_PATH%" -U postgres -c "CREATE DATABASE task_sync_hub;"
if errorlevel 1 (
    echo Database might already exist, continuing...
)
echo.

REM Create tables
echo Creating tables...
"%PSQL_PATH%" -U postgres -d task_sync_hub -f setup.sql
if errorlevel 1 (
    echo ERROR: Failed to create tables
    pause
    exit /b 1
)
echo.

REM Verify tables
echo Verifying tables...
"%PSQL_PATH%" -U postgres -d task_sync_hub -c "SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name;"
echo.

echo ==================================
echo Database Setup Complete!
echo ==================================
echo.
echo Connection Details:
echo   Host: localhost
echo   Port: 5432
echo   Database: task_sync_hub
echo   User: postgres
echo.
echo Next Steps:
echo   1. Update backend/.env with database credentials
echo   2. Configure N8N with database connection
echo   3. Create N8N workflows
echo.
pause
