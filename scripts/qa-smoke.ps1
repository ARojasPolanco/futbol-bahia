$ErrorActionPreference = "Stop"
$base = "http://localhost:3000"
$failed = 0

$public = @(
  "/",
  "/tabla",
  "/tabla?formato=F7",
  "/goleadores?formato=F5",
  "/podios",
  "/partidos",
  "/canchas",
  "/buscar",
  "/como-funciona",
  "/faq",
  "/legal/terminos",
  "/legal/privacidad"
)

$protected = @(
  "/admin",
  "/admin/usuarios",
  "/admin/equipos",
  "/admin/reportes",
  "/admin/sanciones",
  "/admin/disputas",
  "/admin/resultados",
  "/admin/analitica",
  "/admin/auditoria",
  "/cuenta",
  "/reportes",
  "/sanciones",
  "/notificaciones",
  "/partidos/crear"
)

foreach ($route in $public) {
  $code = curl.exe -s -o NUL -w "%{http_code}" "$base$route"

  if ($code -eq "200") {
    Write-Host "OK   $route"
  } else {
    Write-Host "FAIL $route -> $code"
    $failed += 1
  }
}

foreach ($route in $protected) {
  $code = curl.exe -s -o NUL -w "%{http_code}" "$base$route"

  if ($code -eq "307" -or $code -eq "302") {
    Write-Host "OK   $route (redirige a login)"
  } else {
    Write-Host "FAIL $route -> $code"
    $failed += 1
  }
}

$health = curl.exe -s "$base/api/health" | ConvertFrom-Json

if ($health.status -eq "ok" -and $health.database -eq "ok") {
  Write-Host "OK   /api/health (app + base)"
} else {
  Write-Host "FAIL /api/health"
  $failed += 1
}

if ($failed -gt 0) {
  Write-Host "$failed chequeos fallaron."
  exit 1
}

Write-Host "Smoke QA OK."
