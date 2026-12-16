@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
set PYTHONUTF8=1
set PYTHONIOENCODING=utf-8

if not exist ".venv\Scripts\python.exe" (
  echo [1/3] Creating virtual environment...
  python -m venv .venv || goto :error
)

echo [2/3] Installing dependencies...
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -q -r requirements.txt || goto :error

if not exist ".env" (
  copy /y ".env.example" ".env" >nul
  echo.
  echo   .env ساخته شد. مقدار API_KEY، BASE_URL و مدل‌ها را پر کنید و دوباره run.bat را اجرا کنید.
  echo.
  pause
  exit /b 1
)

echo [3/3] Starting Codino Question API on http://127.0.0.1:8000
echo Health: http://127.0.0.1:8000/health    Docs: http://127.0.0.1:8000/docs
".venv\Scripts\python.exe" -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --timeout-keep-alive 120
goto :eof

:error
echo.
echo Setup failed. Make sure Python 3.11+ is installed and available as "python".
exit /b 1
