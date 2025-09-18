@echo off
title KOUAK - REDEMARRAGE COMPLET
color 0A
cls
echo ========================================
echo   🔄 KOUAK - REDEMARRAGE COMPLET 🔄
echo ========================================
echo.

echo ✅ Base de donnees videe
echo 🔧 CORS corrige (3 IPs)
echo 🌐 Backend universel (0.0.0.0)
echo 🚀 Nouveau design applique

echo.
echo [1/3] Backend (BDD fraiche)...
cd backend
start "KOUAK-BACKEND-PROPRE" cmd /k "title BACKEND PROPRE & color 02 & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & echo BACKEND KOUAK - BASE VIDE & npm run dev"
cd ..

echo Attente backend...
timeout /t 10 /nobreak >nul

echo [2/3] Frontend (acces reseau)...
cd frontend
start "KOUAK-FRONTEND-RESEAU" cmd /k "title FRONTEND RESEAU & color 06 & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & echo FRONTEND KOUAK - ACCES RESEAU & npm start"
cd ..

echo Attente frontend...
timeout /t 15 /nobreak >nul

echo [3/3] Ouverture navigateur...
start http://localhost:3000

echo.
echo ========================================
echo   ✅ APPLICATION REMISE A ZERO !
echo ========================================
echo.
echo 🎯 VOUS: http://localhost:3000
echo 👥 VOTRE AMI: http://172.27.144.1:3000
echo.
echo 📝 MAINTENANT VOUS POUVEZ:
echo    ✅ Creer plusieurs comptes
echo    ✅ Tester avec votre ami
echo    ✅ Chat en temps reel
echo.
echo 🔥 BASE DE DONNEES VIDE = NOUVEAU DEPART!
echo.
pause
