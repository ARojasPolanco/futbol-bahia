# 10 — Riesgos, métricas y operación

## 1. Riesgos principales

| # | Riesgo | Probabilidad | Impacto | Señal temprana | Mitigación |
|---|---|---|---|---|---|
| R01 | Baja liquidez: los equipos no consiguen rival | Alta | Alto | Muchos partidos publicados sin postulaciones | Onboarding manual de los primeros equipos, incentivos para publicar y relevamiento de canchas. |
| R02 | Resultados manipulados o colusión | Media | Alto | Partidos con resultados extremos, rivales repetidos, goleadas sospechosas | Confirmación del rival, evidencia, auditoría, detección de patrones y sanciones. |
| R03 | Canchas con datos incompletos o reservas externas que fallan | Alta | Alto | Cancelaciones, canchas duplicadas, datos desactualizados | Perfiles curados, declaración de reserva, advertencia de duplicados y reporte de problemas. |
| R04 | Abuso de guests o jugadores encubiertos | Media | Alto | Mismos guests en muchos partidos, equipos con plantel incompleto | Límite de 3, no suman a goleadores, capitán responsable, auditoría. |
| R05 | Soporte desbordado por reportes | Media | Alto | Tiempos de respuesta crecientes | Playbook, SLA, panel, categorías, sanciones claras y medidas cautelares. |
| R06 | Riesgo legal por datos, imagen o menores | Media | Alto | Registro de menores, fotos sin consentimiento | Términos, privacidad, consentimiento, edad mínima 18 y asesoría legal. |
| R07 | Riesgo financiero por cobrar torneos | Baja en MVP | Alto | Dinero de terceros sin estructura | No custodiar dinero en el piloto; pasar a V2 con estructura legal. |
| R08 | Capitán desaparece y deja el equipo huérfano | Media | Medio | Equipos sin actividad | Sucesión automática, alertas y transferencia de capitanía. |
| R09 | Producto demasiado complejo para capitanes | Media | Alto | Abandono en el registro o al crear partido | Flujos cortos, mobile-first, onboarding asistido y prueba con usuarios reales. |
| R10 | Estacionalidad y clima | Alta | Medio | Menos partidos en invierno | Reprogramación, canchas techadas y comunicación clara. |
| R11 | Dependencia del fundador | Alta | Medio | Todo pasa por una persona | Documentar procesos, delegar soporte y automatizar lo repetitivo. |
| R12 | Scope creep | Alta | Alto | El MVP se estira | Congelar alcance; parking de ideas; revisión semanal. |
| R13 | Deuda técnica en tabla y resultados | Media | Alto | Correcciones manuales, inconsistencias | Modelo de resultados versionado, pruebas y auditoría desde el inicio. |
| R14 | Conflicto de interés del staff | Media | Medio | Sanciones favorables a equipos conocidos | Cuentas separadas, revisión por otro admin y auditoría. |
| R15 | Fraude de identidad o cuentas duplicadas | Media | Medio | Jugadores con múltiples cuentas | Verificación, límites y detección de duplicados. |
| R16 | Contenido inapropiado en fotos o nombres de perfil | Media | Alto | Fotos rechazadas, denuncias o suplantaciones | Moderación previa, catálogo cerrado de puntos fuertes, derecho de imagen y reporte de perfiles. |
| R17 | Perfiles vacíos o poco confiables | Media | Medio | Jugadores sin foto ni nombre completo; capitanes que no definen puntos fuertes | Onboarding con perfil completo, portada obligatoria, recordatorios y buena presentación visual. |

## 2. Métrica norte

**Partidos oficiales validados por semana.**

No alcanza con partidos creados. La métrica mide el loop completo: dos equipos, una cancha, un resultado confiable y una tabla actualizada.

### Por qué esta métrica

- Si hay muchos partidos creados pero pocos jugados, hay un problema de liquidez o de canchas.
- Si hay muchos jugados pero pocos validados, hay un problema de confianza.
- Si hay pocos equipos recurrentes, hay un problema de retención.

## 3. Árbol de métricas

```
Partidos oficiales validados por semana
├── Equipos activos
│   ├── Equipos nuevos por semana
│   ├── Equipos que completan plantel
│   └── Equipos que repiten al mes siguiente
├── Oferta de partidos
│   ├── Partidos publicados
│   ├── Turnos disponibles
│   └── Tiempo de publicación
├── Liquidez
│   ├── % de partidos con rival en 48 h
│   ├── Postulaciones por partido
│   └── Tiempo hasta la confirmación
├── Confianza
│   ├── % de resultados confirmados sin soporte
│   ├── % de disputas
│   └── Tiempo de resolución
├── Retención
│   ├── Equipos activos al mes 3
│   ├── Partidos por equipo por mes
│   └── Jugadores que siguen en el equipo
└── Operación
    ├── Reportes abiertos
    ├── Tiempo de primera respuesta
    └── Sanciones aplicadas
```

## 4. Métricas y objetivos iniciales

| Métrica | Definición | Objetivo beta | Objetivo V1 |
|---|---|---|---|
| Activación de capitán | Crea equipo y publica su primer partido en 14 días | 50% | 60% |
| Plantel completo | Alcanza el mínimo en 7 días | 50% | 65% |
| Liquidez | Partidos abiertos con rival en 48 h | 60% | 70% |
| Confirmación sin soporte | Resultados validados sin intervención | 70% | 80% |
| Disputas | % de partidos con disputa | <20% | <15% |
| Resolución de disputa | Mediana de tiempo | <72 h | <48 h |
| Primera respuesta de soporte | Mediana | <48 h | <24 h |
| Retención de equipo | Activo al mes 3 | 40% | 50% |
| No-show | Partidos con ausencia | <15% | <10% |
| Guest ratio | Guests sobre participantes | <20% | <15% |
| Reportes por partido | Reportes cada 100 partidos | <10 | <8 |
| Perfil completo | Jugadores con nombre de jugador, portada y puntos fuertes | 40% | 60% |
| Moderación de fotos | Fotos aprobadas al primer intento | >80% | >85% |

> Los objetivos son hipótesis. Se ajustan después de la beta.

## 5. Métricas de confianza

La confianza no se mide solo con encuestas. Se mide con comportamiento:

- **Tasa de confirmación:** porcentaje de resultados confirmados por el rival sin abrir disputa.
- **Tasa de auto-confirmación:** porcentaje que se confirma por silencio a las 48 h.
- **Tasa de corrección:** porcentaje de resultados corregidos por administración.
- **Reincidencia:** porcentaje de sancionados que vuelven a tener un caso.
- **Tiempo de caso:** mediana y percentil 90 de resolución.
- **Satisfacción de las partes:** encuesta breve al cerrar un caso.
- **Fair play:** tarjetas, reportes y conducta por equipo.

## 6. Métricas de liquidez

- Partidos publicados por semana.
- Postulaciones por partido.
- Tiempo medio hasta la primera postulación.
- Tiempo medio hasta la confirmación.
- % de partidos con cancha declarada que se juegan.
- % de partidos cancelados.
- % de equipos que publican más de una vez.

## 7. Métricas de retención

- Retención de equipos al mes 1, 3 y 6.
- Partidos por equipo por mes.
- % de jugadores que siguen en el mismo equipo.
- % de jugadores libres que repiten como invitados.
- % de equipos que completan una temporada.

## 8. Métricas de negocio (V2)

- Ingresos por inscripción a torneos.
- Ticket promedio por equipo.
- Comisión por torneo.
- % de ocupación de turnos aliados.
- Costo de soporte por partido.
- Margen por torneo.

## 9. Modelo operativo de soporte

### Niveles

| Nivel | Responsable | Casos | SLA |
|---|---|---|---|
| L1 | Soporte | Consultas, invitaciones, problemas de uso, carga de resultados | Primera respuesta 24-48 h |
| L2 | Soporte especializado | Disputas de resultado, reportes de conducta, pagos | 72 h |
| L3 | Administración | Sanciones graves, correcciones, apelaciones, crisis | 7 días |
| Finanzas | Finanzas (V2) | Reembolsos, conciliación, facturación | 5 días hábiles |

### Reglas de operación

- Todo caso tiene un ID y un responsable.
- Toda decisión tiene motivo y notificación.
- Nadie resuelve un caso de su propio equipo.
- Las medidas cautelares se revisan en 48 h.
- Los casos graves se escalan el mismo día.
- El cierre de un caso incluye una encuesta breve.

### Playbook mínimo

1. **Invitación o partido que no aparece:** verificar estado, cancha, horario y notificaciones.
2. **Resultado no cargado:** recordar, verificar si el partido se jugó y ofrecer carga asistida.
3. **Resultado disputado:** pedir evidencia a ambos, revisar historial, decidir y notificar.
4. **Reporte de conducta:** escuchar ambas partes, revisar reincidencia, aplicar sanción y plazo.
5. **Reporte de pago:** verificar estado, comprobante y política del complejo.
6. **Equipo sin capitán:** activar sucesión y, si falla, intervenir.
7. **Cancha duplicada o reserva en conflicto:** prioridad máxima, contactar al complejo y reprogramar.

## 10. Experimentos recomendados

| Experimento | Hipótesis | Métrica |
|---|---|---|
| Onboarding asistido vs autoservicio | Los capitanes asistidos publican antes y repiten más. | Activación a 14 días. |
| Invitación abierta vs dirigida | La abierta llena más rápido, pero con menos control. | Tiempo hasta confirmar. |
| Mostrar u ocultar el precio hasta el detalle | Mostrarlo filtra postulantes y mejora la conversión. | Postulaciones y cancelaciones. |
| Badge de líder visible vs discreto | El badge motiva la participación. | Partidos por equipo. |
| Seña vs sin seña (V1) | La seña reduce el no-show. | Tasa de no-show. |
| Reputación visible vs solo interna | La reputación mejora la confianza del capitán. | Aceptación de libres. |
| Perfil con 3 fotos vs avatar único | El carrusel mejora la presentación y la invitación de jugadores. | Perfiles completos y aceptación de invitaciones. |
| Puntos fuertes definidos por capitán vs sin etiquetas | Las etiquetas ayudan a presentar jugadores y a armar partidos. | Postulaciones y aceptación de invitaciones. |
| Recordatorio 24 h antes | Reduce el no-show. | Tasa de no-show. |

## 11. Dashboard mínimo

### Producto

- Equipos nuevos, activos y completos.
- Partidos publicados, confirmados, jugados y validados.
- Tiempo medio de confirmación.
- Retención.

### Confianza

- Resultados confirmados, disputados y corregidos.
- Reportes por tipo y estado.
- Tiempo de resolución.
- Sanciones activas.

### Operación

- Casos abiertos por nivel.
- SLA cumplido.
- Turnos ocupados y cancelados.
- Errores y caídas.

### Finanzas (V2)

- Ingresos, reembolsos y conciliación.
- Ocupación por complejo.
- Margen por torneo.

## 12. Señales de alerta

- La tasa de confirmación sin soporte baja del 60%.
- Las disputas superan el 25% de los partidos.
- Los equipos publican pero no consiguen rival.
- Los mismos equipos juegan siempre entre sí.
- Los guests superan el 30% de los participantes.
- Los reportes se acumulan sin resolver.
- Los equipos reportan canchas cerradas o datos incorrectos en más del 10% de los partidos.
- La retención al mes 3 cae por debajo del 30%.

## 13. Principio de medición

Medir poco y bien. Un tablero con 50 métricas que nadie mira es peor que cinco métricas revisadas cada semana. La reunión operativa semanal debe mirar:

1. Partidos validados.
2. Liquidez.
3. Confianza.
4. Retención.
5. Casos de soporte.
