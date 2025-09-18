@echo off
cls
echo ==========================================
echo   KOUAK - REPARATION URGENTE
echo ==========================================
echo.

echo 1. Nettoyage complet...
taskkill /f /im node.exe >nul 2>&1

echo 2. Attente stabilisation...
timeout /t 3 /nobreak >nul

echo 3. Demarrage BACKEND...
cd backend
start "BACKEND-KOUAK" cmd /k "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process & npm run dev"

echo 4. Attente backend...
timeout /t 8 /nobreak >nul

echo 5. Demarrage FRONTEND...
cd ..\frontend
start "FRONTEND-KOUAK" cmd /k "Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope Process & npm start"

echo 6. Attente frontend...
timeout /t 10 /nobreak >nul

echo.
echo ==========================================
echo   REPARATION TERMINEE
echo ==========================================
echo.
echo Backend: Fenetre "BACKEND-KOUAK"
echo Frontend: Fenetre "FRONTEND-KOUAK"
echo.
echo Application: http://localhost:3000
echo.
echo Attendez "Compiled successfully!" puis testez !
echo.
pause
