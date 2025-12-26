@echo off
echo Starting Family Dashboard...

:: Check if node_modules exists
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if errorlevel 1 (
        echo Failed to install dependencies
        pause
        exit /b 1
    )
)

:: Build shared package if not built
if not exist "shared\dist" (
    echo Building shared package...
    call npm run build -w shared
    if errorlevel 1 (
        echo Failed to build shared package
        pause
        exit /b 1
    )
)

:: Kill any existing node processes on our ports
echo Cleaning up old processes...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :5173 ^| findstr LISTENING') do taskkill /F /PID %%a 2>nul

:: Start the app
echo Starting client and server...
npm run dev
