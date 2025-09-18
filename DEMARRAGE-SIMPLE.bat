@echo off
echo 🚀 DÉMARRAGE SIMPLE KOUAK 🚀
echo ================================

echo [1/3] Nettoyage des processus...
taskkill /f /im node.exe >nul 2>&1

echo [2/3] Démarrage backend (port 5000)...
cd backend
start /min cmd /c "node server.js"
cd ..

echo [3/3] Attente 5 secondes...
timeout /t 5 /nobreak >nul

echo ✅ SERVEURS PRÊTS !
echo 🌐 Frontend: http://localhost:3000 (déjà ouvert)
echo 🔧 Backend: http://localhost:5000 (démarré)

echo.
echo 📝 TESTEZ MAINTENANT LA CONNEXION !
echo 📧 Créez un nouveau compte si besoin
echo 💬 Puis testez le chat !

pause
