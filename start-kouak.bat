@echo off
echo Demarrage de l'application Kouak...
echo.

echo Verification des fichiers de configuration...
if not exist backend\.env (
    echo Creation du fichier .env...
    cd backend
    echo PORT=5000 > .env
    echo JWT_SECRET=kouak_super_secret_jwt_key_2024_change_in_production >> .env
    echo DB_PATH=./kouak.db >> .env
    echo NODE_ENV=development >> .env
    cd ..
    echo Fichier .env cree avec succes!
)

echo.
echo Demarrage du backend sur le port 5000...
start "Kouak Backend" cmd /k "cd backend && npm run dev"

echo Attente de 3 secondes...
timeout /t 3 /nobreak > nul

echo Demarrage du frontend sur le port 3000...
start "Kouak Frontend" cmd /k "cd frontend && npm start"

echo.
echo ============================================
echo  Application Kouak en cours de demarrage
echo ============================================
echo  Backend Local:   http://localhost:5000
echo  Backend Reseau:  http://172.27.144.1:5000
echo  Frontend Local:  http://localhost:3000
echo  Frontend Reseau: http://172.27.144.1:3000
echo ============================================
echo.
echo Les deux serveurs vont s'ouvrir dans des fenetres separees.
echo Appuyez sur une touche pour continuer...
pause > nul
