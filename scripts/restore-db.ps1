param(
  [Parameter(Mandatory = $true)]
  [string]$File
)

$ErrorActionPreference = "Stop"

if (-not (Test-Path $File)) {
  throw "No existe el archivo: $File"
}

$confirm = Read-Host "Esto reemplaza los datos actuales. Escribí RESTAURAR para continuar"
if ($confirm -ne "RESTAURAR") {
  Write-Host "Restauración cancelada."
  exit 1
}

Get-Content -Raw $File |
  docker compose exec -T db psql -U postgres -d futbol_bahia

Write-Host "Restauración terminada desde: $File"
