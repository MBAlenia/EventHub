@echo off
REM Database Check Script for Windows
REM This script runs the database status check SQL file

REM Database connection parameters
set DB_HOST=localhost
set DB_PORT=5432
set DB_NAME=eventhub
set DB_USER=eventhub_user
set DB_PASSWORD=eventhub_password

echo Checking database status for EventHub application...
echo ==================================================

REM Run the database check SQL script
psql -h %DB_HOST% -p %DB_PORT% -d %DB_NAME% -U %DB_USER% -f check_database_status.sql

REM Check if the command was successful
if %ERRORLEVEL% EQU 0 (
    echo.
    echo Database check completed successfully.
) else (
    echo.
    echo Error: Database check failed.
    exit /b 1
)