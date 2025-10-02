@echo off
echo ================================
echo  News Extractor - Prueba
echo ================================
echo.
echo Abriendo pagina de prueba en Chrome...
echo.
echo Despues de que se abra:
echo 1. Haz clic en el icono de la extension
echo 2. Deberas ver el titulo y la imagen extraidos
echo.

set "testPage=%~dp0test-page.html"

REM Intentar abrir Chrome en diferentes ubicaciones comunes
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" "%testPage%"
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" "%testPage%"
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" "%testPage%"
) else (
    echo No se pudo encontrar Chrome.
    echo Abre test-page.html manualmente en Chrome.
    pause
)