@echo off
color 0A
cls
echo ========================================
echo   🚨 KOUAK - FIX URGENT POUR ORAL 🚨
echo ========================================
echo.

echo [1/6] Nettoyage total...
taskkill /f /im node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo [2/6] Backend - Demarrage...
cd backend
start "KOUAK-BACKEND" cmd /k "echo ===BACKEND=== & Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

echo [3/6] Attente backend (8 sec)...
timeout /t 8 /nobreak >nul

echo [4/6] Frontend - Demarrage...
cd frontend  
start "KOUAK-FRONTEND" cmd /k "echo ===FRONTEND=== & Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process >nul & npm start"
cd ..

echo [5/6] Attente frontend (15 sec)...
timeout /t 15 /nobreak >nul

echo [6/6] Test final...
echo.
echo ========================================
echo   ✅ REPARATION TERMINEE !
echo ========================================
echo.
echo 🔥 Backend: Fenetre "KOUAK-BACKEND"
echo 🔥 Frontend: Fenetre "KOUAK-FRONTEND"  
echo.
echo 🎯 TESTEZ ICI: http://localhost:3000
echo.
echo ⚠️  Attendez "Compiled successfully!" dans la fenetre frontend
echo ⚠️  Puis creez votre compte !
echo.
echo 🎓 BON COURAGE POUR VOTRE ORAL !
echo.
start http://localhost:3000
pause
