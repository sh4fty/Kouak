@echo off
echo ===========================================
echo   KOUAK - Test Reseau Final
echo ===========================================
echo.

echo Arret du frontend local...
taskkill /f /im node.exe /fi "WINDOWTITLE eq Frontend Local*" >nul 2>&1

echo Demarrage frontend en mode reseau...
start "Frontend Reseau" cmd /k "cd frontend && npm run start:network"

echo Attente 30 secondes...
timeout /t 30 /nobreak > nul

echo.
echo ===========================================
echo   ADRESSES DE TEST:
echo ===========================================
echo Pour VOUS:
echo   Local:  http://localhost:3000
echo   Reseau: http://192.168.1.75:3000
echo.
echo Pour votre AMI:
echo   Reseau: http://192.168.1.75:3000
echo ===========================================
echo.
echo Testez d'abord vous-meme l'adresse reseau !
echo Si ca marche chez vous, ca marchera chez votre ami.
echo.
pause
