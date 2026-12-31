@echo off
cd /d "%~dp0"
set "NODE=node"
if exist "..\..\work\node.exe" set "NODE=..\..\work\node.exe"
"%NODE%" qa\run.mjs && "%NODE%" qa\finance-upgrade.mjs && "%NODE%" qa\browser.mjs
if errorlevel 1 (echo TEST FAILED) else (echo TEST PASS)
pause
