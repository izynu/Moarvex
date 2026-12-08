@echo off
setlocal DisableDelayedExpansion
set "ELECTRON_RUN_AS_NODE=1"
"%~dp0..\..\..\..\Moarvex.exe" --expose-internals "%~dp0..\..\..\app.asar\moa\node_modules\@moarvex\desktop-host\lib\cli.js" %*
exit /b %errorlevel%
