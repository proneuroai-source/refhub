@echo off
chcp 65001 >nul
cd /d "%~dp0"
call npm run sync:eagle
echo.
git add .
git commit -m "Auto sync from Eagle"
git push
echo.
pause