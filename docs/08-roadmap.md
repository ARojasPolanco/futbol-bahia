# 08 — Roadmap

## 1. Supuestos de planificación

- Equipo base: 1 responsable de producto/fundador, 1 diseñador UX/UI part-time, 2 desarrolladores full-stack y 1 QA/soporte part-time.
- Dedicación full-time para desarrollo.
- La primera ciudad es Bahía Blanca.
- La beta se hace con equipos y complejos aliados, no con lanzamiento masivo.
- Stack definida: Next.js + Postgres; Render free (Docker) para producción, Vercel para previews, Neon y Cloudinary.
- El detalle técnico por etapas está en `11-etapas-implementacion.md`.
- Los plazos son estimaciones para priorizar, no compromisos contractuales.

Si el equipo es más chico, los tiempos se multiplican. Si es más grande, se pueden paralelizar diseño, backend y operación, pero no la validación con usuarios.

## 2. Vista general

| Fase | Duración | Objetivo | Resultado |
|---|---|---|---|
| F0 — Discovery | 2 semanas | Cerrar decisiones y diseñar el loop | Reglamento, wireframes, alcance congelado |
| F1 — MVP Núcleo | 8-10 semanas | Equipo, partido, cancha y resultado | Un partido se juega y se valida |
| F2 — MVP Confianza | 4-6 semanas | Tabla, reportes, admin y notificaciones | Beta operable |
| F3 — Beta cerrada | 3-4 semanas | Probar con equipos reales | 20 partidos validados y aprendizaje |
| F4 — V1 | 8-10 semanas | Traspasos, reputación y complejos | Primera versión pública |
| F5 — V2 | 10-12 semanas | Pagos, torneos y escala | Monetización |

**Total estimado:** 35 a 44 semanas hasta V2, con el equipo base.

## 3. Fase 0 — Discovery (2 semanas)

### Objetivo

No construir hasta que el loop y las reglas estén claros.

### Entregables

- Decisiones D01-D23 cerradas o con recomendación y fecha de revisión (D01-D06 y D21-D23 ya definidas).
- Stack Next.js + Postgres validada y pipeline de deploy funcionando.
- Reglamento de temporada v1.
- Términos, privacidad y política de datos v1.
- Wireframes de los flujos 1 a 13, incluido el perfil de jugador.
- Modelo de datos conceptual validado.
- Backlog priorizado y criterios de salida de beta.
- Stack técnica elegida y entornos definidos.
- Primeros 3 complejos relevados y 10 equipos contactados.

### Criterio de salida

- No hay decisiones bloqueantes abiertas.
- El equipo puede explicar el loop en 2 minutos.
- Hay al menos 3 perfiles de canchas cargados con datos verificados.
- El diseño de las pantallas críticas está aprobado.

### Riesgos

- Querer definir todo antes de empezar.
- Subestimar el trabajo legal y de canchas.
- Diseñar para todos los roles a la vez.

## 4. Fase 1 — MVP Núcleo (8-10 semanas)

### Objetivo

Que un capitán cree un equipo, consiga un partido y cargue un resultado.

### Alcance

- E01 Identidad y perfiles.
- E02 Equipos y plantel.
- E03 Invitaciones.
- E04 Jugadores libres y guests (básico).
- E05 Partidos.
- E06 Perfiles de canchas.
- E07 Resultados y disputas (básico).

### Hitos

| Hito | Semana | Criterio |
|---|---|---|
| M1 — Cuenta y equipo | 3 | Un usuario crea equipo, invita a otro y completa el plantel. |
| M2 — Partido confirmado | 6 | Un equipo publica un partido con cancha, fecha y hora, recibe una postulación y confirma. |
| M3 — Resultado validado | 9 | Se carga un resultado, el rival confirma y queda listo para la tabla. |

### Criterio de salida

- Un partido completo se puede jugar de punta a punta.
- El sistema advierte si hay otro partido en la misma cancha y horario.
- El resultado no se puede cargar dos veces.
- La información del rival es suficiente para decidir.
- El flujo funciona en celular.

### Dependencias

- Perfiles de canchas cargados.
- Al menos 4 equipos de prueba.
- Reglas de resultado aprobadas.

## 5. Fase 2 — MVP Confianza (4-6 semanas)

### Objetivo

Que la liga sea operable y confiable: tabla, reportes, sanciones, notificaciones y administración.

### Alcance

- E08 Temporada, tabla y palmarés.
- E09 Goles y estadísticas.
- E10 Reportes, sanciones y apelaciones.
- E11 Notificaciones.
- E12 Administración y soporte.
- E13 Calidad, legal y lanzamiento (parte).

### Hitos

| Hito | Semana | Criterio |
|---|---|---|
| M4 — Tabla viva | 12 | Los resultados validados actualizan la tabla y los badges, que aparecen a partir de 5 partidos. |
| M5 — Caso resuelto | 14 | Un reporte se crea, se responde, se sanciona y se apela. |
| M6 — Beta lista | 15 | Panel de soporte, notificaciones y documentos legales. |

### Criterio de salida

- La tabla es correcta después de una corrección.
- Un reporte se puede gestionar sin acceso a la base de datos.
- Las notificaciones críticas llegan.
- Existe un playbook de soporte.

## 6. Fase 3 — Beta cerrada (3-4 semanas)

### Objetivo

Validar el loop con usuarios reales y ajustar antes de abrir.

### Alcance

- 10 equipos.
- 3 complejos.
- 20 partidos oficiales.
- Soporte diario.
- Entrevistas semanales con capitanes.

### Hitos

| Hito | Semana | Criterio |
|---|---|---|
| M7 — Primer partido real | 16 | Un partido se juega y se valida sin intervención del equipo. |
| M8 — Primera disputa real | 17 | Un caso se resuelve con evidencia y queda auditado. |
| M9 — Decisión de apertura | 19 | Métricas mínimas y feedback suficiente para abrir V1. |

### Métricas de salida

- 70% de los partidos publicados consiguen rival.
- 80% de los resultados se confirman sin soporte.
- 50% de los equipos vuelven a jugar al mes siguiente.
- Tiempo de resolución de disputas menor a 72 horas.
- NPS cualitativo positivo de capitanes.

### Criterio de no avance

Si el loop no se completa o la tabla no es confiable, no se abre V1. Se corrige primero.

## 7. Fase 4 — V1 pública (8-10 semanas)

### Objetivo

Agregar las funciones que hacen sostenible la liga y preparar el primer torneo especial.

### Alcance

- E14 Traspasos.
- E15 Reputación y calificaciones.
- E16 Panel de complejos.
- E17 Push y WhatsApp.
- E18 Estadísticas avanzadas.
- E19 Torneo especial piloto.
- E20 Administración avanzada y finanzas.
- E21 Crecimiento y adquisición.

### Hitos

| Hito | Semana | Criterio |
|---|---|---|
| M10 — Ventana de traspasos | 24 | Un jugador cambia de equipo con consentimiento y límites. |
| M11 — Complejo autónomo | 26 | Un complejo gestiona sus turnos sin admin. |
| M12 — Torneo piloto | 28 | Un torneo de 8 equipos se organiza completo. |

### Criterio de salida

- La ventana de traspasos funciona sin intervención manual.
- Un complejo puede operar su calendario.
- El torneo piloto cierra con premios y finanzas claras.
- La reputación de jugadores libres es visible y confiable.

## 8. Fase 5 — V2 (10-12 semanas)

### Objetivo

Monetizar y preparar la escala.

### Alcance

- E22 Pagos online.
- E23 Chat y coordinación.
- E24 Matchmaking.
- E25 Multi-ciudad.
- E26 App/PWA offline.
- E27 Integraciones.
- E28 Data y analítica avanzada.

### Hitos

| Hito | Semana | Criterio |
|---|---|---|
| M13 — Pago online | 33 | Un equipo paga una seña y se concilia. |
| M14 — Segundo torneo | 36 | El torneo se cobra, se juega y se liquida. |
| M15 — Expansión | 40 | Segunda ciudad operando con tabla propia. |

## 9. Camino crítico

```
Decisiones → Reglamento → Canchas → Partidos → Resultados → Tabla
   → Beta → Traspasos → Panel de complejos → Torneo piloto → Pagos
```

### Lo que no se puede paralelizar

- Las reglas de resultado antes de construir la tabla.
- Los perfiles de canchas antes de publicar partidos.
- El panel de soporte antes de abrir la beta.
- Los términos y la privacidad antes del registro público.
- La conciliación de pagos antes de cobrar.

### Lo que sí se puede paralelizar

- Diseño de perfil y diseño de tabla.
- Legal y producto.
- Relevamiento de canchas y desarrollo.
- Notificaciones y panel administrativo.
- Contenido y beta.

## 10. Checklist de lanzamiento (beta)

### Producto

- [ ] Registro, login y recuperación funcionan.
- [ ] Un jugador completa su nombre de jugador, sube 3 fotos y un capitán define sus puntos fuertes.
- [ ] El perfil muestra estadísticas calculadas desde partidos validados.
- [ ] Un capitán crea equipo e invita jugadores.
- [ ] Un jugador libre acepta una invitación.
- [ ] Un partido abierto con cancha, fecha y hora recibe postulación y se confirma.
- [ ] El partido registra cancha, fecha y hora, y el sistema advierte duplicados.
- [ ] Un resultado se carga, confirma y valida.
- [ ] Una disputa se puede resolver con evidencia.
- [ ] La tabla y los badges se actualizan.
- [ ] Un reporte se notifica, responde y sanciona.
- [ ] Una sanción bloquea las acciones correspondientes.

### Operación

- [ ] Panel de soporte operativo.
- [ ] Playbook de reportes y disputas.
- [ ] Canales de soporte definidos.
- [ ] Responsables y horarios.
- [ ] Proceso de backup y recuperación.
- [ ] Monitoreo de errores.

### Legal y confianza

- [ ] Términos y condiciones publicados.
- [ ] Política de privacidad publicada.
- [ ] Consentimiento de datos en el registro.
- [ ] Edad mínima validada.
- [ ] Política de contenido y logos.
- [ ] Reglamento de temporada visible.

### Métricas

- [ ] Eventos de activación instrumentados.
- [ ] Eventos de partido y resultado.
- [ ] Eventos de reportes y sanciones.
- [ ] Dashboard mínimo.

## 11. Después del lanzamiento

### Primeros 30 días

- Revisar partidos publicados vs jugados.
- Entrevistar a 10 capitanes.
- Ajustar fricción de publicación y carga de resultados.
- Medir tiempos de soporte.
- Corregir los 3 problemas más repetidos.

### Primeros 90 días

- Abrir la ventana de traspasos.
- Incorporar 3 perfiles de canchas más.
- Probar el primer torneo especial.
- Evaluar reputación y matching.
- Decidir si se necesita app nativa.

### Señales para no escalar

- Menos del 40% de los partidos publicados se juegan.
- Menos del 60% de los resultados se confirman sin soporte.
- Los equipos no vuelven al mes siguiente.
- El soporte no da abasto con los reportes.
- Los equipos no consiguen turno o los datos de canchas están desactualizados.

## 12. Riesgos de calendario

| Riesgo | Probabilidad | Impacto | Mitigación |
|---|---|---|---|
| Scope creep | Alta | Alto | Congelar MVP; todo lo nuevo va a un parking de ideas. |
| Datos de canchas incompletos o desactualizados | Media | Alto | Carga manual curada, contacto visible y reporte de problemas. |
| Disputas frecuentes | Media | Alto | Confirmación, evidencia y SLA claro. |
| Legal incompleto | Media | Alto | Asesoría antes de abrir registro. |
| Equipo chico | Alta | Medio | Reducir alcance, no calidad del loop. |
| Baja liquidez de rivales | Alta | Alto | Onboarding manual de los primeros equipos. |
| Deuda técnica temprana | Media | Medio | No optimizar prematuramente, pero cuidar el modelo de resultados. |
