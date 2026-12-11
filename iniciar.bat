@echo off
setlocal
cd /d "%~dp0"

if not exist ".env" (
    copy ".env.example" ".env" >nul
    if errorlevel 1 (
        echo No se pudo crear .env a partir de .env.example.
        pause
        exit /b 1
    )
    echo Se creo .env con la configuracion local de ejemplo.
)

echo Iniciando IncidentAI. La primera ejecucion puede tardar varios minutos...
docker compose up -d --build
if errorlevel 1 (
    echo No se pudo iniciar la aplicacion. Comprueba Docker y la configuracion de .env.
    pause
    exit /b 1
)

set "FRONTEND_PORT="
for /f "tokens=2 delims=:" %%P in ('docker compose port frontend 80') do set "FRONTEND_PORT=%%P"
if not defined FRONTEND_PORT (
    echo No se pudo obtener el puerto del frontend. Consulta docker compose ps.
    pause
    exit /b 1
)

echo Abriendo http://localhost:%FRONTEND_PORT%/
start "" "http://localhost:%FRONTEND_PORT%/"
endlocal
