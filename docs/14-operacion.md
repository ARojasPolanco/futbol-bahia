# Operación y respaldo

## Entornos

- Local: Docker Compose con Postgres en `localhost:5433`.
- El contenedor local lee `.env.local` de forma opcional.
- `AUTH_DEV_LOGIN_LOCAL=true` habilita el login de prueba solo en el Docker local.
- Las imágenes subidas en runtime viven en `public/uploads` y se pierden al recrear el contenedor.
- Preview: Vercel.
- Producción: Render con Docker + Neon.
- Imágenes: Cloudinary en producción; local en desarrollo.

## Variables críticas

- `DATABASE_URL`
- `AUTH_SECRET`
- `AUTH_GOOGLE_ID` / `AUTH_GOOGLE_SECRET`
- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET`
- `RESEND_API_KEY` / `EMAIL_FROM`
- `NEXT_PUBLIC_APP_URL`
- `ADMIN_EMAILS`
- `CRON_SECRET`

## Backup

```powershell
.\scripts\backup-db.ps1
```

Genera `backups/futbol-bahia-<fecha>.sql`.

En producción, programar un backup diario con `pg_dump` contra Neon y
retención mínima de 14 días.

## Restauración

```powershell
.\scripts\restore-db.ps1 -File .\backups\futbol-bahia-20261209-120000.sql
```

Probar la restauración en una base vacía al menos una vez por mes. Un backup
sin restauración probada no cuenta.

## Salud y monitoreo

- `GET /api/health` responde estado de la app y de la base.
- Render y Neon tienen sus propios health checks.
- Revisar logs de Render después de cada deploy.
- Errores de UI: pantallas `app/error.tsx` y `app/global-error.tsx`.
- Errores de servidor: `instrumentation.ts` loguea JSON y envía a
  `MONITORING_WEBHOOK_URL` si está configurado.

## Analítica

- `/admin/analitica` muestra activación, perfiles completos, partidos,
  confirmación sin disputa, retención de 30 días y eventos.
- Los eventos se guardan en `analytics_events`.
- Eventos registrados: alta de usuario, perfil completo, equipo creado,
  partido creado, resultado enviado, resultado confirmado, reporte creado y
  sanción creada.

## Checklist de deploy

1. `npm test`
2. `npm run typecheck`
3. `npm run build`
4. `docker compose build`
5. `docker compose up -d app`
6. `GET /api/health`
7. `.\scripts\qa-smoke.ps1`
8. Revisar `/admin` y los flujos críticos.
9. Verificar migraciones aplicadas.

## Jobs pendientes

- Auto-confirmación a las 48 horas: hoy se ejecuta al abrir `/tabla`.
- Cierre de temporada: manual desde administración.
- Backups: manuales con `scripts/backup-db.ps1`; no se programa automatización por ahora.
