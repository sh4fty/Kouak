@echo off
echo ==========================================
echo   KOUAK - Test de Connexion
echo ==========================================
echo.

echo 1. Verification backend...
timeout /t 5 /nobreak > nul

powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:5000/api/auth/me' -UseBasicParsing; Write-Host '✅ Backend actif (Status:' $response.StatusCode ')' } catch { Write-Host '❌ Backend non accessible:' $_.Exception.Message }"

echo.
echo 2. Verification frontend...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'http://localhost:3000' -UseBasicParsing; Write-Host '✅ Frontend actif (Status:' $response.StatusCode ')' } catch { Write-Host '❌ Frontend non accessible:' $_.Exception.Message }"

echo.
echo 3. Test complet...
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo ==========================================
echo Si tout est ✅, l'application fonctionne !
echo ==========================================
pause
