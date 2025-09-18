@echo off
title KOUAK - FIX JSON URGENT ORAL
color 0E
cls
echo ========================================
echo   🔧 KOUAK - FIX JSON URGENT 🔧
echo ========================================
echo.

echo [1] Arret processus...
taskkill /f /im node.exe >nul 2>&1

echo [2] JSON corrige !

echo [3] Backend...
cd backend
start "BACKEND-FIXE" cmd /k "title BACKEND FIXE & color 02 & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm run dev"
cd ..

timeout /t 8 /nobreak >nul

echo [4] Frontend avec JSON corrige...
cd frontend
start "FRONTEND-FIXE" cmd /k "title FRONTEND FIXE & color 06 & Set-ExecutionPolicy RemoteSigned -Scope Process >nul & npm start"
cd ..

timeout /t 15 /nobreak >nul

echo [5] Ouverture navigateur...
start http://localhost:3000

echo.
echo ========================================
echo   ✅ JSON CORRIGE - PRET ! ✅
echo ========================================
echo.
echo 🎯 http://localhost:3000
echo 🎓 BON ORAL !
echo.
pause
