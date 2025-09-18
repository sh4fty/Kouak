@echo off
echo ==========================================
echo   KOUAK - Diagnostic Complet
echo ==========================================
echo.

echo 1. Nettoyage processus...
taskkill /f /im node.exe >nul 2>&1

echo 2. Test syntaxe backend...
cd backend
node -c server.js
if %errorlevel% neq 0 (
    echo ❌ Erreur syntaxe backend!
    pause
    exit
)
echo ✅ Syntaxe backend OK

echo.
echo 3. Demarrage backend...
start "Backend Debug" cmd /k "npm run dev"

echo Attente 10 secondes...
timeout /t 10 /nobreak > nul

echo.
echo 4. Test connexion backend...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/me' -UseBasicParsing; Write-Host '✅ Backend repond (Status: ' $response.StatusCode ')' } catch { Write-Host '❌ Backend ne repond pas:' $_.Exception.Message }"

echo.
echo 5. Si backend OK, demarrage frontend...
cd ..\frontend
start "Frontend Debug" cmd /k "npm start"

echo.
echo ==========================================
echo  DIAGNOSTIC TERMINE
echo ==========================================
echo.
echo Verifiez les fenetres de debug pour erreurs.
echo Puis testez: http://localhost:3000
echo.
pause
