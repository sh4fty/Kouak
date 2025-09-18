@echo off
color 0A
title KOUAK - LANCEMENT FINAL ORAL

echo ==========================================
echo         🔥 KOUAK - ORAL READY 🔥
echo ==========================================
echo.

echo [ÉTAPE 1/5] Nettoyage processus...
taskkill /f /im node.exe >nul 2>&1
taskkill /f /im chrome.exe >nul 2>&1
echo ✅ Processus nettoyés

echo.
echo [ÉTAPE 2/5] Suppression base données...
del "backend\kouak.db" >nul 2>&1
echo ✅ Base vide (comptes frais)

echo.
echo [ÉTAPE 3/5] Démarrage BACKEND...
cd backend
start /min "KOUAK-BACKEND" cmd /c "node server.js"
cd ..
echo ✅ Backend démarré (port 5000)

echo.
echo [ÉTAPE 4/5] Attente backend (8 sec)...
timeout /t 8 /nobreak >nul
echo ✅ Backend prêt

echo.
echo [ÉTAPE 5/5] Démarrage FRONTEND...
cd frontend
start /min "KOUAK-FRONTEND" cmd /c "npm start"
cd ..
echo ✅ Frontend en cours...

echo.
echo ⏰ Attente compilation (25 secondes)...
timeout /t 25 /nobreak >nul

echo.
echo ==========================================
echo         🎊 KOUAK OPÉRATIONNEL ! 🎊
echo ==========================================
echo.
echo 📱 VOUS:     http://localhost:3000
echo 🌐 INVITÉ 1: http://192.168.1.75:3000
echo 🌐 INVITÉ 2: http://172.27.144.1:3000
echo.
echo 📝 TESTEZ MAINTENANT:
echo    ✅ Créer compte (BDD vide)
echo    ✅ Se connecter
echo    ✅ Chat temps réel
echo    ✅ Inviter amis
echo.
echo 🎓 PRÊT POUR L'ORAL ! BONNE CHANCE !
echo ==========================================

start http://localhost:3000

pause
