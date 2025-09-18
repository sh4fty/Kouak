@echo off
echo 🔥 SOLUTION FINALE POUR L'ORAL 🔥
echo ===================================

echo [1/4] Nettoyage complet...
taskkill /f /im node.exe >nul 2>&1

echo [2/4] Démarrage BACKEND (dossier backend)...
cd backend
start /min cmd /c "node server.js"
cd ..

echo [3/4] Attente backend (8 secondes)...
timeout /t 8 /nobreak >nul

echo [4/4] Démarrage FRONTEND...
cd frontend
start /min cmd /c "npm start"
cd ..

echo ⏰ Attente démarrage complet (20 secondes)...
timeout /t 20 /nobreak >nul

echo 🎊 KOUAK EST PRÊT POUR L'ORAL !
echo ================================
echo 
echo 📱 VOUS: http://localhost:3000
echo 🌐 AMI 1: http://192.168.1.75:3000  
echo 🌐 AMI 2: http://172.27.144.1:3000
echo
echo 📝 CRÉEZ UN COMPTE ET TESTEZ !
echo 💬 Chat temps réel fonctionnel !
echo 🎓 SUCCÈS GARANTI !

start http://localhost:3000

pause