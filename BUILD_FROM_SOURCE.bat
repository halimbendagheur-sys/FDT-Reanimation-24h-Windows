@echo off
chcp 65001 >nul
title FDT Reanimation 24h - Windows 10/11 EXE Builder
color 0B

echo ============================================================
echo   FDT Reanimation 24h - Construction pour Windows 10 / 11
echo ============================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Node.js n'est pas installe sur cet ordinateur.
    echo Telechargez Node.js LTS depuis: https://nodejs.org/
    pause
    exit /b 1
)

echo [1/4] Verification de l'environnement...
if not exist "C:\FDT" (
    mkdir "C:\FDT" >nul 2>nul
)

echo [2/4] Installation des dependances (Electron + Builder)...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec de npm install. Verifiez votre connexion Internet.
    pause
    exit /b 1
)
call npm install --save-dev electron electron-builder
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec d'installation de Electron.
    pause
    exit /b 1
)

echo [3/4] Compilation de l'application...
call npm run build
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec de la compilation Vite.
    pause
    exit /b 1
)

echo [4/4] Generation des fichiers .exe (Installateur NSIS + Portable)...
call npx electron-builder --win nsis portable --config electron-builder.json
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec de generation du fichier .exe.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   TERMINE ! Vos programmes Windows 10/11 sont dans: release\
echo ============================================================
if exist "release" explorer "release"
pause
