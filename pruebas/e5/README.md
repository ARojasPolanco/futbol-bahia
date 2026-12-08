# E5.1 — Reportes, notificaciones y auditoría

**Fecha:** 8 de diciembre de 2026  
**Alcance:** reportes con evidencia, derecho a respuesta, notificaciones in-app, resolución administrativa, auditoría y guardado local de imágenes.

## Tests de componente y unidad

- `tests/lib/reports.test.ts`: categorías, validación de reportes, resolución y partes habilitadas.
- `tests/components/report-form.test.tsx`: formulario de reporte.
- Tests anteriores de resultado, goleadores, disputas, podios, formatos, equipos, canchas, perfil y auth.

Resultado:

- **27 archivos de test**
- **74 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)

## Imágenes locales

Hasta configurar Cloudinary, las imágenes se guardan en:

- `public/uploads/profiles`
- `public/uploads/teams`
- `public/uploads/reports`
- `public/uploads/disputes`

La carpeta `public/uploads` está ignorada por Git. En un deploy con disco efímero las imágenes se pierden al reiniciar; cuando estén las credenciales, el mismo código usa Cloudinary automáticamente.

### Avatar de perfil

- La foto de perfil se muestra como un círculo de **5 cm × 5 cm**.
- Verificado en el navegador: **188,97 px × 188,97 px** y `border-radius: 50%`.
- Aplica al perfil público y a Mi cuenta.

## Testeo manual

Entorno local:

- Next.js en `http://localhost:3001`
- Postgres en Docker, puerto `5433`
- `ADMIN_EMAILS=perfil.prueba@futbolbahia.test`

### 1. Foto de perfil local

1. Se ingresó como `perfil_prueba`.
2. Se abrió `/cuenta/perfil`.
3. Se subió una imagen.
4. Se guardó en `public/uploads/profiles/<uuid>.jpg`.
5. La base guardó `/uploads/profiles/<uuid>.jpg`.
6. El perfil público mostró la imagen en un círculo de 5 cm.

### 2. Reporte

1. Se abrió `/reportes/crear?equipo=atletico-prueba`.
2. Se eligió **Conducta**, se escribió el motivo y se adjuntó una imagen.
3. El reporte quedó **Abierto** y con evidencia.
4. `otro_jugador`, capitán de Atlético Prueba, recibió la notificación **“Reportaron a tu equipo”**.
5. Desde el detalle respondió con su versión.
6. El reporte pasó a **Respondido**.
7. El admin lo resolvió desde `/admin/reportes` con una nota.
8. Reportero y reportado recibieron la notificación de resolución.
9. `/admin/auditoria` mostró:
   - `report.created`
   - `report.responded`
   - `report.resolved`

## Capturas

### 1. Avatar de perfil de 5 cm

![Avatar 5 cm](01-avatar-5cm.jpeg)

### 2. Centro de notificaciones

![Notificaciones](02-notificaciones.jpeg)

### 3. Reporte y derecho a respuesta

![Reporte](03-reporte-derecho-respuesta.jpeg)

### 4. Bandeja de reportes del admin

![Admin reportes](04-admin-reportes.jpeg)

### 5. Auditoría

![Auditoría](05-auditoria.jpeg)

## Pendientes de E5

- Sanciones: advertencia, suspensión, pérdida de puntos, restricción y ban.
- Bloqueo de acciones por sanción activa.
- Apelaciones.
- Preferencias de notificación y envío por email.
- Registro de entrega de notificaciones.
- Panel de administración completo de usuarios y equipos.
- Métricas operativas.
