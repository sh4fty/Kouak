@echo off
title KOUAK - NOUVEAU DESIGN ORANGE/BLEU
color 0E
cls
echo ========================================
echo   🎨 KOUAK - NOUVEAU DESIGN! 🎨
echo ========================================
echo.
echo ✅ Changements appliques:
echo.
echo 🎨 Theme: Orange/Bleu moderne
echo 📝 #general → Chat Groupe  
echo 🚀 Design unique (plus Discord!)
echo 🔥 Palette: Orange vibrant + Bleu nuit
echo.
echo ========================================
echo   DEMARRAGE POUR ORAL
echo ========================================
echo.

echo [1] Nettoyage...
taskkill /f /im node.exe >nul 2>&1

echo [2] Backend...
cd backend
start "KOUAK-BACKEND-NOUVEAU" cmd /k "title BACKEND NOUVEAU & color 0A & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

timeout /t 8 /nobreak >nul

echo [3] Frontend nouveau design...
cd frontend
start "KOUAK-FRONTEND-NOUVEAU" cmd /k "title FRONTEND NOUVEAU & color 0C & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm start"
cd ..

timeout /t 15 /nobreak >nul

echo [4] Ouverture...
start http://localhost:3000

echo.
echo ========================================
echo   🎉 PRET POUR L'ORAL! 🎉
echo ========================================
echo.
echo 🎯 Application: http://localhost:3000
echo 🎨 Design: Orange/Bleu unique
echo 💬 Chat: "Chat Groupe" (plus #general)
echo.
echo ⭐ DESIGN COMPLETEMENT DIFFERENT DE DISCORD!
echo 🎓 BON COURAGE POUR VOTRE ORAL!
echo.
pause
