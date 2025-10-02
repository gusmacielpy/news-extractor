@echo off
echo ================================
echo  News Extractor - Instalacion
echo ================================
echo.
echo Abriendo Chrome en la pagina de extensiones...
echo.
echo Recuerda:
echo 1. Activar "Modo de desarrollador"
echo 2. Hacer clic en "Cargar extension sin empaquetar"
echo 3. Seleccionar esta carpeta
echo.
pause

REM Intentar abrir Chrome en diferentes ubicaciones comunes
if exist "%ProgramFiles%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles%\Google\Chrome\Application\chrome.exe" chrome://extensions/
) else if exist "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" (
    start "" "%ProgramFiles(x86)%\Google\Chrome\Application\chrome.exe" chrome://extensions/
) else if exist "%LocalAppData%\Google\Chrome\Application\chrome.exe" (
    start "" "%LocalAppData%\Google\Chrome\Application\chrome.exe" chrome://extensions/
) else (
    echo No se pudo encontrar Chrome.
    echo Por favor abre Chrome manualmente y ve a chrome://extensions/
    pause
)