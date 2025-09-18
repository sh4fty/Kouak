@echo off
echo =========================================
echo   KOUAK - Demarrage Reseau Local
echo =========================================
echo.

echo Verification de la configuration reseau...
ipconfig | findstr "IPv4"
echo.

echo Demarrage du backend sur toutes les interfaces...
start "Kouak Backend" cmd /k "cd backend && npm run dev"

echo Attente de 5 secondes pour le backend...
timeout /t 5 /nobreak > nul

echo Demarrage du frontend avec HOST=0.0.0.0...
start "Kouak Frontend" cmd /k "cd frontend && npm start"

echo.
echo ==========================================
echo  ADRESSES D'ACCES KOUAK
echo ==========================================
echo  VOUS (local):
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
echo  VOS AMIS (reseau WiFi):
echo    Frontend: http://192.168.1.75:3000
echo    Backend:  http://192.168.1.75:5000
echo ==========================================
echo.
echo IMPORTANT: 
echo - Partagez l'adresse http://192.168.1.75:3000 a vos amis
echo - Assurez-vous d'etre sur le meme reseau WiFi
echo - Patientez 30-60 secondes pour le demarrage complet
echo.
echo Les serveurs vont s'ouvrir dans des fenetres separees.
echo Appuyez sur une touche pour continuer...
pause > nul
