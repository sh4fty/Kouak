@echo off
title KOUAK - NOUVELLE INTERFACE + RESEAU
color 0E
cls
echo ========================================
echo   🔥 KOUAK MESSENGER - NOUVEAU DESIGN
echo ========================================
echo.
echo ✅ Changements appliques:
echo 🎨 Interface horizontale moderne
echo 💬 Plus de ressemblance Discord
echo 🌐 Configuration reseau pour ami
echo 🔥 Barre superieure orange
echo 💎 Layout en grille moderne
echo.

echo [1/5] Nettoyage...
taskkill /f /im node.exe >nul 2>&1

echo [2/5] Backend reseau...
cd backend
start "KOUAK-BACKEND-RESEAU" cmd /k "title BACKEND RESEAU & color 0A & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

timeout /t 8 /nobreak >nul

echo [3/5] Frontend reseau (HOST=0.0.0.0)...
cd frontend
start "KOUAK-FRONTEND-RESEAU" cmd /k "title FRONTEND RESEAU & color 0C & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & set HOST=0.0.0.0 && npm start"
cd ..

timeout /t 15 /nobreak >nul

echo [4/5] Detection IP...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr "IPv4" ^| findstr "192.168"') do (
    for /f "tokens=1" %%b in ("%%a") do (
        set NETWORK_IP=%%b
        echo IP reseau detectee: %%b
    )
)

echo [5/5] Ouverture...
start http://localhost:3000

echo.
echo ========================================
echo   🎊 PRET POUR VOTRE ORAL !
echo ========================================
echo.
echo 🎯 VOUS: http://localhost:3000
echo 👥 VOTRE AMI: http://192.168.1.75:3000
echo.
echo 🔥 NOUVEAU DESIGN:
echo    - Interface horizontale moderne
echo    - Barre superieure orange/cyan
echo    - Layout en grille (pas Discord!)
echo    - Emojis au lieu de symboles
echo.
echo 📱 PARTAGEZ CETTE ADRESSE:
echo    http://192.168.1.75:3000
echo.
echo ⚠️  IMPORTANT POUR VOTRE AMI:
echo    - Meme reseau WiFi obligatoire
echo    - Autoriser Node.js dans pare-feu
echo    - Verifier ports 3000/5000 ouverts
echo.
pause
