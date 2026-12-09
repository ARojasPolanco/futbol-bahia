param(
  [string]$OutDir = "backups"
)

$ErrorActionPreference = "Stop"

$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
New-Item -ItemType Directory -Force -Path $OutDir | Out-Null
$file = Join-Path $OutDir "futbol-bahia-$stamp.sql"

docker compose exec -T db pg_dump -U postgres -d futbol_bahia |
  Out-File -FilePath $file -Encoding utf8

Write-Host "Backup creado: $file"
