@echo off
title KOUAK - FIX URGENT POUR AMI
color 0C
cls
echo ========================================
echo   🚨 FIX URGENT ACCES AMI 🚨
echo ========================================
echo.

echo ✅ Correction appliquee:
echo 🌐 CORS etendu: 172.27.144.1:3000
echo 🔧 Backend ecoute toutes IPs
echo 🚀 Socket.io multi-IP

echo.
echo [1/4] Arret complet...
taskkill /f /im node.exe >nul 2>&1

timeout /t 3 /nobreak >nul

echo [2/4] Backend universel...
cd backend
start "BACKEND-UNIVERSEL" cmd /k "title BACKEND UNIVERSEL & color 0A & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

timeout /t 8 /nobreak >nul

echo [3/4] Frontend reseau...
cd frontend
start "FRONTEND-RESEAU" cmd /k "title FRONTEND RESEAU & color 0C & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm start"
cd ..

timeout /t 15 /nobreak >nul

echo [4/4] Test ouverture...
start http://localhost:3000

echo.
echo ========================================
echo   ✅ FIX APPLIQUE !
echo ========================================
echo.
echo 🎯 VOUS: http://localhost:3000
echo 👥 AMI option 1: http://192.168.1.75:3000
echo 👥 AMI option 2: http://172.27.144.1:3000
echo.
echo 🔧 CORRECTIONS:
echo    ✅ CORS: 3 IPs acceptees
echo    ✅ Backend: ecoute 0.0.0.0
echo    ✅ Socket.io: multi-IP
echo.
echo 💡 DITES A VOTRE AMI DE TESTER:
echo    http://172.27.144.1:3000
echo    (L'IP qui s'affiche maintenant!)
echo.
pause
