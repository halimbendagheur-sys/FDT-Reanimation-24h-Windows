@echo off
chcp 65001 >nul
title FDT Reanimation 24h - Lancement Windows 10/11
set "APP_HTML=%~dp0dist\index.html"
if not exist "%APP_HTML%" (
    echo [ERREUR] Fichier dist\index.html introuvable.
    pause
    exit /b 1
)
if not exist "C:\FDT" mkdir "C:\FDT" >nul 2>nul

where msedge >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    start "" msedge --app="file:///%APP_HTML:\=/%" --window-size=1440,900
    exit /b 0
)

if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app="file:///%APP_HTML:\=/%" --window-size=1440,900
    exit /b 0
)

if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app="file:///%APP_HTML:\=/%" --window-size=1440,900
    exit /b 0
)

if exist "C:\Program Files\Google\Chrome\Application\chrome.exe" (
    start "" "C:\Program Files\Google\Chrome\Application\chrome.exe" --app="file:///%APP_HTML:\=/%" --window-size=1440,900
    exit /b 0
)

start "" "%APP_HTML%"
