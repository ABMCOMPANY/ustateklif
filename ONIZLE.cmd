@echo off
cd /d "%~dp0"
set "NODE=node"
if exist "..\..\work\node.exe" set "NODE=..\..\work\node.exe"
"%NODE%" qa\preview.mjs
if errorlevel 1 pause
