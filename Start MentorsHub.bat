@echo off
title MentorsHub
cd /d "%~dp0"
where node >nul 2>nul || (echo Install Node.js first: https://nodejs.org & pause & exit /b)
if not exist backend\node_modules call npm install --prefix backend
start "" http://localhost:5000
node backend\src\server.js
pause
