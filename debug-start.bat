@echo off
echo ===========================================
echo   KOUAK - Debug et Test
echo ===========================================
echo.

echo 1. Nettoyage des processus...
taskkill /f /im node.exe >nul 2>&1

echo 2. Test Backend seul...
start "Backend Test" cmd /k "cd backend && npm run dev"

echo Attendez 10 secondes que le backend demarre...
timeout /t 10 /nobreak > nul

echo 3. Test de connectivite backend...
curl -s http://localhost:5000/api/auth/me >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend OK sur localhost:5000
) else (
    echo ❌ Backend inaccessible
)

curl -s http://192.168.1.75:5000/api/auth/me >nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend OK sur reseau:5000
) else (
    echo ❌ Backend inaccessible sur reseau
)

echo.
echo 4. Demarrage Frontend local d'abord...
start "Frontend Local" cmd /k "cd frontend && npm start"

echo Patientez 30 secondes pour le frontend...
timeout /t 30 /nobreak > nul

echo.
echo ===========================================
echo   TESTS A EFFECTUER:
echo ===========================================
echo 1. Testez http://localhost:3000
echo 2. Creez un compte et connectez-vous  
echo 3. Verifiez le nouveau design sombre
echo 4. Si OK, on teste le reseau ensuite
echo ===========================================
pause
