# Bugs corregidos — QA beta

## 1. Docker local no leía `.env.local`

**Síntoma:** `localhost:3000` no reconocía `ADMIN_EMAILS` y el panel de administración redirigía al inicio.

**Causa:** Compose solo tomaba variables del entorno del host y varias estaban definidas vacías.

**Corrección:** `env_file: .env.local` opcional y eliminación de variables vacías que pisaban el archivo.

**Verificación:**

```text
docker compose exec app printenv ADMIN_EMAILS
perfil.prueba@futbolbahia.test
```

## 2. Login de prueba deshabilitado en Docker

**Síntoma:** la app Docker no permitía entrar sin Google porque `NODE_ENV=production`.

**Corrección:** `AUTH_DEV_LOGIN_LOCAL=true` en Compose. El login de prueba sigue bloqueado en producción salvo que se habilite explícitamente.

**Verificación:** el formulario “Solo desarrollo” aparece en `localhost:3000`.

## 3. Imágenes subidas en runtime daban 404 en Docker

**Síntoma:** una foto subida después del build se guardaba en `public/uploads`, pero Next standalone no la servía.

**Corrección:** ruta `app/uploads/[...path]/route.ts`, con validación de carpeta y nombre de archivo.

**Verificación:**

```text
POST /cuenta/perfil -> /uploads/profiles/<uuid>.jpg
GET /uploads/profiles/<uuid>.jpg -> 200
```

## 4. Equipo archivado podía postularse a un partido

**Síntoma:** `createMatch` validaba el estado del equipo, pero `applyToMatch` no.

**Corrección:** `applyToMatch` bloquea equipos suspendidos o archivados.

## 5. Reportes propios no mostraban el jugador reportado

**Síntoma:** en `/reportes` aparecía “Jugador reportado” en lugar del nombre.

**Corrección:** `getReportsForUser` ahora incluye el usuario reportado y la lista muestra nombre y `@usuario`.

**Verificación:** el reporte de Atlético Prueba muestra el nombre del equipo y ya no el texto genérico.
