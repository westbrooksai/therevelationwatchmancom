@echo off
title The Revelation Watchman - local preview
cd /d "%~dp0"
echo.
echo  Starting The Revelation Watchman preview...
echo  Your browser will open at http://localhost:4321
echo  Keep this window open while you look at the site. Close it to stop.
echo.
if not exist node_modules (
  echo  First run: installing, this takes a minute...
  call npm install
)
start "" /b cmd /c "timeout /t 5 >nul && start http://localhost:4321"
call npm run dev
