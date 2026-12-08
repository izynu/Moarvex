@echo off
setlocal DisableDelayedExpansion
set "signTool=%MOARVEX_DESKTOP_WINDOWS_SIGNTOOL%"
set "certificateFile=%MOARVEX_DESKTOP_WINDOWS_CER_FILE%"
set "tokenPin=%MOARVEX_DESKTOP_WINDOWS_TOKEN_PIN%"
set "keyContainer=%MOARVEX_DESKTOP_WINDOWS_KEY_CONTAINER%"
set "targetFile=%MOARVEX_DESKTOP_WINDOWS_SIGN_TARGET%"
set "appendSignature="
if "%MOARVEX_DESKTOP_WINDOWS_SIGN_APPEND%"=="1" set "appendSignature=/as"
set "MOARVEX_DESKTOP_WINDOWS_SIGNTOOL="
set "MOARVEX_DESKTOP_WINDOWS_CER_FILE="
set "MOARVEX_DESKTOP_WINDOWS_TOKEN_PIN="
set "MOARVEX_DESKTOP_WINDOWS_KEY_CONTAINER="
set "MOARVEX_DESKTOP_WINDOWS_SIGN_TARGET="
set "MOARVEX_DESKTOP_WINDOWS_SIGN_APPEND="
set "signTool=" & set "certificateFile=" & set "tokenPin=" & set "keyContainer=" & set "targetFile=" & set "appendSignature=" & "%signTool%" sign /v /fd sha256 /f "%certificateFile%" /kc "[{{%tokenPin%}}]=%keyContainer%" /csp "eToken Base Cryptographic Provider" %appendSignature% "%targetFile%"
exit /b %errorlevel%
