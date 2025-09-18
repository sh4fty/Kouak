@echo off
echo ==========================================
echo   KOUAK - Demarrage Simple
echo ==========================================
echo.

echo Nettoyage des processus...
taskkill /f /im node.exe >nul 2>&1

echo Attente de 2 secondes...
timeout /t 2 /nobreak > nul

echo.
echo 1. Demarrage Backend (port 5000)...
start "Kouak Backend" cmd /k "cd backend && npm run dev"

echo Attente de 8 secondes pour le backend...
timeout /t 8 /nobreak > nul

echo.
echo 2. Demarrage Frontend (port 3000)...
start "Kouak Frontend" cmd /k "cd frontend && npm start"

echo.
echo ==========================================
echo  ADRESSES KOUAK
echo ==========================================
echo  Local:   http://localhost:3000
echo  Reseau:  http://192.168.1.75:3000
echo ==========================================
echo.
echo Les serveurs vont s'ouvrir dans 2 fenetres.
echo Attendez 30-60 secondes pour le demarrage complet.
echo.
echo Si problemes:
echo 1. Fermez les fenetres Node.js
echo 2. Relancez ce script
echo.
pause
