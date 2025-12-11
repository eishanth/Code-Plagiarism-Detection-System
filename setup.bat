@echo off
echo Setting up Code Plagiarism Checker...
echo.

echo Installing Backend Dependencies...
cd backend
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Error installing Python dependencies!
    pause
    exit /b 1
)

echo.
echo Setting up environment file...
if not exist .env (
    copy .env.example .env
    echo Created .env file. Please edit it with your configurations.
) else (
    echo .env file already exists.
)

echo.
echo Installing Frontend Dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo Error installing Node.js dependencies!
    pause
    exit /b 1
)

cd ..
echo.
echo Setup completed successfully!
echo.
echo Next steps:
echo 1. Edit backend/.env file with your configurations
echo 2. Make sure MongoDB is installed and running
echo 3. Run start.bat to start both servers
echo.
pause
