@echo off
title KOUAK - ACCES POUR AMI
color 0B
cls
echo ========================================
echo   👥 KOUAK - ACCES POUR VOTRE AMI 👥
echo ========================================
echo.

echo 🔍 Detection IP reseau...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        echo IP detectee: %%b
        set LOCAL_IP=%%b
    )
)

echo.
echo 🚀 Redemarrage pour acces reseau...
taskkill /f /im node.exe >nul 2>&1

echo.
echo 📡 Backend reseau...
cd backend
start "KOUAK-BACKEND-RESEAU" cmd /k "title BACKEND RESEAU & color 0A & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

timeout /t 8 /nobreak >nul

echo.
echo 🌐 Frontend reseau...
cd frontend
start "KOUAK-FRONTEND-RESEAU" cmd /k "title FRONTEND RESEAU & color 0C & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & set HOST=0.0.0.0 && set DANGEROUSLY_DISABLE_HOST_CHECK=true && npm start"
cd ..

timeout /t 15 /nobreak >nul

echo.
echo ========================================
echo   ✅ PRET POUR VOTRE AMI !
echo ========================================
echo.
echo 🎯 Vous: http://localhost:3000
echo 👥 Votre ami: http://192.168.1.75:3000
echo.
echo 📱 Partagez cette adresse avec votre ami:
echo    http://192.168.1.75:3000
echo.
echo ⚠️  Assurez-vous que:
echo    - Pare-feu Windows autorise Node.js
echo    - Meme reseau WiFi
echo    - Ports 3000 et 5000 ouverts
echo.
pause
