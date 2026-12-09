@echo off
title Meet Virtuel - demarrage
cd /d "%~dp0"

if not exist "server\.env" (
  echo.
  echo  ERREUR : le fichier server\.env n'existe pas.
  echo  Copie server\.env.example en server\.env et mets-y tes cles LiveKit.
  echo.
  pause
  exit /b 1
)

echo.
echo  Arret des anciennes fenetres (node et cloudflared)...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM cloudflared.exe >nul 2>&1
timeout /t 2 /nobreak >nul

if not exist "server\node_modules" (
  echo  Installation des dependances de l'API ^(premiere fois^)...
  pushd server & call npm install & popd
)
if not exist "client\node_modules" (
  echo  Installation des dependances du site ^(premiere fois^)...
  pushd client & call npm install & popd
)

echo  Lancement de l'API...
start "1 - API" cmd /k "cd /d "%~dp0server" && npm start"

echo  Lancement du site...
start "2 - SITE" cmd /k "cd /d "%~dp0client" && npm run dev -- --port 5173 --strictPort"

timeout /t 6 /nobreak >nul

echo  Creation du lien public...
start "3 - LIEN PUBLIC" cmd /k "cloudflared tunnel --url http://localhost:5173"

echo.
echo  ============================================================
echo   C'est lance !
echo   - Sur ce PC : http://localhost:5173
echo   - Pour les autres : dans la fenetre "3 - LIEN PUBLIC",
echo     prends l'adresse https://....trycloudflare.com
echo.
echo   Ne ferme pas les fenetres 1, 2 et 3 pendant la reunion.
echo  ============================================================
echo.
pause
