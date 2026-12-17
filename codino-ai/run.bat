@echo off
setlocal
cd /d "%~dp0.."
set PYTHONUTF8=1
python codino.py local
if errorlevel 1 pause
