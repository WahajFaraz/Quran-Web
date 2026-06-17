@echo off
echo ========================================
echo    Nur Al-Quran - Islamic Platform
echo ========================================
echo.

echo Starting server...
start "Nur Al-Quran Server" cmd /c "cd /d "%~dp0server" && npm run dev"
timeout /t 5 /nobreak >nul

echo.
echo Starting client...
start "Nur Al-Quran Client" cmd /c "cd /d "%~dp0client" && npm run dev"

echo.
echo ========================================
echo  Server:  http://localhost:5000
echo  Client:  http://localhost:5173
echo ========================================
echo.
echo  Admin Login:
echo    Email:    admin@nuralquran.com
echo    Password: Admin12345
echo.
echo  Close the windows to stop.
echo ========================================
pause
