@echo off
echo 🚨 EMERGENCY TOTAL FIX - KOUAK 🚨
echo =====================================

echo [1/6] Arrêt de tous les processus Node.js...
taskkill /f /im node.exe >nul 2>&1

echo [2/6] Nettoyage base de données...
del "backend\kouak.db" >nul 2>&1

echo [3/6] Détection IP réseau...
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr "IPv4"') do (
    for %%j in (%%i) do (
        echo IP détectée: %%j
    )
)

echo [4/6] Démarrage backend (port 5000)...
start /min cmd /c "cd backend && npm run dev"

echo [5/6] Attente backend (10 secondes)...
timeout /t 10 /nobreak >nul

echo [6/6] Démarrage frontend multi-réseau...
start /min cmd /c "cd frontend && set HOST=0.0.0.0 && set DANGEROUSLY_DISABLE_HOST_CHECK=true && npm start"

echo ✅ DÉMARRAGE EN COURS...
echo ⏰ Attendre 30 secondes puis tester:
echo 📱 Local: http://localhost:3000
echo 🌐 Réseau 1: http://192.168.1.75:3000
echo 🌐 Réseau 2: http://172.27.144.1:3000

echo.
echo 🎯 CRÉEZ UN NOUVEAU COMPTE (BDD VIDE)
echo 🚀 Invitez votre ami avec les URLs réseau!

pause
