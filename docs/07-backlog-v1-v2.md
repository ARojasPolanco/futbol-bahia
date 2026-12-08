# 07 — Backlog V1 y V2

Este documento cubre lo que queda fuera del MVP. La prioridad indica qué es necesario para cerrar cada fase, no una urgencia absoluta.

## V1 — Primera versión pública

**Objetivo:** agregar las funciones que hacen que la liga sea sostenible: traspasos, reputación, panel de complejos, notificaciones push y un piloto de torneo especial. El perfil del jugador suma asistencias, MVP, fair play y calificación promedio.

### E14 — Traspasos

**Resultado esperado:** un jugador puede cambiar de equipo durante una ventana, con consentimiento y límites.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T14.1 | Configurar ventana de traspasos | Fechas, estado y reglas por temporada. | P0 | M | E08 |
| T14.2 | Lista de jugadores transferibles | El capitán marca jugadores y el equipo los ve. | P0 | M | T14.1 |
| T14.3 | Oferta de un equipo a otro | El club destino inicia una propuesta. | P0 | M | T14.1 |
| T14.4 | Consentimiento del jugador | El jugador acepta o rechaza la propuesta. | P0 | M | T14.3 |
| T14.5 | Aceptación de origen y destino | Ambos clubes confirman. | P0 | M | T14.4 |
| T14.6 | Límites y validaciones | 3 altas/3 bajas, plantel mínimo, sanciones. | P0 | L | T14.5 |
| T14.7 | Bandeja de traspasos | Ver solicitudes, estados y vencimientos. | P0 | M | T14.3 |
| T14.8 | Historial de traspasos | Queda en el perfil del jugador y del equipo. | P1 | M | T14.5 |
| T14.9 | Notificaciones de traspaso | Avisos a jugador y clubes en cada paso. | P0 | S | E17 |
| T14.10 | Cierre y expiración | Las solicitudes pendientes se cierran con la ventana. | P0 | M | T14.1 |

**Criterio de salida:** un traspaso completo se hace de punta a punta y no se puede hacer fuera de la ventana.

### E15 — Reputación y calificaciones

**Resultado esperado:** los jugadores libres y los equipos tienen una reputación construida después de los partidos.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T15.1 | Calificación post-partido | El capitán califica al libre entre 24 y 72 horas. | P0 | M | E07 |
| T15.2 | Promedio y visualización | Se muestra en el perfil con cantidad de votos. | P0 | M | T15.1 |
| T15.3 | Criterios y anti-abuso | Puntualidad, actitud y nivel; límites por partido. | P0 | M | T15.1 |
| T15.4 | Reputación de equipo | Conducta, cumplimiento y fair play. | P1 | M | T15.2 |
| T15.5 | Historial de calificaciones | El usuario ve qué recibió y cuándo. | P1 | M | T15.2 |
| T15.6 | Moderación de reseñas | Reportar y ocultar comentarios abusivos. | P1 | M | T15.5 |

**Criterio de salida:** un jugador libre acumula calificaciones y no puede ser calificado antes de jugar.

### E16 — Panel de complejos

**Resultado esperado:** un complejo aliado gestiona su disponibilidad, turnos, reservas y precios sin intervención del administrador.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T16.1 | Alta de complejo y usuarios | El complejo tiene su propia cuenta y permisos. | P0 | M | E06 |
| T16.2 | Gestión de canchas y turnos | Crear, editar y bloquear turnos. | P0 | L | T16.1 |
| T16.3 | Calendario y bloqueos | Vista diaria/semanal y bloqueos por mantenimiento. | P0 | M | T16.2 |
| T16.4 | Precios y reglas | Precio por turno, seña y política de cancelación. | P0 | M | T16.2 |
| T16.5 | Reservas y cancelaciones | Ver partidos, cancelar y liberar turnos. | P1 | M | T16.3 |
| T16.6 | Reportes de ocupación | Turnos vendidos, ingresos y cancelaciones. | P1 | M | T16.5 |

**Criterio de salida:** un complejo puede operar su calendario sin que el admin cargue cada turno.

### E17 — Notificaciones push y WhatsApp

**Resultado esperado:** las alertas críticas llegan al celular.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T17.1 | Push web | Notificaciones en navegador y PWA. | P0 | M | E11 |
| T17.2 | Preferencias por canal | El usuario elige qué recibe y por dónde. | P1 | S | T17.1 |
| T17.3 | Plantillas de WhatsApp | Mensajes aprobados para invitaciones y recordatorios. | P1 | M | T17.1 |
| T17.4 | Opt-in y opt-out | Consentimiento explícito y baja. | P1 | S | T17.3 |
| T17.5 | Registro de entrega | Estado de envío y errores. | P1 | S | T17.1 |

### E18 — Estadísticas avanzadas

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T18.1 | Asistencias | Se cargan y se muestran por jugador. | P0 | M | E09 |
| T18.2 | MVP del partido | Un jugador destacado por partido. | P1 | M | E09 |
| T18.3 | Tarjetas y fair play | Registro de conducta y puntaje. | P1 | M | E10 |
| T18.4 | Rachas y comparativas | Historial y evolución. | P1 | M | E09 |
| T18.5 | Exportar estadísticas | CSV/PDF para equipos. | P2 | S | E09 |

### E19 — Torneos especiales (piloto)

**Resultado esperado:** la plataforma puede organizar un torneo con inscripción, fixture, resultados y premio.

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T19.1 | Crear torneo | Nombre, formato, fechas, cupo, fee y premio. | P0 | L | E08 |
| T19.2 | Inscripción de equipos | Postulación, cupo y confirmación. | P0 | M | T19.1 |
| T19.3 | Fixture y grupos | Generación manual o asistida. | P0 | L | T19.2 |
| T19.4 | Resultados del torneo | Carga y validación separada de la liga. | P0 | M | T19.3 |
| T19.5 | Plantel congelado | Bloqueo de altas y reemplazos avalados. | P0 | M | T19.2 |
| T19.6 | Premios e insignias | Campeón, subcampeón y goleador. | P1 | M | T19.4 |
| T19.7 | Pago manual de inscripción | Registro y confirmación de pago. | P0 | M | T19.2 |
| T19.8 | Cierre y liquidación | Resultado final y estado financiero. | P1 | M | T19.7 |

**Criterio de salida:** un torneo de 8 equipos se organiza completo sin planillas externas.

### E20 — Administración avanzada y finanzas

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T20.1 | Registro de ingresos y egresos | Movimientos por torneo y complejo. | P0 | M | T19.7 |
| T20.2 | Reembolsos manuales | Registro y aprobación. | P1 | M | T20.1 |
| T20.3 | Reportes operativos | Partidos, ocupación, sanciones y tiempos. | P0 | M | E12 |
| T20.4 | Rol de finanzas | Permisos separados del administrador. | P0 | M | T20.1 |
| T20.5 | Auditoría avanzada | Filtros, exportación y alertas. | P1 | M | E12 |
| T20.6 | Protocolo de crisis | Casos graves, prensa y comunicación. | P1 | M | T20.3 |

### E21 — Crecimiento y adquisición

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T21.1 | Links de referido | Un capitán invita y se mide la conversión. | P1 | M | E03 |
| T21.2 | Onboarding asistido de capitanes | Guía para los primeros 20 equipos. | P0 | M | E02 |
| T21.3 | Landing pública | Propuesta de valor, equipos y tabla. | P0 | M | E08 |
| T21.4 | SEO local | Páginas de liga, equipos y canchas. | P2 | M | T21.3 |
| T21.5 | Programa de complejos | Acuerdos y beneficios para complejos aliados. | P1 | M | E16 |
| T21.6 | Contenido y comunidad | Historias, resultados y jugadores destacados. | P2 | M | T21.3 |

---

## V2 — Monetización y escala

**Objetivo:** cobrar por torneos especiales, integrar pagos, agregar comunicación y preparar la expansión.

### E22 — Pagos online

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T22.1 | Integración con Mercado Pago | Checkout para señas e inscripciones. | P0 | L | E19 |
| T22.2 | Checkout de seña | El equipo paga al confirmar. | P0 | M | T22.1 |
| T22.3 | Split de pagos | Reparto entre plataforma y complejo. | P1 | L | T22.1 |
| T22.4 | Reembolsos | Total o parcial, con trazabilidad. | P0 | M | T22.1 |
| T22.5 | Conciliación | Cada pago impacta en el partido o torneo. | P0 | M | T22.1 |
| T22.6 | Facturación | Comprobantes y datos fiscales. | P0 | M | T22.1 |
| T22.7 | Antifraude | Límites, alertas y revisión manual. | P1 | M | T22.1 |

**Criterio de salida:** un equipo paga una seña, se confirma el turno y se puede reembolsar sin planillas.

### E23 — Chat y coordinación

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T23.1 | Chat de equipo | Canal interno para el plantel. | P0 | M | E02 |
| T23.2 | Chat de partido | Coordinación entre capitanes. | P0 | M | E05 |
| T23.3 | Moderación | Reportar mensajes y bloquear usuarios. | P0 | M | E10 |
| T23.4 | Notificaciones de chat | Avisos sin spam. | P1 | S | E17 |
| T23.5 | Bloqueo y silencio | Control de acoso. | P0 | S | T23.3 |

### E24 — Matchmaking

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T24.1 | Nivel de equipo | Cálculo a partir de resultados y trayectoria. | P0 | M | E08 |
| T24.2 | Recomendación de rivales | Por zona, formato, nivel y disponibilidad. | P0 | L | T24.1 |
| T24.3 | Disponibilidad de equipos | Calendario y preferencias. | P1 | M | E05 |
| T24.4 | Reputación en el matching | Priorizar equipos confiables. | P1 | M | E15 |
| T24.5 | Auto-match | Emparejamiento automático con confirmación. | P2 | L | T24.2 |

### E25 — Multi-ciudad

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T25.1 | Ciudades y zonas | Segmentación geográfica. | P0 | M | E06 |
| T25.2 | Temporadas por ciudad | Tablas y premios independientes. | P0 | L | E08 |
| T25.3 | Administración local | Roles por ciudad. | P1 | M | E12 |
| T25.4 | Rankings regionales | Comparación entre ciudades. | P1 | M | T25.2 |

### E26 — App y experiencia offline

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T26.1 | PWA instalable | Instalación y experiencia tipo app. | P0 | M | MVP |
| T26.2 | Carga offline de resultados | Guardar y sincronizar al volver la conexión. | P1 | L | T26.1 |
| T26.3 | Push nativo | Notificaciones en iOS/Android. | P1 | M | E17 |
| T26.4 | Publicación en tiendas | App nativa o envoltorio. | P2 | L | T26.1 |

### E27 — Integraciones

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T27.1 | API pública | Equipos y resultados para terceros. | P2 | L | V1 |
| T27.2 | Webhooks | Notificar cambios a sistemas externos. | P2 | M | T27.1 |
| T27.3 | Integración con reservas | Turnos sincronizados con complejos. | P2 | L | E16 |
| T27.4 | Importación de datos | Migrar equipos y resultados existentes. | P2 | M | V1 |

### E28 — Data y analítica avanzada

| ID | Tarea | Resultado esperado | Pri | Tam | Depende |
|---|---|---|---|---|---|
| T28.1 | Dashboard de producto | Activación, liquidez, retención y confianza. | P0 | M | E13 |
| T28.2 | Cohortes | Retención por equipo y por ciudad. | P1 | M | T28.1 |
| T28.3 | Experimentos | A/B testing de onboarding y matching. | P1 | M | T28.1 |
| T28.4 | Alertas | Caídas de partidos, reportes o pagos. | P1 | S | T28.1 |

---

## Orden recomendado

1. **V1.0:** traspasos, panel de complejos, push y reputación básica.
2. **V1.1:** torneo especial piloto y finanzas manuales.
3. **V2.0:** pagos online y facturación.
4. **V2.1:** chat y matchmaking.
5. **V2.2:** multi-ciudad y app/offline.

## Dependencias críticas

- Sin traspasos, la ventana de 3 meses no existe. Es la función que más diferencia a Fútbol Bahía de un fixture común.
- Sin panel de complejos, el administrador se convierte en cuello de botella.
- Sin pagos, los torneos especiales no escalan.
- Sin reputación, los jugadores libres no tienen confianza.
- Sin métricas, no se puede decidir qué construir después.
