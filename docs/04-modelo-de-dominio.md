# 04 — Modelo de dominio

Este documento describe las entidades principales, sus relaciones, las invariantes que el sistema debe respetar y los estados por los que pasa cada proceso. No es un esquema de base de datos ni una definición de API: es el vocabulario compartido para diseñar y construir.

## 1. Contextos del dominio

| Contexto | Responsabilidad |
|---|---|
| **Identidad** | Cuentas, perfiles, autenticación y privacidad. |
| **Equipos** | Clubes, planteles, capitanes, subcapitanes e invitaciones. |
| **Competencia** | Temporadas, tabla, puntos, palmarés y premiaciones. |
| **Partidos** | Publicación, postulaciones, confirmación, canchas y turnos. |
| **Resultados** | Carga, confirmación, disputa y validación. |
| **Confianza** | Reportes, sanciones, apelaciones y auditoría. |
| **Traspasos** | Ventanas, ofertas, consentimientos y cambios de equipo. |
| **Dinero** | Precios, estados de pago, torneos especiales y reembolsos. |
| **Notificaciones** | Eventos, canales, preferencias y entrega. |

## 2. Entidades principales

### 2.1 Identidad y equipos

| Entidad | Campos clave | Notas |
|---|---|---|
| **User** | id, display_name, username, hashtag, email, phone, password, birthdate, avatar, zone, status, created_at | Cuenta de acceso. `username#hashtag` es el identificador de búsqueda; `display_name` es el nombre de jugador visible. |
| **PlayerProfile** | user_id, foot, positions, play_mode, availability, bio, visibility | Datos deportivos. 1 a 1 con User. |
| **PlayerPhoto** | id, user_id, url, position, status, uploaded_at, moderated_by, moderated_at | Hasta 3 fotos por jugador. `position = 1` es la portada. |
| **PlayerStrength** | id, user_id, team_id, season_id, code, assigned_by, assigned_at, status | Puntos fuertes declarados por el capitán. Máximo 3 activos por jugador y temporada. |
| **Team** | id, name, slug, logo, primary_format, zone, colors, status, created_at | Equipo o club. |
| **TeamMembership** | id, team_id, user_id, role, status, joined_at, left_at | Rol dentro del equipo. Historial de membresías. |
| **GuestPlayer** | id, display_name, avatar, created_by, linked_user_id, status | Participante sin registro. Puede reclamarse después. |
| **Invitation** | id, type, code, sender_id, recipient_id, team_id, match_id, status, expires_at | Invitaciones de equipo, registro y partido. |

### 2.2 Partidos y canchas

| Entidad | Campos clave | Notas |
|---|---|---|
| **Venue** | id, name, address, zone, contact, map_url, formats, photos, reference_price, booking_instructions, status | Perfil de cancha o complejo. En el MVP se carga a mano. |
| **Court** | id, venue_id, name, formats, surface | Cancha dentro del complejo. V1. |
| **TimeSlot** | id, court_id, starts_at, ends_at, price, status, held_by_match_id | Turno reservable. V1, con panel de complejos. |
| **Match** | id, season_id, tournament_id, format, level, gender, age_limit, venue_id, venue_name_snapshot, court_label, scheduled_at, booking_declared_at, booking_reference, home_team_id, away_team_id, price_home, price_away, status, visibility, created_by | Partido oficial o amistoso. La reserva del turno es externa. |
| **MatchApplication** | id, match_id, applicant_team_id, message, status, created_at, resolved_by | Postulación a un partido abierto. |
| **MatchParticipant** | id, match_id, team_id, user_id, guest_id, goals, assists, attended, is_captain | Jugador que participó del partido. |
| **MatchEvent** | id, match_id, team_id, user_id, guest_id, type, minute | Gol, autogol, asistencia, tarjeta. |
| **ResultSubmission** | id, match_id, submitted_by, home_score, away_score, status, submitted_at, confirmed_at, dispute_reason | Resultado cargado. |
| **ResultVersion** | id, match_id, version, home_score, away_score, reason, created_by, created_at | Historial de correcciones. |

### 2.3 Competencia

| Entidad | Campos clave | Notas |
|---|---|---|
| **Season** | id, name, starts_at, ends_at, status, rules_snapshot | Temporada de 6 meses. |
| **PointEntry** | id, season_id, match_id, team_id, points, goals_for, goals_against, type, reason, status, created_at | Libro de puntos. Cada partido validado genera entradas; las correcciones las anulan y recrean. |
| **Standing** | id, season_id, team_id, played, won, drawn, lost, goals_for, goals_against, points, position, fair_play | Tabla por temporada, derivada de las entradas activas. |
| **PlayerSeasonStat** | id, season_id, user_id, team_id, played, goals, assists, mvp, rating_avg | Vista derivada de partidos validados y goles. Se recalcula; no se edita a mano. |
| **TransferWindow** | id, season_id, opens_at, closes_at, status | Ventana de una semana cada 3 meses. |
| **Award** | id, season_id, tournament_id, team_id, user_id, type, position | Campeón, subcampeón, tercero, goleador, fair play. |
| **Badge** | id, code, name, description, scope | Insignia visible en el perfil. |
| **TeamBadge** | id, team_id, badge_id, season_id, awarded_at | Insignia obtenida por un equipo. |
| **UserBadge** | id, user_id, badge_id, season_id, awarded_at | Insignia obtenida por un jugador. |

### 2.4 Traspasos y confianza

| Entidad | Campos clave | Notas |
|---|---|---|
| **TransferRequest** | id, player_id, from_team_id, to_team_id, initiated_by, status, player_consent, origin_consent, destination_consent, created_at, resolved_at | Cambio de equipo. |
| **Report** | id, type, reporter_user_id, reporter_team_id, accused_team_id, accused_user_id, match_id, description, status, resolution, created_at | Denuncia. |
| **Evidence** | id, owner_type, owner_id, file_url, file_type, uploaded_by, created_at | Adjuntos de reportes, disputas y apelaciones. |
| **Sanction** | id, target_type, target_id, type, reason, starts_at, ends_at, status, applied_by, appeal_status | Consecuencia aplicada. |
| **Appeal** | id, sanction_id, submitted_by, reason, status, resolved_by, resolved_at | Apelación. |
| **AuditLog** | id, actor_id, action, entity_type, entity_id, before, after, reason, created_at | Registro inmutable. |

### 2.5 Dinero y torneos

| Entidad | Campos clave | Notas |
|---|---|---|
| **Payment** | id, match_id, tournament_id, team_id, amount, status, method, reference, created_at | Registro de pago. |
| **Tournament** | id, name, type, format, starts_at, ends_at, max_teams, entry_fee, prize, status, rules | Torneo especial. |
| **TournamentRegistration** | id, tournament_id, team_id, status, payment_status, created_at | Inscripción. |
| **Notification** | id, user_id, type, title, body, channel, status, read_at, created_at | Aviso al usuario. |
| **NotificationPreference** | user_id, type, channel, enabled | Preferencias. |

## 3. Relaciones

```
User 1 ─── 1 PlayerProfile
User 1 ─── N PlayerPhoto (máx. 3 activas)
User 1 ─── N PlayerStrength N ─── 1 Season
Team 1 ─── N PlayerStrength (equipo que las asigna)
User 1 ─── N PlayerSeasonStat N ─── 1 Season
User 1 ─── N TeamMembership N ─── 1 Team
Team 1 ─── N Invitation
User 1 ─── N Invitation (como destinatario)
Team 1 ─── N Match (local / visitante)
Match 1 ─── N MatchApplication
Match 1 ─── N MatchParticipant
Match 1 ─── N MatchEvent
Match 1 ─── 1 ResultSubmission
Match 1 ─── N ResultVersion
Match 1 ─── N PointEntry
Season 1 ─── N Match
Season 1 ─── N PointEntry
Season 1 ─── N Standing
Season 1 ─── N TransferWindow
Season 1 ─── N Award
Team 1 ─── N Standing
Team 1 ─── N TransferRequest (origen / destino)
User 1 ─── N TransferRequest (jugador)
Report 1 ─── N Evidence
Report 1 ─── 0..1 Sanction
Sanction 1 ─── 0..1 Appeal
Venue 1 ─── N Court 1 ─── N TimeSlot (V1)
Venue 1 ─── N Match (MVP)
Tournament 1 ─── N TournamentRegistration
Tournament 1 ─── N Match (partidos del torneo)
```

## 4. Invariantes

Estas reglas no pueden romperse nunca, ni siquiera con una acción administrativa:

1. **Un equipo tiene un solo capitán activo.**
2. **Un usuario tiene como máximo una membresía activa.**
3. **Un partido confirmado tiene exactamente dos equipos distintos.**
4. **Un equipo no puede tener dos partidos oficiales superpuestos.**
5. **Un partido tiene un solo resultado vigente.** Las correcciones se guardan como versiones.
6. **Un resultado validado no se modifica sin auditoría.**
7. **Hay una sola posición de tabla por equipo y temporada.**
8. **Los puntos se calculan como 3 × victorias + 1 × empates + ajustes.** No se editan a mano.
9. **Un traspaso no se completa sin los tres consentimientos:** jugador, equipo de origen y equipo de destino.
10. **Un traspaso solo ocurre dentro de una ventana abierta**, salvo el fichaje de un jugador libre.
11. **Una sanción activa bloquea las acciones que correspondan.**
12. **En V1, un turno reservado pertenece a un solo partido confirmado.** En el MVP no hay turnos gestionados por la plataforma.
13. **Un partido publicado requiere cancha, fecha, hora y declaración de reserva.** La plataforma no garantiza la disponibilidad.
14. **Un jugador no puede participar en los dos equipos del mismo partido.**
15. **Un guest no puede jugar para dos equipos el mismo día.**
16. **Un equipo por debajo del plantel mínimo no puede jugar partidos oficiales.**
17. **Toda acción sensible queda en el registro de auditoría.**
18. **Un reporte no es visible para terceros.** Solo reportante, reportado, soporte y administración.
19. **Las notificaciones críticas no se pueden desactivar.**
20. **`username#hashtag` es único; `display_name` no.** El primero identifica para buscar; el segundo es el nombre visible.
21. **Un jugador tiene como máximo 3 fotos activas.** La posición 1 es la portada y es obligatoria para completar el perfil.
22. **Un jugador tiene como máximo 3 puntos fuertes activos por temporada.** Los define el capitán de su equipo, no el jugador ni el sistema.
23. **Las estadísticas no se editan a mano.** Se derivan de partidos oficiales validados y goles, y se recalculan ante una corrección o anulación.

## 5. Máquinas de estado

### 5.1 Partido

| Estado | Descripción | Quién lo cambia |
|---|---|---|
| `borrador` | Se está creando. | Capitán / subcapitán. |
| `publicado_abierto` | Recibe postulaciones. | Capitán / subcapitán. |
| `publicado_dirigido` | Invitación enviada a un equipo. | Capitán / subcapitán. |
| `confirmado` | Tiene rival, cancha, fecha, hora y condiciones. | Capitán / subcapitán / sistema. |
| `jugado` | Pasó la hora; falta el resultado. | Sistema. |
| `resultado_cargado` | Un equipo cargó el resultado. | Capitán / subcapitán. |
| `resultado_confirmado` | El rival confirmó o venció el plazo. | Capitán / sistema. |
| `resultado_disputado` | El rival no está de acuerdo. | Capitán / subcapitán. |
| `validado` | Suma a la tabla. | Sistema / administrador. |
| `anulado` | No cuenta. | Administrador / soporte. |
| `cancelado` | Se canceló antes de jugar. | Capitán / subcapitán / administrador. |
| `no_show` | Uno o ambos equipos no se presentaron. | Administrador / sistema. |
| `expirado` | No se consiguió rival a tiempo. | Sistema. |

**Transiciones principales:**

```
borrador → publicado_abierto
borrador → publicado_dirigido
publicado_abierto → confirmado        (se acepta una postulación)
publicado_dirigido → confirmado       (el equipo acepta)
publicado_* → expirado                (no hay rival antes del corte)
publicado_* → cancelado
confirmado → jugado
jugado → resultado_cargado
resultado_cargado → resultado_confirmado
resultado_cargado → resultado_disputado
resultado_disputado → resultado_confirmado
resultado_disputado → anulado
resultado_confirmado → validado
confirmado → no_show
no_show → validado
```

### 5.2 Postulación

```
pendiente → aceptada
pendiente → rechazada
pendiente → retirada
pendiente → expirada
```

### 5.3 Invitación

```
pendiente → aceptada
pendiente → rechazada
pendiente → revocada
pendiente → expirada
```

### 5.4 Resultado

```
pendiente → cargado
cargado → confirmado
cargado → disputado
disputado → confirmado
disputado → anulado
confirmado → validado
validado → corregido (nueva versión auditada)
```

### 5.5 Reporte

```
nuevo → en_revision
en_revision → esperando_informacion
esperando_informacion → en_revision
en_revision → resuelto_con_sancion
en_revision → resuelto_sin_sancion
resuelto_* → apelado
apelado → cerrado
resuelto_* → cerrado
```

### 5.6 Sanción

```
programada → activa
activa → cumplida
activa → revocada (por apelación)
activa → modificada (por administrador)
```

### 5.7 Traspaso

```
iniciado
  → pendiente_jugador
  → pendiente_origen
  → pendiente_destino
  → completado
  → rechazado
  → expirado
  → cancelado
```

Los tres consentimientos pueden llegar en cualquier orden. El traspaso se completa solo cuando los tres están en `aceptado` y la ventana sigue abierta.

### 5.8 Temporada

```
borrador → activa → cerrando → cerrada → archivada
borrador → cancelada
```

### 5.9 Torneo especial

```
borrador → inscripcion → en_curso → finalizado
borrador → cancelado
inscripcion → cancelado
en_curso → cancelado
```

### 5.10 Pago

```
pendiente → pagado
pendiente → a_cuenta
pendiente → exento
pagado → reembolsado
pagado → en_disputa
a_cuenta → pagado
```

## 6. Reglas de cálculo

### 6.1 Tabla de posiciones

Para cada partido validado se generan dos `PointEntry`, una por equipo:

- Equipo local: `played += 1`, `goals_for += goles_local`, `goals_against += goles_visitante`.
- Equipo visitante: `played += 1`, `goals_for += goles_visitante`, `goals_against += goles_local`.
- Si gana: `won += 1`, `points += 3`.
- Si empata: `drawn += 1`, `points += 1`.
- Si pierde: `lost += 1`.

Si hay una sanción con pérdida de puntos, se agrega un `PointEntry` de tipo `adjustment` con puntos negativos. No modifica GF/GC.

La tabla (`Standing`) se recalcula desde las entradas activas después de cada validación, corrección o ajuste.

### 6.2 Desempate

1. Puntos.
2. Diferencia de gol.
3. Goles a favor.
4. Resultado entre sí.
5. Fair play.
6. Final de desempate para el 1.º puesto, si administración la organiza. Si no, título compartido.
7. Sorteo para el resto de las posiciones.

La final de desempate no suma puntos de temporada ni modifica la tabla de goleadores. Si termina empatada, se define por penales; el ganador es campeón y el perdedor queda 2.º.

### 6.3 Goleadores

- Solo cuentan goles de partidos oficiales validados.
- No cuentan autogoles.
- No cuentan goles de guests para la tabla individual.
- Desempate: goles, menos partidos, asistencias, compartido.
- La tabla muestra el **nombre de jugador** y su equipo; el `username#hashtag` queda como dato secundario.

### 6.4 Estadísticas de jugador

Para cada partido oficial validado se actualiza `PlayerSeasonStat`:

- `played += 1` por cada participación.
- `goals +=` goles del jugador, sin autogoles.
- `assists +=` asistencias (V1).
- `mvp +=` menciones de MVP (V1).
- `rating_avg` se recalcula con las calificaciones recibidas (V1).
- Promedio de gol = `goals / played`; si `played = 0`, se muestra vacío.

Si un resultado se corrige o se anula, se recalculan las estadísticas afectadas. Los goles de un partido anulado no cuentan. Los goles de guests no entran en la tabla individual.

### 6.5 Puntos fuertes

- El capitán elige hasta 3 etiquetas de un catálogo cerrado por jugador y temporada.
- Cada etiqueta se guarda con `assigned_by`, `assigned_at` y `team_id`.
- No son un número, no se promedian y no afectan la tabla, las estadísticas ni el fair play.
- Al cambiar de equipo, las etiquetas anteriores quedan en el historial y el nuevo capitán define las de la nueva temporada.
- Un jugador libre no tiene puntos fuertes permanentes.

## 7. Retención y privacidad

| Dato | Retención propuesta |
|---|---|
| Historial deportivo (partidos, goles, temporadas) | Permanente, incluso si la cuenta se da de baja. |
| Datos personales de la cuenta | Hasta la baja; luego se anonimizan. |
| Fotos de perfil | Hasta la baja o el reemplazo; se eliminan al anonimizar la cuenta. |
| Puntos fuertes | Permanecen en el historial deportivo; se desasocian del nombre si la cuenta se anonimiza. |
| Evidencias de reportes | 2 años o hasta cerrar la apelación. |
| Notificaciones | 12 meses. |
| Auditoría | 5 años. |
| Pagos | Según obligación contable y fiscal. |

> Estas retenciones son propuestas. Deben validarse con un abogado antes del lanzamiento.

## 8. Decisiones de modelo

### Pendientes

1. ¿El perfil deportivo es una entidad separada o parte de User? Recomendado: separada, para permitir datos históricos y privacidad.
2. ¿Los goles se guardan como eventos individuales o como un total por jugador? Recomendado: eventos, para permitir correcciones y estadísticas.
3. ¿Un equipo puede tener más de un formato principal? Recomendado: un formato principal y compatibilidad con otros.
4. ¿Los torneos especiales comparten el modelo de Match o tienen uno propio? Recomendado: compartir el núcleo de partido y separar la competencia.
5. ¿Las sanciones se aplican a usuario, equipo o ambos? Recomendado: entidad de sanción polimórfica con efectos explícitos.
6. ¿Cómo se versiona un resultado corregido? Recomendado: `ResultVersion` con motivo y actor.

### Cerradas el 7 de diciembre de 2026 (ver D21-D23 en `09-decisiones-abiertas.md`)

7. **Dos identidades:** `username#hashtag` para buscar; `display_name` (nombre de jugador) para mostrar. El primero es único; el segundo no.
8. **Puntos fuertes:** catálogo cerrado de hasta 3 etiquetas por jugador y temporada, definidas por el capitán.
9. **Fotos:** carrusel de hasta 3, con la primera como portada y moderación previa.
