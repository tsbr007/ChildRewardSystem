@echo off
echo ===================================================
echo     Starting Joe Reward System...
echo ===================================================

echo Starting Backend Server on port 8001...
cd backend
start "Joe Backend" cmd /k "call venv\Scripts\activate.bat && python main.py"
cd ..

echo Starting Frontend Server...
cd frontend
start "Joe Frontend" cmd /k "npm run dev"
cd ..

echo.
echo Both servers have been launched in new windows!
echo The Frontend should open automatically in your browser shortly at http://localhost:5173
echo Close the CMD windows to stop the servers.
pause
