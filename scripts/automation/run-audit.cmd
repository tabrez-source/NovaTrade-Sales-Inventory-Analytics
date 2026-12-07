@echo off
setlocal
rem Run from any CMD directory; the helper resolves paths relative to this file.
powershell.exe -NoLogo -NoProfile -File "%~dp0run-audit.ps1"
exit /b %ERRORLEVEL%
