@echo off
color 0A
echo ====================================================
echo    Starting Zenithfolio Intelligence Platform       
echo ====================================================
echo.

echo [1/2] Booting Python FastAPI Backend...
start cmd /k "title Zenithfolio Backend && cd backend && .\venv\Scripts\uvicorn.exe main:app --reload --port 8000"

echo [2/2] Booting React Vite Frontend...
start cmd /k "title Zenithfolio Frontend && cd frontend && npm run dev"

echo.
echo Waiting for local servers to boot...
timeout /t 3 /nobreak > NUL

echo Launching Zenithfolio in your default browser...
start http://localhost:3000
