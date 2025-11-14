@echo off
REM Script to update EventHub database with sample data
REM This script executes the update-database.sql file against the PostgreSQL database

echo Starting EventHub database update...

REM Check if psql is installed
where psql >nul 2>&1
if %errorlevel% neq 0 (
    echo psql could not be found. Please install PostgreSQL client tools.
    exit /b 1
)

REM Database connection parameters
set DB_HOST=localhost
set DB_PORT=5432
set DB_NAME=eventhub
set DB_USER=eventhub_user
set DB_PASSWORD=eventhub_password

REM Execute the SQL file
echo Executing update-database.sql...
psql -h %DB_HOST% -p %DB_PORT% -d %DB_NAME% -U %DB_USER% -f update-database.sql

REM Check if the command was successful
if %errorlevel% equ 0 (
    echo Database update completed successfully!
) else (
    echo Database update failed!
    exit /b 1
)

echo EventHub database update finished.