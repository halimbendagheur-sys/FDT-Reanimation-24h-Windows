@echo off
chcp 65001 >nul
title FDT Reanimation 24h - Creation EXE Windows 10/11
color 0B

echo ============================================================
echo   FDT Reanimation 24h - Generation Installateur .EXE
echo ============================================================
echo.

where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Node.js n'est pas installe.
    echo Telechargez Node.js LTS depuis: https://nodejs.org/
    pause
    exit /b 1
)

if not exist "C:\FDT" mkdir "C:\FDT" >nul 2>nul
if not exist "C:\FDT\Data.json" (
    if exist "dist\data\Data.json" copy /Y "dist\data\Data.json" "C:\FDT\Data.json" >nul
)

echo [1/2] Installation de Electron et electron-builder...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec npm install. Verifiez votre connexion Internet.
    pause
    exit /b 1
)

echo [2/2] Generation des fichiers .exe (NSIS + Portable)...
call npx electron-builder --win nsis portable --config electron-builder.json
if %ERRORLEVEL% NEQ 0 (
    echo [ERREUR] Echec de generation du programme .exe.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   TERMINE ! Fichiers .exe disponibles dans: release\
echo ============================================================
if exist "release" explorer "release"
pause
