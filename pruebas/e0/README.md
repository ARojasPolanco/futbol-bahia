# E0 — Base, Docker y Postgres

**Fecha:** 7 de diciembre de 2026  
**Alcance:** proyecto Next.js, Docker, Postgres local, migraciones y health check.

## Qué se probó

- `npm run build` de Next.js.
- `docker compose build` de la imagen de producción.
- `docker compose up -d` con app + Postgres.
- Conexión de la app a Postgres.
- Migración de Drizzle.
- Creación de la tabla `users`.
- Health check en `/api/health`.

## Resultado

- Build de Next.js: OK.
- Imagen Docker: `futbol-bahia-app:latest`.
- App: `http://localhost:3000`.
- Postgres: `localhost:5433`.
- Health check: `{"status":"ok","service":"futbol-bahia",...}`.
- Migración: aplicada correctamente.
- Tabla `users`: creada con índices únicos de email, username y proveedor.

Evidencia completa: [`docker.txt`](docker.txt)

## Cómo reproducirlo

```bash
docker compose build
docker compose up -d
curl http://localhost:3000/api/health
```
