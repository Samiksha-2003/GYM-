@echo off
setlocal
echo Starting Gym Management System...
echo ---------------------------------

if not exist "backend\.venv\Scripts\python.exe" (
  echo Backend virtual environment not found at backend\.venv
  echo Run this once:
  echo   py -m venv backend\.venv
  echo   backend\.venv\Scripts\python -m pip install -r backend\requirements.txt
  pause
  exit /b 1
)

echo Starting Django backend on http://127.0.0.1:5001 ...
start "Gym Backend" cmd /k "cd /d %~dp0 && backend\.venv\Scripts\python backend\manage.py runserver 5001"

echo Opening login page...
start "" "%~dp0frontend\static\login.html"

echo ---------------------------------
echo Backend is launching in a new terminal window.
echo Keep that backend window open while using the app.
endlocal
