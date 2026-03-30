@echo off
echo Starting Gym Management System...
echo ---------------------------------
echo Starting Backend Server on Port 5001...
start cmd /k "cd server && npm run dev"
echo Starting Frontend Client...
start cmd /k "cd client && npm run dev"
echo ---------------------------------
echo Both services are launching in new windows.
echo Please wait a moment for them to initialize.
