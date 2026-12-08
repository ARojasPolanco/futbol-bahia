# 01 — Visión, alcance y personas

## 1. Resumen ejecutivo

Fútbol Bahía organiza la liga amateur de fútbol de Bahía Blanca. No es solo un fixture: es la infraestructura para que un capitán arme su equipo, consiga rival, reserve una cancha, cargue el resultado y compita en una tabla con reglas y consecuencias.

El atractivo principal es la **temporada de 6 meses**: cada partido ganado suma 3 puntos, el empate suma 1 y la derrota 0. Los tres primeros de la tabla llevan un icono especial en su perfil mientras dura la temporada. Al cerrar, el palmarés queda en el perfil del equipo. Cada 3 meses se abre una ventana de traspasos de una semana.

La plataforma tiene tres públicos:

- **Capitanes** que necesitan gestionar un equipo y conseguir partidos sin depender de veinte grupos de WhatsApp.
- **Jugadores** que quieren pertenecer a un equipo, jugar, anotar goles y construir historial.
- **Jugadores libres** que quieren completar un partido puntual y volver a estar disponibles.

Y un cuarto público interno: **soporte y administración**, que necesita resolver reportes, controlar traspasos y sancionar sin improvisar.

## 2. Problema

Hoy la organización del fútbol amateur está dispersa:

- Los equipos se arman por contacto personal y grupos de mensajería.
- Conseguir rival depende de la red de cada capitán.
- Los turnos se reservan por fuera y no queda un registro claro de dónde juega cada equipo.
- Los resultados se cargan tarde, mal o no se cargan.
- No hay historial confiable de partidos, goles o sanciones.
- Los conflictos (pagos, comportamiento, fair play) se resuelven sin proceso.
- Los jugadores libres no tienen dónde mostrarse ni cómo entrar a un equipo.
- Los traspasos se negocian en privado y generan sospechas.

La oportunidad no es "otra app de fútbol", sino **la liga con reglas y reputación**. La confianza es el producto.

## 3. Propuesta de valor

### Para el capitán

"Armá tu equipo, encontrá rival, reservá la cancha y competí en una tabla seria sin perder tiempo coordinando por WhatsApp."

- Plantel y roles claros.
- Invitaciones por usuario o link de registro.
- Partidos con cancha, horario, precio y postulaciones.
- Resultados y estadísticas.
- Herramientas para reportar y resolver conflictos.

### Para el jugador

"Pertenecé a un equipo, jugá todos los partidos que puedas y que tu historial quede registrado."

- Perfil deportivo con nombre de jugador, posición, pie hábil y disponibilidad.
- Carrusel de 3 fotos para presentarse, con estética de perfil profesional.
- Puntos fuertes definidos por el capitán del equipo.
- Estadísticas automáticas a partir de partidos validados y goles.
- Historial de partidos, goles y temporadas.
- Tabla de goleadores.
- Posibilidad de ser invitado como jugador libre.

> El **nombre de usuario#hashtag** sirve para que te busquen dentro de la plataforma. El **nombre de jugador** es el que se muestra en el perfil y las estadísticas. Ver `13-perfil-de-jugador.md`.

### Para el jugador libre

"Jugá cuando puedas, sin compromiso permanente, y volvé a estar disponible después del partido."

- Perfil de jugador libre, con fotos e historial que se conservan.
- Disponibilidad declarada.
- Invitaciones de equipos hasta 3 horas antes.
- Historial de los partidos jugados.

### Para la administración

"Operá la liga con reglas, evidencia y trazabilidad."

- Panel de usuarios, equipos, partidos y reportes.
- Sanciones con motivo, duración y apelación.
- Temporadas, canchas y torneos especiales.
- Auditoría de las acciones sensibles.

## 4. Personas

### 4.1 Capitán

**Objetivo:** que su equipo juegue, compita y no tenga problemas.

**Necesita:**

- Registrar el equipo con nombre, logo y cantidad de integrantes.
- Invitar jugadores existentes y nuevos.
- Conseguir rivales y canchas.
- Decidir quién juega y quién no.
- Cargar el resultado.
- Reportar problemas.
- Ver estadísticas y posiciones.
- Designar un subcapitán.

**Frustraciones actuales:**

- Coordinar todo por mensajes.
- Que el rival no confirme o cargue mal el resultado.
- No saber si el turno está disponible.
- Que un jugador libre desaparezca.
- No tener respaldo cuando hay un conflicto.

### 4.2 Subcapitán

**Objetivo:** ayudar al capitán sin poder cambiar el plantel.

**Necesita:**

- Crear partidos.
- Cargar resultados.
- Ver la información del equipo.
- No poder agregar ni quitar integrantes.

### 4.3 Jugador de equipo

**Objetivo:** jugar, anotar goles y sentirse parte.

**Necesita:**

- Ver los partidos de su equipo.
- Confirmar disponibilidad.
- Registrar sus goles.
- Ver su historial y la tabla de goleadores.
- Recibir notificaciones de lo que pasa en el equipo.

### 4.4 Jugador libre

**Objetivo:** jugar partidos puntuales sin comprometerse con un equipo.

**Necesita:**

- Un perfil que muestre sus condiciones.
- Disponibilidad clara.
- Invitaciones de equipos.
- Saber con qué equipo jugó y cómo salió.
- Que su historial quede aunque no tenga equipo.

### 4.5 Soporte

**Objetivo:** resolver conflictos rápido y con criterio.

**Necesita:**

- Ver reportes y evidencia.
- Escuchar a las dos partes.
- Aplicar sanciones.
- Consultar historial y reincidencia.
- Notificar y dejar registro.
- No tomar partido por un equipo con el que tenga relación.

### 4.6 Administrador

**Objetivo:** operar la liga y hacerla crecer sin romper la confianza.

**Necesita:**

- Controlar usuarios, equipos y torneos.
- Configurar temporadas y ventanas.
- Gestionar perfiles de canchas.
- Ver métricas.
- Auditar a soporte.
- Definir reglas y comunicarlas.

## 5. Loop central

```
Registro → Equipo → Plantel → Partido → Turno → Confirmación
   → Juego → Resultado → Confirmación/Disputa → Tabla
   → Temporada → Palmarés → Reset
```

### Loop del jugador libre

```
Registro → Perfil libre → Disponibilidad → Invitación a partido
   → Juego → Resultado → Vuelve a estar libre
```

### Loop del traspaso

```
Ventana → Oferta/solicitud → Consentimiento del jugador
   → Acuerdo entre equipos → Traspaso → Nuevo equipo
```

### Loop de confianza

```
Reporte → Notificación → Respuesta → Revisión de soporte
   → Sanción o absolución → Apelación → Registro
```

## 6. Principios de producto

1. **La confianza está antes que la velocidad.** Un resultado dudoso es peor que un resultado tardío.
2. **El capitán tiene que poder operar desde el celular, en la cancha, en menos de dos minutos.**
3. **Las reglas se muestran antes de que hagan falta.** Puntos, plazos, sanciones y ventanas tienen que estar visibles.
4. **El historial es el activo.** Partidos, goles, temporadas y sanciones no se borran; se archivan.
5. **La simplicidad se gana recortando.** Cada campo nuevo en un formulario es una razón para abandonar.
6. **La administración necesita proceso, no solo poder.** Toda sanción tiene motivo, plazo, evidencia y apelación.
7. **El dinero no puede contaminar la competencia.** La liga es sin premio; los torneos especiales son otra categoría.
8. **Buscar y mostrarse son cosas distintas.** `usuario#hashtag` sirve para encontrarte; el nombre de jugador es lo que se ve en el perfil y las estadísticas.
9. **El perfil es una vidriera deportiva.** Fotos, puntos fuertes y estadísticas presentan al jugador, pero no reemplazan los resultados validados.

## 7. Alcance por fase

| Módulo | MVP | V1 | V2 |
|---|---|---|---|
| Cuentas y perfiles | Registro, login, perfil deportivo con nombre de jugador, 3 fotos, puntos fuertes y estadísticas, búsqueda por `usuario#hashtag` | Verificación de teléfono, privacidad avanzada | SSO, integraciones |
| Equipos | Creación, logo, plantel, capitán y subcapitán | Historial, palmarés, estadísticas avanzadas | — |
| Invitaciones | Usuarios existentes y links de registro | Invitaciones masivas | — |
| Jugadores libres | Perfil, disponibilidad, invitación a partidos | Reputación y calificaciones | Matchmaking automático |
| Partidos | Abiertos y dirigidos, postulaciones, confirmación | Reprogramación, cancelación avanzada | Sugerencia de rivales |
| Canchas | Perfiles cargados a mano y reserva externa | Panel para complejos | Integración con sistemas de reservas |
| Resultados | Carga, confirmación, disputa y corrección auditada | Evidencia multimedia | — |
| Temporada y tabla | Tabla en vivo, badges, palmarés, reset | — | — |
| Goles y estadísticas | Carga, validación, goleadores, stats de equipo | Asistencias, MVP, gráficos | — |
| Traspasos | — | Ventanas, consentimiento, límites | Compensaciones |
| Reportes y sanciones | Reporte, notificación, respuesta, sanción, apelación básica | SLAs, reincidencia, panel avanzado | — |
| Notificaciones | In-app y email | Push | WhatsApp |
| Administración | Usuarios, equipos, partidos, reportes, canchas | Finanzas y métricas | Multi-ciudad |
| Torneos especiales | — | Piloto con un torneo | Pagos, premios y fixture completo |
| Pagos | Registro de precio y estado | Seña online | Checkout, split y reembolsos |

## 8. Fuera de alcance (por ahora)

- Chat general o red social.
- Streaming de partidos.
- Apuestas.
- Estadísticas físicas (GPS, wearables).
- Arbitraje profesional dentro de la plataforma.
- Ligas infantiles o juveniles.
- Compra/venta de jugadores con dinero en la liga amateur.
- Aplicación nativa en la primera fase.
- Integración automática con todos los complejos de la ciudad.

## 9. Supuestos

- La ciudad inicial es Bahía Blanca, Argentina.
- El público es adulto, amateur, mixto o masculino según el torneo.
- La moneda es el peso argentino (ARS).
- El idioma es español rioplatense.
- Los partidos se juegan en complejos de fútbol 5, 7 u 11.
- Los equipos consiguen y pagan el turno directamente con el complejo. La plataforma no garantiza la disponibilidad: muestra perfiles de canchas y registra dónde se juega.
- La plataforma no es árbitro ni organizadora física del partido: facilita la organización y registra el resultado.
- La liga es sin premio económico. Los torneos especiales pueden tener valor económico, pero se tratan como producto separado.
- El MVP se lanza con un grupo cerrado de equipos y complejos aliados.

## 10. Métricas de éxito

### Métrica norte

**Partidos oficiales validados por semana.** No partidos creados: partidos jugados, con resultado confirmado y que suman a la tabla.

### Métricas de activación

- % de capitanes nuevos que crean equipo y publican su primer partido en 14 días.
- % de equipos que completan el plantel mínimo en 7 días.
- % de jugadores invitados que aceptan la invitación.

### Métricas de liquidez

- % de partidos abiertos que consiguen rival en 48 horas.
- Tiempo medio desde la publicación hasta la confirmación.
- % de partidos con cancha declarada que se juegan.

### Métricas de confianza

- % de resultados confirmados sin intervención de soporte.
- Tiempo medio de resolución de disputas.
- % de reportes resueltos dentro del SLA.
- Reincidencia de sanciones.

### Métricas de retención

- % de equipos activos al mes 3 y al mes 6.
- Partidos por equipo por mes.
- % de jugadores que siguen en el mismo equipo al cerrar la temporada.

### Métricas de negocio (V2)

- Ingresos por torneos especiales.
- Ticket promedio por equipo.
- % de ocupación de turnos aliados.

## 11. Glosario

| Término | Definición |
|---|---|
| **Equipo** | Organización deportiva con nombre, logo, plantel y capitán. |
| **Plantel** | Conjunto de jugadores habilitados de un equipo. |
| **Capitán** | Usuario responsable del equipo. Puede gestionar plantel, partidos, resultados y reportes. |
| **Subcapitán** | Usuario designado por el capitán. Puede crear partidos y cargar resultados, pero no gestionar el plantel. |
| **Jugador libre** | Usuario registrado sin equipo. Puede ser invitado a partidos puntuales. |
| **Invitado / guest** | Participante sin registro, creado por un capitán, con icono predeterminado. |
| **Partido oficial** | Partido que cumple las condiciones para sumar a la tabla de la temporada. |
| **Postulación** | Solicitud de un equipo para jugar un partido con invitación abierta. |
| **Turno** | Franja de fecha y hora que el equipo reserva con el complejo. La plataforma no la garantiza ni la bloquea. |
| **Temporada** | Ciclo de 6 meses con tabla propia y palmarés al cierre. |
| **Ventana de traspasos** | Semana cada 3 meses en la que se pueden concretar cambios de equipo. |
| **Orden de traspaso** | Inicio formal de una negociación de pase de un jugador. |
| **Reporte** | Denuncia de un capitán contra otro equipo o jugador por un hecho concreto. |
| **Sanción** | Consecuencia aplicada por soporte: advertencia, suspensión, pérdida de puntos o restricción. |
| **Fair play** | Indicador de conducta deportiva; no reemplaza los puntos de la tabla. |
| **Palmarés** | Historial de posiciones y logros de un equipo al cierre de cada temporada. |
| **Nombre de usuario#hashtag** | Identificador único para buscar y mencionar a una persona dentro de la plataforma. No es el nombre visible en el perfil. |
| **Nombre de jugador** | Nombre visible en el perfil, las tarjetas, los goleadores y las estadísticas. No es único. |
| **Puntos fuertes** | Hasta 3 características deportivas que define el capitán del equipo. No son estadísticas ni calificaciones. |
| **Carrusel de perfil** | Hasta 3 fotos del jugador; la primera es la portada y se usa en tarjetas y búsqueda. |
