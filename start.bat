@echo off
echo Starting Expenditure Ledger backend on :8000 ...
start "ledger-api" cmd /k "cd /d %~dp0backend && ..\venv\Scripts\uvicorn.exe main:app --reload --port 8000"
timeout /t 2 /nobreak >nul
echo Starting frontend on :5175 ...
start "ledger-ui" cmd /k "cd /d %~dp0frontend && npm run dev"
echo.
echo Ledger UI: http://localhost:5175
echo API docs:  http://localhost:8000/docs
