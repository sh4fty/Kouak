@echo off
echo ==========================================
echo   KOUAK - Nettoyage et Redemarrage
echo ==========================================
echo.

echo Arret de tous les processus Node.js...
taskkill /f /im node.exe >nul 2>&1

echo Verification des ports...
netstat -ano | findstr ":3000" >nul 2>&1
if %errorlevel% equ 0 (
    echo Port 3000 encore utilise, nettoyage...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000"') do taskkill /f /pid %%a >nul 2>&1
)

netstat -ano | findstr ":5000" >nul 2>&1
if %errorlevel% equ 0 (
    echo Port 5000 encore utilise, nettoyage...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000"') do taskkill /f /pid %%a >nul 2>&1
)

echo Attente de 3 secondes...
timeout /t 3 /nobreak > nul

echo.
echo Demarrage des serveurs en mode reseau...
cmd /c "npm run dev:network"

echo.
echo ==========================================
echo Si ca ne fonctionne pas, utilisez:
echo npm run dev
echo (pour usage local uniquement)
echo ==========================================
pause
