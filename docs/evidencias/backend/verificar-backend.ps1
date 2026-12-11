# Genera evidencias reales del backend con PostgreSQL (RFC-006).
#
# Usa un proyecto de Docker Compose AISLADO ("incidentai-evidencia", puerto 8099).
# Tiene sus propios contenedores, red y volumen pgdata; no toca la instalacion
# de la demo ("incidentai") ni sus datos. Solo levanta db, backend y frontend
# (no descarga el modelo de IA).
#
# Uso (PowerShell, con Docker Desktop abierto, desde la raiz del repositorio):
#   powershell -ExecutionPolicy Bypass -File docs\evidencias\backend\verificar-backend.ps1
#
# Resultado: docs\evidencias\backend\postgresql-AAAA-MM-DD.txt
# Al terminar deja el proyecto detenido SIN borrar su volumen. Para borrarlo:
#   docker volume rm incidentai-evidencia_pgdata

$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [Text.Encoding]::UTF8  # leer bien la salida UTF-8 de docker
$root = Resolve-Path (Join-Path $PSScriptRoot '..\..\..')
Set-Location $root

$project = 'incidentai-evidencia'
$port = 8099
$base = "http://127.0.0.1:$port"
$outFile = Join-Path $PSScriptRoot ("postgresql-{0}.txt" -f (Get-Date -Format 'yyyy-MM-dd'))
$lines = New-Object System.Collections.Generic.List[string]

function Write-Log([string]$text) {
    Write-Host $text
    $lines.Add($text)
}

function Invoke-Compose {
    # Variables de ejemplo (solo desarrollo); APP_PORT del proceso tiene prioridad.
    $env:APP_PORT = "$port"
    & docker compose -p $project --env-file .env.example @args
    if ($LASTEXITCODE -ne 0) { throw "docker compose $args fallo (codigo $LASTEXITCODE)" }
}

function Invoke-Api([string]$method, [string]$path, [string]$body = $null) {
    $params = @{ UseBasicParsing = $true; Method = $method; Uri = "$base$path" }
    if ($body) {
        $params.ContentType = 'application/json; charset=utf-8'
        $params.Body = [Text.Encoding]::UTF8.GetBytes($body)
    }
    try {
        $r = Invoke-WebRequest @params
        return [pscustomobject]@{ Status = [int]$r.StatusCode; Body = $r.Content }
    } catch {
        $resp = $_.Exception.Response
        if (-not $resp) { throw }
        $reader = New-Object IO.StreamReader($resp.GetResponseStream())
        return [pscustomobject]@{ Status = [int]$resp.StatusCode; Body = $reader.ReadToEnd() }
    }
}

function Step([string]$title, [string]$method, [string]$path, [string]$body = $null, [int]$expected) {
    $r = Invoke-Api $method $path $body
    $ok = if ($r.Status -eq $expected) { 'OK' } else { 'FALLO' }
    Write-Log ""
    Write-Log "## $title"
    Write-Log "$method $path $(if ($body) { $body })"
    Write-Log "Esperado: $expected | Obtenido: $($r.Status) | $ok"
    if ($r.Body -match '<title>(.*?)</title>') {
        Write-Log "Respuesta: pagina HTML con titulo '$($Matches[1])'"
    } elseif ($r.Body) {
        Write-Log "Respuesta: $($r.Body)"
    }
    if ($ok -eq 'FALLO') { $script:failures++ }
    return $r
}

function Wait-Health {
    for ($i = 0; $i -lt 60; $i++) {
        try {
            $r = Invoke-Api 'GET' '/health'
            if ($r.Status -eq 200) { return }
        } catch { }
        Start-Sleep -Seconds 3
    }
    throw "El backend no respondio 200 en /health a tiempo"
}

function Invoke-Psql([string]$sql) {
    $out = & docker compose -p $project --env-file .env.example exec -T db psql -U incidentai -d incidentai -c $sql
    if ($LASTEXITCODE -ne 0) { throw "psql fallo (codigo $LASTEXITCODE)" }
    Write-Log ($out -join "`n")
}

$script:failures = 0
Write-Log "# Evidencia backend con PostgreSQL"
Write-Log "Fecha: $(Get-Date -Format 'yyyy-MM-dd HH:mm zzz')"
Write-Log "Commit: $(git rev-parse HEAD) (rama $(git branch --show-current))"
$dirty = git status --porcelain
Write-Log "Cambios sin confirmar: $(if ($dirty) { 'si' } else { 'no' })"
Write-Log "Docker: $(docker version --format '{{.Server.Version}}')"
Write-Log "Proyecto Compose aislado: $project | URL: $base"

Write-Host "`nConstruyendo e iniciando db, backend y frontend (puede tardar)..."
Invoke-Compose up -d --build db backend frontend
Wait-Health

Write-Log ""
Write-Log "## Contenedores"
Write-Log ((& docker compose -p $project --env-file .env.example ps -a) -join "`n")

Step 'Salud API y BD' 'GET' '/health' -expected 200 | Out-Null
Step 'Swagger (documentacion OpenAPI disponible)' 'GET' '/docs' -expected 200 | Out-Null

$created = Step 'Crear incidencia valida' 'POST' '/api/incidents' '{"title":"Evidencia backend","description":"Prueba de persistencia en PostgreSQL"}' -expected 201
$id = ($created.Body | ConvertFrom-Json).id

Step 'Validacion 422: titulo vacio' 'POST' '/api/incidents' '{"title":"   ","description":"x"}' -expected 422 | Out-Null
Step 'Validacion 422: estado inexistente' 'PATCH' "/api/incidents/$id" '{"status":"cerrada"}' -expected 422 | Out-Null
Step 'Consultar detalle' 'GET' "/api/incidents/$id" -expected 200 | Out-Null
Step 'Cambiar estado a en_proceso' 'PATCH' "/api/incidents/$id" '{"status":"en_proceso"}' -expected 200 | Out-Null
Step 'ID inexistente' 'GET' '/api/incidents/2147483646' -expected 404 | Out-Null

Write-Log ""
Write-Log "## Consulta directa a PostgreSQL (antes de recrear)"
Invoke-Psql "SELECT id, title, status, created_at, updated_at FROM incidents WHERE id = $id;"

Write-Log ""
Write-Log "## Persistencia: docker compose down (SIN -v) y up -d"
Invoke-Compose down
Write-Log "down ejecutado (volumen ${project}_pgdata conservado)"
Invoke-Compose up -d db backend frontend
Wait-Health
$after = Step 'Consultar la misma incidencia tras recrear los contenedores' 'GET' "/api/incidents/$id" -expected 200
$afterItem = $after.Body | ConvertFrom-Json
if ($afterItem.status -eq 'en_proceso' -and $afterItem.title -eq 'Evidencia backend') {
    Write-Log "Persistencia: OK (mismo ID $id, mismo titulo y estado en_proceso)"
} else {
    Write-Log "Persistencia: FALLO"
    $script:failures++
}

Write-Log ""
Write-Log "## Consulta directa a PostgreSQL (despues de recrear)"
Invoke-Psql "SELECT id, title, status FROM incidents WHERE id = $id;"

Step 'Eliminar la incidencia de prueba' 'DELETE' "/api/incidents/$id" -expected 204 | Out-Null
Step 'Consultar la incidencia eliminada' 'GET' "/api/incidents/$id" -expected 404 | Out-Null

Invoke-Compose down
Write-Log ""
Write-Log "Proyecto detenido sin borrar el volumen. Fallos: $script:failures"

[IO.File]::WriteAllText($outFile, ($lines -join "`r`n") + "`r`n", (New-Object Text.UTF8Encoding $false))
Write-Host "`nEvidencia guardada en $outFile"
if ($script:failures -gt 0) { exit 1 }
