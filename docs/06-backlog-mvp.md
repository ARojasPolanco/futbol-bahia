# 06 — Backlog MVP

## 1. Definición de MVP

El MVP es una **beta cerrada** con el loop principal funcionando de punta a punta:

> Un capitán crea su equipo, invita jugadores, consigue un partido con cancha, horario y precio, se juega, se carga el resultado, el rival lo confirma y la tabla se actualiza. Cada jugador tiene un perfil presentable con nombre de jugador, 3 fotos, puntos fuertes y estadísticas.

**Decisiones aplicadas:** PWA mobile-first, MVP sin traspasos, resultados con confirmación del rival y auto-confirmación a las 48 h, perfiles de canchas cargados a mano con reserva externa, y pagos solo como registro de precio y estado.

El MVP no incluye traspasos, pagos online, torneos especiales, chat ni aplicación nativa. Esas funciones están en V1/V2.

### Criterio de salida de la beta

- 8 a 10 equipos reales y al menos 3 perfiles de canchas cargados.
- 20 partidos oficiales validados.
- Un capitán puede completar el loop sin ayuda del equipo fundador.
- Un jugador completa su perfil con nombre de jugador, 3 fotos y ve sus estadísticas y puntos fuertes.
- Una disputa de resultado se puede resolver con evidencia.
- Un reporte se puede recibir, responder y sancionar.
- La tabla y el palmarés son correctos después de una corrección.
- No hay errores P0 abiertos.
- Términos, privacidad y reglamento publicados.

## 2. Convenciones

- **Prioridad:** P0 = indispensable para la beta; P1 = necesario para operar bien, puede ir en la primera iteración posterior; P2 = deseable.
- **Tamaño:** S = 1-2 días; M = 3-5 días; L = 6-10 días; XL = más de 10 días.
- **Dependencias:** se indican con el ID de la tarea.
- Los tamaños son relativos y deben recalibrarse con el equipo real.

## 3. Resumen de épicas

| Épica | Objetivo | Tareas | Fase |
|---|---|---|---|
| E00 | Fundaciones de producto | 6 | Beta |
| E01 | Identidad y perfiles | 8 | Beta |
| E02 | Equipos y plantel | 10 | Beta |
| E03 | Invitaciones y registro | 6 | Beta |
| E04 | Jugadores libres y guests | 8 | Beta |
| E05 | Partidos | 10 | Beta |
| E06 | Perfiles de canchas | 4 | Beta |
| E07 | Resultados y disputas | 9 | Beta |
| E08 | Temporada, tabla y palmarés | 10 | Beta |
| E09 | Goles y estadísticas | 6 | Beta |
| E10 | Reportes, sanciones y apelaciones | 9 | Beta |
| E11 | Notificaciones | 5 | Beta |
| E12 | Administración y soporte | 8 | Beta |
| E13 | Calidad, legal y lanzamiento | 6 | Beta |

---

## E00 — Fundaciones de producto

**Objetivo:** cerrar las definiciones que bloquean el diseño y la construcción.

**Criterio de salida:** existe un documento aprobado de reglamento, decisiones, pantallas y criterios de prueba.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T00.1 | Cerrar decisiones D01-D12 | Acta con las decisiones tomadas y sus consecuencias. | P0 | S | — |
| T00.2 | Escribir el reglamento de temporada v1 | Documento público con puntos, desempates, elegibilidad, ventanas y sanciones. | P0 | M | T00.1 |
| T00.3 | Redactar términos, privacidad y política de datos v1 | Documentos legales revisados y publicables. | P0 | M | T00.1 |
| T00.4 | Mapa de pantallas y wireframes de los flujos 1 a 13 | Wireframes de baja fidelidad aprobados, incluido el perfil de jugador. | P0 | L | T00.2 |
| T00.5 | Plan de pruebas y criterios de salida de beta | Matriz de casos críticos y checklist de lanzamiento. | P0 | M | T00.4 |
| T00.6 | Identidad visual mínima y sistema de componentes | Paleta, tipografía, estados y componentes base. | P1 | M | T00.4 |

---

## E01 — Identidad y perfiles

**Objetivo:** que una persona pueda crear una cuenta, completar su perfil deportivo y ser encontrada.

**Criterio de salida:** registro, verificación, login, perfil y búsqueda funcionan con datos reales. El perfil muestra nombre de jugador, `usuario#hashtag` secundario, carrusel de 3 fotos y avatar de respaldo.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T01.1 | Registro con email y verificación | La cuenta se crea y se verifica por email. | P0 | M | T00.4 |
| T01.2 | Login, logout y recuperación de contraseña | El usuario puede entrar y recuperar el acceso. | P0 | M | T01.1 |
| T01.3 | Perfil deportivo y nombre de jugador | Nombre de jugador, fecha de nacimiento, pie hábil, posiciones, modo de juego, disponibilidad y zona. | P0 | M | T01.1 |
| T01.4 | Identificador `usuario#hashtag` y búsqueda | El identificador es único, se muestra como dato secundario y se puede buscar de forma exacta. | P0 | M | T01.3 |
| T01.5 | Onboarding libre/equipo | El usuario elige su situación y recibe el siguiente paso correcto. | P0 | S | T01.3 |
| T01.6 | Estados de cuenta y bloqueo por sanción | Suspendido y baneado no pueden ejecutar acciones críticas. | P0 | M | T01.2 |
| T01.7 | Privacidad y preferencias básicas | El usuario controla qué datos ve el público, incluidas sus fotos. | P1 | S | T01.3 |
| T01.8 | Carrusel de 3 fotos, portada y moderación | El jugador sube hasta 3 fotos, ordena el carrusel y la portada se usa en tarjetas y búsqueda. | P0 | M | T01.3 |

---

## E02 — Equipos y plantel

**Objetivo:** que un capitán cree un equipo y lo mantenga operativo.

**Criterio de salida:** un equipo se crea, se completa, se edita y aparece públicamente.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T02.1 | Crear equipo | Nombre, logo, formato, zona y cantidad de integrantes. | P0 | L | T01.3 |
| T02.2 | Editar equipo y logo | El capitán actualiza datos con validaciones y auditoría. | P0 | M | T02.1 |
| T02.3 | Perfil público del equipo | Plantel, estadísticas, palmarés y estado. | P0 | M | T02.1 |
| T02.4 | Gestión de plantel | Agregar, quitar y listar jugadores con reglas. | P0 | L | T02.1 |
| T02.5 | Capitán y subcapitán | Designar, reemplazar y mostrar roles. | P0 | M | T02.4 |
| T02.6 | Límites por formato y estado incompleto | El equipo no juega oficiales si no cumple el mínimo. | P0 | M | T02.4 |
| T02.7 | Sucesión de capitán | Si el capitán desaparece, se ofrece la capitanía. | P1 | M | T02.5 |
| T02.8 | Equipo suspendido o archivado | Se bloquean acciones y se conserva el historial. | P0 | S | T02.1 |
| T02.9 | Historial de plantel | Altas y bajas con fecha y motivo. | P1 | M | T02.4 |
| T02.10 | Puntos fuertes definidos por el capitán | El capitán elige hasta 3 etiquetas por jugador y temporada, con catálogo y auditoría. | P0 | S | T02.4 |

---

## E03 — Invitaciones y registro

**Objetivo:** que un equipo incorpore jugadores existentes y nuevos sin fricción.

**Criterio de salida:** ambos tipos de invitación funcionan, expiran y respetan cupos.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T03.1 | Buscar e invitar usuario existente | El capitán envía una invitación buscando por `usuario#hashtag`. | P0 | M | T01.4, T02.4 |
| T03.2 | Generar link o código de registro | El capitán comparte un link de un solo uso. | P0 | M | T02.1 |
| T03.3 | Bandeja de invitaciones | El invitado acepta, rechaza o deja pendiente. | P0 | M | T03.1 |
| T03.4 | Expiración, revocación y cupos | Las invitaciones vencen y no superan el plantel. | P0 | M | T03.3 |
| T03.5 | Vinculación automática al equipo | El nuevo usuario queda ligado al equipo que lo invitó. | P0 | M | T03.2, T01.1 |
| T03.6 | Notificaciones de invitación | Se avisa al invitado y al capitán. | P0 | S | T03.3 |

---

## E04 — Jugadores libres y participantes sin registro

**Objetivo:** que un equipo complete un partido con jugadores puntuales y que el libre tenga historial.

**Criterio de salida:** un libre recibe una invitación, juega, vuelve a estar libre y ve su historial.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T04.1 | Perfil de jugador libre | Estado visible, condiciones y disponibilidad. | P0 | M | T01.3 |
| T04.2 | Disponibilidad semanal y por partido | El jugador declara cuándo puede jugar. | P0 | M | T04.1 |
| T04.3 | Buscador de jugadores libres | Filtrar por posición, zona y disponibilidad. | P0 | M | T04.2 |
| T04.4 | Invitación de libre a un partido | El capitán lo invita hasta 3 horas antes. | P0 | M | T04.3, T05.6 |
| T04.5 | Corte de 3 horas y retorno automático | El libre vuelve a estarlo al terminar el partido. | P0 | M | T04.4, T07.7 |
| T04.6 | Historial de partidos como libre | Se ve equipo, resultado y goles. | P0 | M | T04.4 |
| T04.7 | Guests con avatar predeterminado | El capitán crea un participante sin registro. | P0 | M | T05.6 |
| T04.8 | Límites y validaciones de guests | Máximo 3, no duplicados, no dos equipos el mismo día. | P0 | S | T04.7 |

---

## E05 — Partidos

**Objetivo:** que un equipo consiga rival con cancha, fecha, hora, precio y condiciones claras.

**Criterio de salida:** se publica un partido abierto, se recibe una postulación, se acepta y queda confirmado.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T05.1 | Crear partido | Formato, fecha, hora, cancha, precio, condiciones y declaración de reserva. | P0 | L | T06.2 |
| T05.2 | Publicar invitación abierta | El partido aparece para que otros equipos se postulen. | P0 | M | T05.1 |
| T05.3 | Postulaciones y perfil del postulante | El capitán ve plantel, historial y sanciones del equipo. | P0 | L | T05.2, T02.3 |
| T05.4 | Aceptar, rechazar y confirmar | Se elige un rival y el resto se rechaza automáticamente. | P0 | M | T05.3 |
| T05.5 | Invitación directa a un equipo | Se envía una propuesta a un equipo concreto. | P0 | M | T05.1 |
| T05.6 | Detalle del partido y alineación | Plantel, invitados, goleadores y estado. | P0 | M | T05.4 |
| T05.7 | Cancelar y reprogramar | Se aplican plazos y penalizaciones. | P1 | M | T05.4 |
| T05.8 | Cierre de cambios a 3 horas | No se agregan ni quitan jugadores después del corte. | P0 | S | T05.6 |
| T05.9 | No-show y walkover | Se registra el 3-0 y la sanción. | P0 | M | T07.7 |
| T05.10 | Validaciones de superposición y elegibilidad | No hay dos partidos al mismo tiempo ni equipos inelegibles. | P0 | M | T05.1 |

---

## E06 — Perfiles de canchas

**Objetivo:** que el capitán encuentre la cancha, sepa cómo reservarla y deje registro de dónde se juega. La reserva la hace el equipo por su cuenta.

**Criterio de salida:** el administrador carga canchas a mano; el capitán elige una, indica fecha y hora, declara que reservó el turno y publica el partido.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T06.1 | Alta y edición de canchas | El administrador crea y actualiza perfiles de canchas. | P0 | M | T00.4 |
| T06.2 | Perfil público de cancha | Nombre, dirección, zona, mapa, contacto, formatos, fotos, precio de referencia y cómo reservar. | P0 | M | T06.1 |
| T06.3 | Sugerir una cancha nueva | El capitán propone una cancha y el admin la revisa. | P1 | S | T06.2 |
| T06.4 | Advertencia de cancha y horario duplicado | Si hay otro partido en la misma cancha y horario, se avisa sin bloquear. | P0 | M | T05.1 |

---

## E07 — Resultados y disputas

**Objetivo:** que la tabla refleje resultados confiables.

**Criterio de salida:** un capitán carga el resultado, el rival confirma o disputa, y la tabla se actualiza solo cuando corresponde.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T07.1 | Habilitar carga al terminar el partido | Solo se puede cargar cuando corresponde. | P0 | S | T05.4 |
| T07.2 | Formulario de resultado y goleadores | Marcador, goles, autogoles y observaciones. | P0 | L | T07.1 |
| T07.3 | Confirmación del rival | El rival confirma y el resultado se valida. | P0 | M | T07.2 |
| T07.4 | Auto-confirmación a las 48 horas | Si no hay respuesta, se confirma. | P0 | M | T07.3 |
| T07.5 | Disputa con evidencia | El rival disputa y adjunta pruebas. | P0 | L | T07.3 |
| T07.6 | Bandeja de disputas | Soporte ve casos, evidencia y plazos. | P0 | M | T07.5 |
| T07.7 | Validación y actualización de tabla | El resultado validado suma puntos y recalcula posiciones. | P0 | M | T07.3, T08.2 |
| T07.8 | Corrección administrativa versionada | Un admin corrige con motivo y auditoría. | P0 | M | T07.7 |
| T07.9 | Bloqueo de doble carga y concurrencia | Dos cargas simultáneas no generan dos resultados. | P0 | M | T07.2 |

---

## E08 — Temporada, tabla y palmarés

**Objetivo:** que la competencia tenga una tabla clara, premios y continuidad.

**Criterio de salida:** la temporada se crea, la tabla se calcula, los 3 primeros tienen insignia a partir de 5 partidos y el cierre deja palmarés.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T08.1 | Crear y configurar temporada | Nombre, fechas, reglas y estado. | P0 | M | T00.2 |
| T08.2 | Cálculo de posiciones | PJ, PG, PE, PP, GF, GC, DG y puntos derivados de partidos validados. | P0 | L | T07.3 |
| T08.3 | Tabla pública | Orden, filtros y detalle por equipo. | P0 | M | T08.2 |
| T08.4 | Desempates | Puntos, DG, GF, resultado entre sí, fair play y final para el 1.º si se organiza. | P0 | M | T08.2 |
| T08.5 | Insignias de top 3 | Iconos dinámicos desde 5 partidos oficiales validados. | P0 | M | T08.3 |
| T08.6 | Cierre y palmarés | Congelar, calcular premios con mínimo 5 partidos y publicar. | P0 | L | T08.4 |
| T08.7 | Reset y nueva temporada | Archivar y crear la siguiente. | P0 | M | T08.6 |
| T08.8 | Historial de temporadas | Ver temporadas anteriores en el perfil. | P1 | M | T08.6 |
| T08.9 | Indicador de fair play | Se muestra sin sumar puntos. | P1 | M | T08.3 |
| T08.10 | Final de desempate | Partido especial organizado por administración que define al campeón sin sumar puntos de temporada; si termina empatado, se define por penales. | P1 | M | T08.4 |

---

## E09 — Goles y estadísticas

**Objetivo:** que jugadores y equipos tengan números confiables.

**Criterio de salida:** los goles cargados se validan, la tabla de goleadores se actualiza y el historial es visible. El perfil del jugador muestra estadísticas calculadas y puntos fuertes.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T09.1 | Validación de goles | Los goles se confirman junto con el resultado. | P0 | M | T07.7 |
| T09.2 | Tabla de goleadores | Ranking por temporada con desempates, con nombre de jugador. | P0 | M | T09.1 |
| T09.3 | Estadísticas de equipo y jugador | PJ, goles, promedio, historial y racha. | P0 | M | T09.1 |
| T09.4 | Historial de partidos | Lista cronológica con resultado y participación. | P0 | M | T09.1 |
| T09.5 | Asistencias y MVP | Se agregan como estadísticas opcionales. | P1 | M | T09.3 |
| T09.6 | Perfil estadístico del jugador | Ficha con PJ, goles, promedio, temporadas, historial y puntos fuertes visibles. | P0 | M | T09.3, T02.10 |

---

## E10 — Reportes, sanciones y apelaciones

**Objetivo:** que los conflictos tengan un proceso justo y trazable.

**Criterio de salida:** un reporte se crea, se notifica, se responde, se resuelve, se apela y queda auditado.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T10.1 | Crear reporte | Tipo, descripción, partido y evidencia. | P0 | M | T07.7 |
| T10.2 | Notificar y derecho a respuesta | El reportado recibe aviso y puede responder. | P0 | M | T10.1 |
| T10.3 | Cola de soporte y estados | Bandeja con prioridad, plazos y responsables. | P0 | L | T10.1 |
| T10.4 | Catálogo de sanciones | Advertencia, suspensión, puntos, restricción y ban. | P0 | M | T00.2 |
| T10.5 | Aplicar y mostrar sanción | La sanción se ve en el perfil y bloquea acciones. | P0 | M | T10.4 |
| T10.6 | Apelación | El sancionado apela y otro admin revisa. | P0 | M | T10.5 |
| T10.7 | Bloqueo por sanción | No se puede jugar, postular o cargar si hay sanción activa. | P0 | M | T10.5 |
| T10.8 | Auditoría y evidencia | Todo el caso queda registrado y protegido. | P0 | M | T10.3 |
| T10.9 | Reporte de resultado erróneo | Se distingue de la disputa normal y abre corrección. | P0 | M | T07.8 |

---

## E11 — Notificaciones

**Objetivo:** que las personas se enteren de lo importante sin depender de WhatsApp.

**Criterio de salida:** las notificaciones críticas llegan in-app y por email, con registro de entrega.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T11.1 | Centro de notificaciones in-app | Lista, detalle y estado leído. | P0 | M | E01 |
| T11.2 | Emails transaccionales | Invitaciones, resultados, sanciones y cancelaciones. | P0 | M | E01 |
| T11.3 | Catálogo de eventos y disparadores | Cada evento crítico tiene su notificación. | P0 | M | E03, E05, E07, E10 |
| T11.4 | Preferencias y críticas no desactivables | El usuario elige lo no crítico. | P1 | S | T11.1 |
| T11.5 | Reintentos y registro de entrega | Se puede auditar qué se envió y qué falló. | P1 | S | T11.2 |

---

## E12 — Administración y soporte

**Objetivo:** que la operación diaria no dependa de tocar la base de datos.

**Criterio de salida:** soporte puede gestionar usuarios, equipos, partidos, reportes y canchas desde un panel.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T12.1 | Panel de usuarios y equipos | Buscar, ver, suspender y editar. | P0 | L | E01, E02 |
| T12.2 | Suspender y banear | Con motivo, duración y notificación. | P0 | M | T12.1 |
| T12.3 | Moderar nombres y logos | Aprobar, rechazar y pedir cambios. | P0 | M | T02.2 |
| T12.4 | Gestionar temporadas y perfiles de canchas | Alta, edición y cierre. | P0 | M | E06, E08 |
| T12.5 | Bandeja de reportes y disputas | Ver, responder y resolver. | P0 | L | T07.6, T10.3 |
| T12.6 | Auditoría | Historial de acciones sensibles. | P0 | M | T12.1 |
| T12.7 | Roles y permisos de staff | Soporte, moderación, admin y finanzas. | P0 | M | T12.1 |
| T12.8 | Métricas operativas | Partidos, reportes, tiempos y sanciones. | P1 | M | T12.5 |

---

## E13 — Calidad, legal y lanzamiento

**Objetivo:** salir a la beta sin riesgos evitables.

**Criterio de salida:** beta cerrada con soporte, respaldo, métricas y documentos legales.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T13.1 | Publicar términos y privacidad | Documentos accesibles y aceptados en el registro. | P0 | S | T00.3 |
| T13.2 | Consentimiento y edad mínima | Validación de edad y consentimiento. | P0 | S | T13.1 |
| T13.3 | Backups, seguridad y rate limiting | Protección básica y recuperación. | P0 | L | E01 |
| T13.4 | Analítica de eventos | Medir activación, partidos y retención. | P0 | M | E05, E07 |
| T13.5 | Beta cerrada y soporte | Grupo inicial, canal de soporte y playbook. | P0 | M | E12 |
| T13.6 | Plan de lanzamiento y adquisición inicial | Primeros 10 equipos y 3 perfiles de canchas. | P1 | M | T13.5 |

---

## 4. Fuera del MVP

- Traspasos y ventanas.
- Calificaciones y reputación.
- Pagos online, señas y reembolsos.
- Torneos especiales con valor económico.
- Chat interno.
- Aplicación nativa.
- Matchmaking automático.
- Multi-ciudad.
- Estadísticas avanzadas y visualizaciones.
- Panel para complejos.
- Gestión de disponibilidad y reserva de turnos.
- Integraciones con sistemas de reservas.

## 5. Riesgos de alcance

| Riesgo | Efecto | Mitigación |
|---|---|---|
| El MVP incluye demasiadas funciones | Se retrasa y no se valida el loop. | Congelar alcance; todo lo que no sea loop va a V1. |
| Canchas con datos incompletos o reservas externas que fallan | El partido no se juega donde se declaró. | Perfiles curados, declaración de reserva, advertencia de duplicados y reporte de problemas. |
| Resultados sin confirmación | La tabla pierde confianza. | Confirmación del rival y disputa son P0. |
| Guests sin control | Se distorsiona la competencia. | Límite de 3 y capitán responsable. |
| Soporte sin herramientas | Cuello de botella operativo. | Panel y playbook antes de abrir la beta. |
| Legal incompleto | Riesgo de datos, imagen y responsabilidad. | Términos y privacidad antes del registro público. |

## 6. Definición de terminado (MVP)

Una tarea está terminada cuando:

- Cumple el resultado esperado.
- Tiene pruebas de los casos críticos.
- Respeta las reglas de negocio y los permisos.
- Tiene estados de error y mensajes claros.
- Queda registrada en auditoría si es una acción sensible.
- Fue probada en mobile y desktop.
- No introduce errores P0.
