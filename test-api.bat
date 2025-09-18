@echo off
echo ==========================================
echo   KOUAK - Test API Backend
echo ==========================================
echo.

echo Test de l'API backend...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/me' -UseBasicParsing; Write-Host '✅ Backend répond (Status:' $response.StatusCode ')' } catch { Write-Host '❌ Backend erreur:' $_.Exception.Message }"

echo.
echo Test de création de compte...
echo Essayez maintenant de créer un compte dans votre navigateur.
echo.
echo ==========================================
echo Si le backend répond (Status: 401), c'est normal.
echo Cela signifie que l'API fonctionne.
echo ==========================================
pause
