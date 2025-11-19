@echo off
cd /d "%~dp0"
node backend/populate-analytics-data.js
pause