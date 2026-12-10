# 11 — Etapas de implementación

**Stack:** Next.js + Postgres (Neon) en Vercel. Cloudinary para imágenes.  
**Despliegue:** Render free (Docker) para producción, Vercel para previews, Neon, Cloudinary y Hostinger (dominio).  
**Estado:** E0 completado. E1.1 y E1.2 implementados; quedan fotos/moderación de E1. Siguiente: E2.

## 1. Cómo se trabaja

- Cada etapa es un **vertical slice desplegable**: no se acumula trabajo sin poder probarlo.
- Cada etapa tiene migraciones, datos de prueba locales y criterios de aceptación.
- Las reglas críticas se prueban antes de avanzar: puntos, permisos, elegibilidad, resultados.
- Se usa una feature flag para la beta.
- Cada PR tiene preview de despliegue.
- No se avanza a la siguiente etapa si la anterior no cumple su aceptación.

**Sobre seeds y secretos:** los seeds son datos de prueba para desarrollo y demos; no son datos reales y no se ejecutan en producción. Los secretos son variables de entorno del deploy, como la conexión a Postgres o la clave de auth; no se guardan en el repositorio y no son de REBIA.

## 2. Mapa de etapas

| Etapa | Duración | Resultado |
|---|---|---|
| **E0 — Base y convenciones** | 1 semana | Proyecto Next.js + Postgres funcionando con auth y deploy. |
| **E1 — Identidad y perfiles** | 1 semana | Registro, login, perfil deportivo con 3 fotos y búsqueda. |
| **E2 — Equipos, plantel e invitaciones** | 2 semanas | Capitán crea equipo, arma plantel, invita jugadores y define puntos fuertes. |
| **E3 — Canchas y partidos** | 2 semanas | Partido con cancha, fecha, hora, postulaciones y guests. |
| **E4 — Resultados, puntos y tabla** | 2 semanas | Resultado validado, tabla, insignias y cierre de temporada. |
| **E5 — Confianza y operación** | 1.5 semanas | Reportes, sanciones, apelaciones, admin y notificaciones. |
| **E6 — Beta cerrada y hardening** | 1.5 semanas | Beta con equipos reales, legal, métricas y soporte. |

**Total estimado:** 11 semanas con el equipo base.

## 3. Etapa 0 — Base y convenciones (1 semana)

**Estado:** completado. Next.js + Postgres + Docker + auth base + migraciones.

### Objetivo

Tener el esqueleto del proyecto con Next.js + Postgres y el mismo tipo de despliegue, antes de construir producto.

### Incluye

- Definir la base técnica del proyecto:
  - Versión de Next.js y router.
  - ORM y herramienta de migraciones.
  - Auth propia.
  - Storage para logos y fotos.
  - Email transaccional.
  - Jobs o cron para plazos automáticos.
  - Testing.
  - Pipeline de deploy.
- Repositorio, ramas y entornos: local, preview y producción.
- Variables de entorno y configuración del deploy, sin secretos en el repositorio.
- Migraciones iniciales y datos de prueba locales (opcional; nunca en producción).
- Layout base, navegación, estados de error y salud del sistema.
- Feature flags.
- CI: lint, typecheck, tests y preview por PR.
- Health check y logs.

### Modelo de datos

- Solo tablas base de autenticación y configuración.
- Convenciones de nombres, fechas, estados y auditoría.

### Aceptación

- La app despliega en el mismo tipo de pipeline que REBIA.
- Un usuario de prueba puede iniciar sesión.
- Las migraciones corren en local y en preview.
- Hay datos de prueba locales, si hacen falta.
- El CI pasa y cada PR tiene preview.
- Está documentado qué piezas se definieron y cuáles faltan.

### No incluye

- Equipos, partidos, tabla ni reportes.

### Riesgo principal

Si no definimos auth, storage, email o jobs en esta etapa, hay que resolverlo más tarde. No conviene descubrirlo en E3 o E5.

## 4. Etapa 1 — Identidad y perfiles (1 semana)

**Estado:** E1.1 y E1.2 implementados: auth con Google preparada, login de prueba local, `nombre#hashtag` con default `#FUTB`, perfil deportivo, búsqueda pública y perfil público. Pendiente para cerrar E1: onboarding libre/equipo, carrusel de hasta 3 fotos, portada obligatoria, moderación de fotos y Cloudinary real con credenciales.

### Objetivo

Que una persona pueda registrarse, verificar su cuenta, completar su perfil y ser encontrada.

### Incluye

- Registro con Google OAuth.
- Login y logout.
- Elección de `nombre#hashtag` después del registro.
- Email y contraseña quedan como método alternativo futuro.
- Onboarding: jugador libre o jugador con equipo.
- Perfil deportivo:
  - Nombre de jugador (visible).
  - Fecha de nacimiento, pie hábil.
  - Posiciones preferidas.
  - Formato y nivel de juego.
  - Disponibilidad y zona.
  - Avatar de respaldo.
- Identificador de búsqueda `usuario#hashtag`, mostrado como dato secundario.
- Búsqueda exacta por `usuario#hashtag`.
- Carrusel de hasta 3 fotos:
  - Portada obligatoria para completar el perfil.
  - Orden de las fotos y elección de la portada.
  - Moderación y estados `pendiente`, `aprobada`, `rechazada`.
- Estados de cuenta: activo, suspendido, baneado.
- Notificaciones in-app mínimas.
- Moderación de nombre de jugador y fotos.

### Modelo de datos

- `User` (con `display_name`, `username` y `hashtag`)
- `PlayerProfile`
- `PlayerPhoto`
- Preferencias de notificación básicas.

### Pantallas

- Registro, login y recuperación.
- Onboarding.
- Perfil propio y perfil público con carrusel de 3 fotos.
- Buscador de usuarios.

### Reglas que se prueban

- Una cuenta por persona.
- Edad mínima.
- Usuario suspendido no puede ejecutar acciones críticas.
- Búsqueda exacta por `usuario#hashtag`.
- `usuario#hashtag` es único; el nombre de jugador no.
- Máximo 3 fotos activas; la primera es la portada.
- Una foto o un nombre rechazado no se publica.

### Aceptación

- Un usuario se registra, verifica y completa su perfil con nombre de jugador.
- Puede buscar a otro usuario por `usuario#hashtag`.
- Sube 3 fotos, ordena el carrusel y la portada se usa en las tarjetas.
- Un administrador puede suspender una cuenta y moderar fotos o nombres.
- El perfil se ve bien en mobile y desktop.

### No incluye

- Equipos, invitaciones, partidos.

## 5. Etapa 2 — Equipos, plantel e invitaciones (2 semanas)

**Estado:** E2.1 implementado: crear/editar equipo, plantel, capitán/subcapitán, invitación a usuarios, link de registro, aceptar/rechazar/revocar y perfil público. Pendiente: notificaciones in-app, auditoría de acciones y moderación de logo. La prueba manual llegó a 3/5 jugadores; la activación con 5 está cubierta por tests unitarios.

### Objetivo

Que un capitán cree su equipo, arme el plantel e incorpore jugadores existentes o nuevos.

### Incluye

- Creación y edición de equipo:
  - Nombre, logo, formato principal, zona y colores.
- Perfil público del equipo.
- Plantel y roles:
  - Capitán.
  - Subcapitán.
  - Jugador.
- Puntos fuertes por jugador: el capitán elige hasta 3 etiquetas de un catálogo cerrado, por temporada, con auditoría.
- Límites de plantel por formato.
- Invitación a usuario existente.
- Link o código de registro para usuario nuevo.
- Aceptar, rechazar, revocar y expirar invitaciones.
- Cupos y estados del equipo.
- Moderación de nombre y logo.
- Notificaciones de invitación.

### Modelo de datos

- `Team`
- `TeamMembership`
- `Invitation`
- `PlayerStrength`
- `AuditLog` básico.

### Pantallas

- Crear y editar equipo.
- Perfil público del equipo.
- Gestión de plantel.
- Bandeja de invitaciones.
- Link de registro.

### Reglas que se prueban

- Un solo capitán activo.
- Un subcapitán activo.
- Una membresía activa por usuario.
- Límites mínimo y máximo del plantel.
- Invitaciones de un solo uso y con vencimiento.
- Un usuario suspendido no puede aceptar invitaciones.
- Solo el capitán define hasta 3 puntos fuertes por jugador y temporada.
- Los puntos fuertes no suman puntos ni modifican estadísticas.

### Aceptación

- Un capitán crea un equipo y lo deja activo.
- Invita a un usuario existente y ese usuario acepta.
- Genera un link y un usuario nuevo queda ligado al equipo.
- El equipo aparece públicamente con su plantel.
- El capitán define puntos fuertes y se ven en el perfil del jugador.
- El plantel respeta los límites del formato.

### No incluye

- Partidos, traspasos, estadísticas.

## 6. Etapa 3 — Canchas y partidos (2 semanas)

**Estado:** E3.2 implementado: perfiles de canchas, partidos abiertos, postulaciones, invitación directa a equipos, jugadores libres, guests, reprogramación, conflictos de horario y estado oficial/amistoso. Pendiente: prueba manual de duplicado de cancha/horario, notificaciones, historial de reprogramaciones y aprobación explícita del rival.

### Objetivo

Que un equipo consiga rival con cancha, fecha, hora, precio y condiciones.

### Incluye

- Perfiles de canchas cargados a mano por administración:
  - Nombre, dirección, zona, mapa, contacto.
  - Formatos, fotos, precio de referencia y cómo reservar.
- Creación de partido:
  - Formato, fecha, hora, cancha, precio y condiciones.
  - Declaración de reserva del turno.
- Invitación abierta con postulaciones.
- Invitación directa a un equipo.
- Aceptar o rechazar postulaciones.
- Ver perfil del equipo postulado.
- Advertencia de cancha y horario duplicado.
- Jugadores libres:
  - Búsqueda por posición, zona y disponibilidad.
  - Invitación a un partido hasta 3 horas antes.
- Guests:
  - Creación con avatar predeterminado.
  - Máximo 3 por partido.
- Cierre de cambios a 3 horas.
- Cancelación y reprogramación básica.

### Modelo de datos

- `Venue`
- `Match`
- `MatchApplication`
- `MatchParticipant`
- `GuestPlayer`
- Disponibilidad de jugador.

### Pantallas

- Directorio de canchas.
- Crear partido.
- Detalle del partido.
- Postulaciones.
- Buscador de jugadores libres.
- Gestión de guests.

### Reglas que se prueban

- Un partido no se publica sin cancha, fecha, hora y declaración de reserva.
- Solo se postula un equipo activo y con plantel mínimo.
- No hay dos partidos superpuestos para el mismo equipo.
- El libre no puede jugar para dos equipos el mismo día.
- Máximo 3 guests por partido.
- Cambios cerrados a 3 horas.

### Aceptación

- El admin carga una cancha.
- Un capitán publica un partido con cancha, fecha y hora.
- Otro equipo se postula y el partido se confirma.
- El capitán invita a un libre y a un guest.
- El sistema advierte si hay otro partido en la misma cancha y horario.

### No incluye

- Resultados, tabla, reportes, pagos.

## 7. Etapa 4 — Resultados, puntos y tabla (2 semanas)

**Estado:** E4.1 y E4.2 implementados: temporada activa, carga de resultado, confirmación, auto-confirmación a las 48 h, libro de puntos, tabla, divisiones F5/F7/F9/F11, copas de oro/plata/bronce, cierre de temporada con podios por formato, posiciones por formato en el perfil del equipo, tabla de goleadores, estadísticas de jugador, disputas con resolución administrativa, correcciones versionadas y estado oficial/amistoso. Pendiente: final de desempate opcional.

### Objetivo

Que la tabla sea confiable y que los puntos se calculen solos.

### Incluye

- Temporada: nombre, fechas, reglas y estado.
- Carga de resultado:
  - Marcador.
  - Goles, autogoles y goleadores.
- Confirmación del rival.
- Auto-confirmación a las 48 horas.
- Disputa con evidencia.
- Libro de puntos:
  - Entradas por partido validado.
  - Ajustes por sanción.
  - Anulación y recreación por corrección.
- Tabla de posiciones.
- Desempates.
- Insignias de top 3 desde 5 partidos.
- Tabla de goleadores con nombre de jugador.
- Perfil estadístico del jugador: PJ, goles, promedio, temporadas e historial.
- Puntos fuertes visibles en el perfil.
- Historial de partidos.
- Cierre de temporada y podios.
- Final de desempate opcional para el 1.º.
- Corrección administrativa auditada.

### Modelo de datos

- `Season`
- `ResultSubmission`
- `ResultVersion`
- `PointEntry`
- `Standing`
- `PlayerSeasonStat`
- `MatchEvent`
- `Award`
- `Badge`

### Pantallas

- Cargar resultado.
- Confirmar o disputar.
- Tabla de posiciones.
- Detalle de equipo y jugador.
- Tabla de goleadores.
- Cierre de temporada.
- Corrección de resultado.

### Reglas que se prueban

- Solo suman partidos oficiales validados.
- La tabla no muestra puntos provisionales.
- Walkover 3-0 y 3 puntos, sin goles individuales.
- Retiro: se mantienen los jugados; pendientes 3-0.
- Sanción con pérdida de puntos: ajuste negativo sin tocar GF/GC.
- Corrección: se anula la versión anterior y se recalcula.
- Las estadísticas del jugador se derivan de partidos validados y goles; no se editan a mano.
- Una corrección o anulación de partido recalcula PJ, goles y promedio.
- Los goles de guests no cuentan para la tabla individual.
- Insignias y podios desde 5 partidos.
- La final de desempate no suma puntos de temporada.

### Aceptación

- Un capitán carga un resultado y el rival lo confirma.
- Si el rival no responde en 48 horas, se auto-confirma.
- Una disputa se resuelve y la tabla se recalcula.
- Los puntos no se pueden editar a mano.
- La tabla y los goleadores son correctos después de una corrección.
- El perfil del jugador muestra PJ, goles y promedio correctos después de una corrección.
- El cierre deja podios y nueva temporada.

### No incluye

- Reportes, sanciones, admin completo.

## 8. Etapa 5 — Confianza y operación (1.5 semanas)

**Estado:** E5 completo salvo pruebas con credenciales externas: reportes con evidencia, derecho a respuesta, notificaciones in-app, bandeja de reportes, auditoría, guardado local de imágenes, sanciones (advertencia, suspensión, restricción, ban y pérdida de puntos), bloqueo por sanción activa en partidos e invitaciones, apelaciones, email solo para sanciones y panel de administración con métricas, usuarios y equipos. Pendiente: pruebas con credenciales de Cloudinary y Resend.

### Objetivo

Que soporte pueda resolver reportes y que la liga funcione sin tocar la base de datos.

### Incluye

- Reportes:
  - Comportamiento, pago, fair play y resultado erróneo.
  - Evidencia.
  - Notificación y derecho a respuesta.
- Sanciones:
  - Advertencia, suspensión, pérdida de puntos, restricción y ban.
  - Bloqueo de acciones.
- Apelaciones.
- Auditoría.
- Panel de administración:
  - Usuarios.
  - Equipos.
  - Partidos.
  - Reportes.
  - Canchas.
  - Temporadas.
- Notificaciones:
  - Catálogo de eventos.
  - In-app y email.
  - Preferencias.
  - Registro de entrega.
- Métricas operativas básicas.

### Modelo de datos

- `Report`
- `Evidence`
- `Sanction`
- `Appeal`
- `AuditLog`
- `Notification`
- `NotificationPreference`

### Pantallas

- Crear reporte.
- Bandeja de casos.
- Detalle de sanción.
- Apelación.
- Panel de administración.
- Centro de notificaciones.

### Reglas que se prueban

- El reporte no es visible para terceros.
- El reportado recibe notificación y puede responder.
- Una sanción activa bloquea las acciones correspondientes.
- Nadie resuelve un caso de su propio equipo.
- Toda acción sensible queda auditada.
- Las notificaciones críticas no se pueden desactivar.

### Aceptación

- Un reporte se crea, se notifica y se responde.
- Soporte aplica una sanción y el sancionado puede apelar.
- La sanción bloquea jugar, postular o crear partidos.
- El panel permite operar sin acceso directo a la base.
- La auditoría muestra quién hizo qué.

### No incluye

- Traspasos, pagos, torneos especiales.

## 9. Etapa 6 — Beta cerrada y hardening (1.5 semanas)

**Estado:** E6.1, E6.2 y E6.3 implementados: términos y privacidad, edad mínima 18, consentimiento, backups manuales, playbook de soporte, pantallas de error, analítica de activación/partidos/retención, monitoreo de errores con webhook opcional y QA end-to-end (rutas, permisos, integridad y bugs corregidos). Pendiente E6.4: backups automáticos, pruebas en dispositivos reales, carga, beta real y revisión legal.

### Objetivo

Salir a la beta con 8-10 equipos reales y 3 perfiles de canchas.

### Incluye

- Términos, privacidad y consentimiento.
- Validación de edad.
- QA end-to-end de todos los flujos.
- Pruebas de permisos y reglas.
- Backup y recuperación.
- Monitoreo y errores.
- Analítica de activación, partidos, resultados y retención.
- Playbook de soporte.
- Carga de 3 perfiles de canchas.
- Onboarding asistido de 10 equipos.
- Corrección de bugs P0 y P1.

### Aceptación

- 20 partidos oficiales validados.
- Una disputa resuelta con evidencia.
- Un reporte sancionado y apelado.
- La tabla es correcta después de una corrección.
- Los documentos legales están publicados.
- No hay errores P0 abiertos.
- El equipo fundador no necesita intervenir para completar el loop.

## 10. Después del MVP

No entra en estas etapas:

- Traspasos y ventanas.
- Reputación y calificaciones.
- Panel de complejos.
- Pagos online.
- Torneos especiales.
- Chat.
- Matchmaking.
- Multi-ciudad.
- App nativa.

Esas funciones se detallan en `07-backlog-v1-v2.md`.

## 11. Piezas técnicas a definir

No se copia código de REBIA. El proyecto es propio, con la misma tecnología y el mismo tipo de despliegue. Antes de empezar E0 hay que definir:

- Versión de Next.js y router.
- ORM y herramienta de migraciones.
- Auth propia o librería elegida.
- Storage para logos y fotos.
- Proveedor de email.
- Jobs o cron para:
  - Auto-confirmación a las 48 horas.
  - Cierre de cambios a las 3 horas.
  - Cierre de temporada.
- Testing.
- Pipeline de deploy y entornos.
- Dominio y certificados.

Si falta alguna pieza, se resuelve en E0.

## 12. Riesgos técnicos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| No hay jobs definidos | No se puede auto-confirmar ni cerrar ventanas. | Resolver en E0 con cron o cola. |
| Puntos calculados en varios lugares | Tabla inconsistente. | Un solo libro de puntos y recálculo. |
| Permisos dispersos | Acciones indebidas. | Matriz de permisos centralizada y tests. |
| Uploads sin storage | Logos y fotos se pierden. | Storage definido en E0. |
| Emails no llegan | Invitaciones y sanciones no se ven. | Proveedor, logs y reintentos. |
| Correcciones manuales | Se rompe la auditoría. | Corrección versionada, nunca edición directa. |
| Deploy distinto al de REBIA | Retrabajo. | Usar el mismo tipo de pipeline desde E0. |
