@echo off
echo ==========================================
echo   KOUAK - Verification Finale
echo ==========================================
echo.

echo Verification ports...
echo.

echo Backend (port 5000):
netstat -ano | findstr ":5000" | findstr "LISTENING"
if %errorlevel% equ 0 (
    echo ✅ Backend ACTIF
) else (
    echo ❌ Backend INACTIF
)

echo.
echo Frontend (port 3000):
netstat -ano | findstr ":3000" | findstr "LISTENING"
if %errorlevel% equ 0 (
    echo ✅ Frontend ACTIF
) else (
    echo ❌ Frontend INACTIF
)

echo.
echo ==========================================
echo   STATUS FINAL
echo ==========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo Si les deux sont ✅, l'application fonctionne !
echo Ouvrez votre navigateur sur localhost:3000
echo.
pause
