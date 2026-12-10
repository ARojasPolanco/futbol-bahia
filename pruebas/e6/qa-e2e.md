# QA end-to-end — Beta

**Fecha:** 10 de diciembre de 2026  
**Entorno:** Docker local (`localhost:3000`), Postgres en Docker y Next.js de desarrollo para login de prueba.

## Resultado general

- Rutas públicas: **10/10 OK**.
- Rutas protegidas sin sesión: **14/14 redirigen a login**.
- Salud: **app + base OK**.
- Integridad de datos: **6/6 chequeos OK**.
- Permisos: admin accede a todo; jugador común es redirigido fuera de admin.
- Tests automatizados: **31 archivos, 89 tests**.
- Build y typecheck OK.

## Smoke de rutas

Script: `scripts/qa-smoke.ps1`.

| Ruta | Esperado | Resultado |
|---|---|---|
| `/` | 200 | OK |
| `/tabla` | 200 | OK |
| `/tabla?formato=F7` | 200 | OK |
| `/goleadores?formato=F5` | 200 | OK |
| `/podios` | 200 | OK |
| `/partidos` | 200 | OK |
| `/canchas` | 200 | OK |
| `/buscar` | 200 | OK |
| `/legal/terminos` | 200 | OK |
| `/legal/privacidad` | 200 | OK |
| `/api/health` | 200 + DB OK | OK |

Rutas protegidas sin sesión: `/admin`, usuarios, equipos, reportes, sanciones, disputas, resultados, analítica, auditoría, cuenta, reportes, sanciones, notificaciones y crear partido. Todas respondieron **307** hacia login.

## Permisos

| Caso | Resultado |
|---|---|
| Admin abre `/admin` y todas las secciones | OK |
| Admin abre usuarios, equipos, reportes, sanciones, disputas, resultados, analítica y auditoría | OK |
| Jugador común abre `/admin` | Redirigido a `/` |
| Jugador común abre `/admin/usuarios`, `/admin/sanciones`, `/admin/analitica` | Redirigido a `/` |
| Jugador común abre cuenta, reportes, sanciones y notificaciones | OK |

## Integridad de datos

| Chequeo | Resultado |
|---|---|
| Resultados confirmados oficiales sin puntos | 0 |
| Puntos activos de partidos no validados | 0 |
| Reportes respondidos sin texto | 0 |
| Sanciones activas vencidas | 0 |
| Formatos duplicados por equipo | 0 |
| Podios duplicados | 0 |

## Flujos cubiertos en fases anteriores

- Registro, username y perfil.
- Equipo, plantel, capitán e invitaciones.
- Canchas, partidos, postulaciones, invitaciones y guests.
- Resultado, confirmación, disputa, corrección y auto-confirmación.
- Tabla por formato, copas, podios y goleadores.
- Reportes, sanciones, bloqueos, apelaciones, notificaciones y auditoría.
- Legal, edad mínima, backups y analítica.

Evidencia: `pruebas/e3/`, `pruebas/e4/`, `pruebas/e5/`, `pruebas/e6/`.

## Bug encontrado y corregido

El contenedor local no leía `.env.local`, por lo que `ADMIN_EMAILS` quedaba vacío y el admin no funcionaba en `localhost:3000`.

Corrección:

- `docker-compose.yml` ahora usa `env_file: .env.local` opcional.
- Se quitaron las variables explícitas vacías que pisaban ese archivo.

Verificado: `docker compose exec app printenv ADMIN_EMAILS` devuelve el email configurado.

## Pendientes de QA

- Pruebas en dispositivos reales (Android/iOS).
- Pruebas de carga.
- Pruebas de email real con Resend.
- Pruebas de Cloudinary real.
- QA con 10 equipos y 3 complejos.
- Regresión P0/P1 durante la beta.
