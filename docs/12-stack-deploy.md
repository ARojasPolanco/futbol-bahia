# 12 — Stack y despliegue

## 1. Servicios definidos

| Servicio | Rol | Estado |
|---|---|---|
| **Render free** | Producción de la app Next.js con Docker. | Definido. |
| **Vercel** | Previews y verificación de builds. | Definido. |
| **Neon** | Postgres de producción. | Definido. |
| **Cloudinary** | Imágenes de perfil, equipos y canchas. | Definido. |
| **Hostinger** | Dominio y DNS. | Definido: solo dominio. |
| **Docker** | Desarrollo local y runtime de producción en Render. | Definido. |

## 2. Flujo de despliegue

```
Desarrollo local (Docker + Postgres)
        ↓
Repositorio
        ↓
Vercel (preview por PR)
        ↓
Render free (app en producción, Docker)
        ↓
Neon (Postgres)
Cloudinary (imágenes)
Hostinger (dominio y DNS)
```

- **Vercel** se usa para previews y para validar el build en cada PR. No es el hosting de producción.
- **Render free** corre el contenedor Docker de la app.
- **Neon** entrega la base Postgres con SSL.
- **Cloudinary** almacena y sirve las imágenes.
- **Hostinger** administra el dominio y el DNS.

## 3. Docker

El Dockerfile tiene tres etapas:

- `dev`: desarrollo con hot reload.
- `builder`: build de producción.
- `runner`: imagen final con Next.js standalone.

### Desarrollo con Docker

```bash
docker compose -f docker-compose.dev.yml up --build
```

La app queda en `http://localhost:3000` y Postgres en `localhost:5433`.

### Modo producción local

```bash
docker compose up --build
```

### Solo Postgres

```bash
docker compose up -d db
```

### Importante

Render usa el Dockerfile. Vercel **no** usa el Dockerfile: ahí se ejecuta el build nativo de Next.js para previews.

## 4. Variables de entorno

| Variable | Dónde se usa | Nota |
|---|---|---|
| `DATABASE_URL` | App y migraciones | Neon en producción; Postgres local en Docker. |
| `AUTH_SECRET` | Auth | Secreto de Auth.js. |
| `AUTH_TRUST_HOST` | Auth | `true` en Render. |
| `AUTH_GOOGLE_ID` | Auth | Cliente OAuth de Google. |
| `AUTH_GOOGLE_SECRET` | Auth | Secreto OAuth de Google. |
| `AUTH_DEV_LOGIN` | Auth | Solo local. Nunca en producción. |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Cliente y servidor | Público. |
| `CLOUDINARY_API_KEY` | Servidor | Secreto. |
| `CLOUDINARY_API_SECRET` | Servidor | Secreto. |
| `CRON_SECRET` | Servidor | Protege el endpoint de tareas programadas. |
| `EMAIL_API_KEY` | Servidor | Se define si se usa email transaccional. |

Los secretos no se guardan en el repositorio. Se configuran en Render, Vercel y el entorno local.

## 5. Pasos para desplegar en Render

El repo incluye `render.yaml` con el servicio Docker en plan free.

1. Crear la base en Neon y copiar la `DATABASE_URL`.
2. Crear un **Web Service** en Render desde el repositorio.
3. Elegir runtime **Docker** y plan **Free**.
4. Configurar el health check en `/api/health`.
5. Cargar las variables de entorno.
6. Ejecutar las migraciones contra Neon:

   ```bash
   DATABASE_URL="postgresql://..." npm run db:migrate
   ```

7. En Hostinger, apuntar el dominio a Render con el CNAME indicado.
8. En Google Cloud, agregar el redirect URI:

   ```
   https://tu-dominio.com/api/auth/callback/google
   ```

### Limitaciones de Render free

- El servicio se duerme por inactividad.
- La primera request después de dormir puede tardar.
- No hay disco persistente.
- Para el MVP es aceptable, pero hay que medir la experiencia.

## 6. Tareas programadas

El MVP necesita tres plazos:

1. **Auto-confirmación de resultados a las 48 horas.**
2. **Cierre de cambios a las 3 horas antes del partido.**
3. **Cierre de temporada.**

El cierre de cambios se valida en el momento de la acción. La auto-confirmación y el cierre de temporada necesitan un job o un chequeo programado.

Opciones:

- **GitHub Actions programado** que llame a un endpoint protegido de Render.
- **Vercel Cron**, si se usa Vercel para producción en el futuro.
- Un scheduler externo.

Recomendación inicial: GitHub Actions cada 15 minutos contra un endpoint `/api/cron` protegido con `CRON_SECRET`. Render free puede estar dormido; el job lo despierta y ejecuta la tarea.

## 7. Cloudinary

- Las imágenes se suben a Cloudinary.
- Next.js las muestra con `next/image` y el dominio `res.cloudinary.com` habilitado.
- La subida se hace desde el servidor con las credenciales de Cloudinary.
- El formulario de perfil acepta una imagen de hasta 4 MB y la recorta a 512×512.
- No se guardan imágenes binarias en Postgres; se guarda la URL.

## 8. Pendientes de confirmar

1. Credenciales de Google OAuth.
2. Proveedor de email.
3. Confirmar GitHub Actions como scheduler.
4. Definir el flujo de subida a Cloudinary.
