@echo off
echo ===================================================
echo     Installing Dependencies for Joe Reward System
echo ===================================================

echo.
echo [1/2] Setting up Python Backend...
cd backend
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
)
echo Activating virtual environment and installing packages...
call venv\Scripts\activate.bat
pip install fastapi uvicorn pydantic
cd ..

echo.
echo [2/2] Setting up React Frontend...
cd frontend
echo Installing npm packages...
call npm install
call npm install lucide-react
cd ..

echo.
echo ===================================================
echo     Installation Complete!
echo     You can now run 'run.bat' to start the system.
echo ===================================================
pause
