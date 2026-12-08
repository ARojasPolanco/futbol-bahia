# E5.1 y E5.2 — Reportes, sanciones, notificaciones y auditoría

**Fecha:** 8 de diciembre de 2026  
**Alcance:** reportes con evidencia, derecho a respuesta, notificaciones in-app, resolución administrativa, auditoría, guardado local de imágenes, sanciones, bloqueo por sanción activa en partidos e invitaciones, apelaciones, email solo para sanciones y panel de administración con métricas, usuarios y equipos.

## Tests de componente y unidad

- `tests/lib/reports.test.ts`: categorías, validación de reportes, resolución y partes habilitadas.
- `tests/lib/sanctions.test.ts`: vigencia, bloqueos por tipo, validación de sanciones y apelaciones.
- `tests/lib/email.test.ts`: configuración, contenido y envío de emails de sanción.
- `tests/components/report-form.test.tsx`: formulario de reporte.
- Tests anteriores de resultado, goleadores, disputas, podios, formatos, equipos, canchas, perfil y auth.

Resultado:

- **29 archivos de test**
- **84 tests pasaron**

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

### 3. Sanción con bloqueo y apelación

1. El admin aplicó una **restricción** a `otro_jugador` hasta el 20/12.
2. El usuario recibió la notificación.
3. Al intentar crear un partido, el sistema mostró: **“Tenés una sanción activa que bloquea crear o gestionar partidos.”**
4. El usuario apeló desde `/sanciones`.
5. El admin aceptó la apelación.
6. La sanción pasó a **Revocada** y el bloqueo dejó de aplicar.

### 4. Pérdida de puntos y reversión

1. El admin aplicó **-3 puntos** a Bahía FC en F5.
2. La tabla F5 pasó de **22 a 19 puntos**.
3. El capitán apeló la sanción.
4. El admin aceptó la apelación.
5. La sanción quedó revocada y la entrada de puntos pasó a `reversed`.
6. La tabla volvió a **22 puntos**.

### 5. Email solo para sanciones

- Los reportes, respuestas y apelaciones generan solo notificación in-app.
- Las sanciones y sus revocaciones intentan enviar email con Resend.
- Sin credenciales, el email queda registrado como `not_configured` y la notificación in-app funciona igual.
- Configuración:
  - `RESEND_API_KEY`
  - `EMAIL_FROM`
  - `NEXT_PUBLIC_APP_URL`
- El centro de notificaciones muestra el estado del email de cada sanción.

### 6. Panel de administración

1. `/admin` mostró métricas: jugadores, equipos, partidos, reportes abiertos, disputas, sanciones y apelaciones.
2. `/admin/usuarios` listó usuarios con equipo, rol y sanciones activas, con búsqueda por nombre, usuario o email.
3. `/admin/equipos` listó plantel, formatos, capitán y sanciones.
4. Se cambió **Deportivo Tercero** a archivado y después a incompleto.
5. Cada cambio quedó auditado como `team.status_changed`.

### 7. Suspensión en invitaciones

1. Se aplicó una **suspensión** a un jugador sin equipo.
2. Se generó un link de registro para Bahía FC.
3. El jugador suspendido abrió el link e intentó unirse.
4. El sistema respondió: **“Tenés una suspensión activa y no podés unirte a un equipo.”**
5. La misma validación bloquea:
   - Invitar jugadores a un equipo.
   - Invitar jugadores libres a un partido.
   - Aceptar invitaciones de equipo.
   - Aceptar invitaciones de jugador libre.
   - Aparecer en alineaciones.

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

### 6. Bloqueo por sanción activa

![Bloqueo por sanción](06-bloqueo-sancion.jpeg)

### 7. Mis sanciones

![Mis sanciones](07-mis-sanciones.jpeg)

### 8. Administración de sanciones y apelaciones

![Admin sanciones](08-admin-sanciones.jpeg)

### 9. Tabla después de revertir la pérdida de puntos

![Tabla revertida](09-tabla-sancion-revertida.jpeg)

### 10. Estado del email de sanción

![Email de sanción](10-email-sancion.jpeg)

### 11. Panel de administración

![Panel](11-panel-admin.jpeg)

### 12. Administración de usuarios

![Admin usuarios](12-admin-usuarios.jpeg)

### 13. Administración de equipos

![Admin equipos](13-admin-equipos.jpeg)

### 14. Suspensión al aceptar una invitación

![Invitación suspendida](14-invitacion-suspendida.jpeg)

## Pendientes de E5

- Probar el envío real de email con credenciales de Resend.
- Probar Cloudinary con credenciales.
