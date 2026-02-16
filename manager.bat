
@echo off
chcp 65001 >nul
title TITAN ERP - Project Manager
color 0B

:MENU
cls
echo.
echo ========================================================
echo      TITAN ERP SYSTEM - Automation Tool
echo      أداة إدارة مشروع تايتن
echo ========================================================
echo.
echo   [1] Install Libraries (تثبيت المكتبات لأول مرة)
echo       Command: npm install
echo.
echo   [2] Run App (تشغيل التطبيق للتطوير)
echo       Command: npm run electron:dev
echo.
echo   [3] Build EXE (إنشاء ملف البرنامج النهائي)
echo       Command: npm run electron:build
echo.
echo   [4] Fix SQLite (إصلاح مشاكل قاعدة البيانات)
echo       Command: npm run postinstall
echo.
echo   [5] Exit (خروج)
echo.
echo ========================================================
echo.
set /p choice="Choose a number (اختر رقماً): "

if "%choice%"=="1" goto INSTALL
if "%choice%"=="2" goto RUN
if "%choice%"=="3" goto BUILD
if "%choice%"=="4" goto FIX
if "%choice%"=="5" exit

:INSTALL
cls
echo [INFO] Installing dependencies... (جاري تثبيت المكتبات)
echo -------------------------------------------------------
call npm install
echo.
echo [DONE] Completed.
pause
goto MENU

:RUN
cls
echo [INFO] Starting Application... (جاري تشغيل التطبيق)
echo -------------------------------------------------------
call npm run electron:dev
pause
goto MENU

:BUILD
cls
echo [INFO] Building EXE file... (جاري بناء الملف التنفيذي)
echo -------------------------------------------------------
call npm run electron:build
echo.
echo [DONE] Check the 'release' folder. (تفقد مجلد release)
pause
goto MENU

:FIX
cls
echo [INFO] Rebuilding Native Modules... (إصلاح المكتبات)
echo -------------------------------------------------------
call npm run postinstall
pause
goto MENU
