# 13 — Perfil de jugador

Este documento define cómo se identifica, se muestra y se presenta un jugador dentro de Fútbol Bahía. Separa tres conceptos que no deben mezclarse:

1. **Nombre de usuario + hashtag:** sirve para buscar personas dentro de la plataforma.
2. **Nombre de jugador:** es el nombre visible en el perfil, las tarjetas, la tabla de goleadores y las estadísticas.
3. **Puntos fuertes:** son características declaradas por el capitán del equipo, no estadísticas calculadas.

El objetivo es que el perfil funcione como una **vidriera deportiva**: que un jugador pueda mostrarse, que un capitán pueda encontrarlo y que su historial hable por él.

## 1. Los nombres del jugador

| Concepto | Para qué sirve | ¿Es único? | ¿Se muestra como nombre principal? |
|---|---|---|---|
| **Nombre de usuario#hashtag** | Buscar y mencionar a una persona dentro de la plataforma. | Sí. El conjunto `usuario#ABCD` es único. | No. Se muestra chico, como dato secundario. |
| **Nombre de jugador** | Presentar al jugador en su perfil, tarjetas, goleadores y estadísticas. | No. Puede repetirse. | Sí. Es el nombre visible. |
| **Nombre de la cuenta** | Dato de la cuenta de acceso. | No. | No se usa como nombre principal; solo como respaldo si falta el nombre de jugador. |

### 1.1 Nombre de usuario y hashtag

- El identificador de búsqueda se forma como `usuario#hashtag`, por ejemplo `martin10#K7QP`.
- El nombre de usuario se elige al completar el onboarding y se normaliza a minúsculas.
- El hashtag se genera automáticamente y se puede cambiar una vez cada 30 días.
- El conjunto se usa para:
  - buscar e invitar jugadores;
  - mencionar a un jugador en una solicitud o invitación;
  - desambiguar personas con el mismo nombre de jugador.
- En el perfil se muestra como dato secundario: `@martin10#K7QP`.
- El nombre de usuario no reemplaza al nombre de jugador en la tabla de goleadores ni en las tarjetas públicas.

### 1.2 Nombre de jugador

- Es el nombre que se muestra en el perfil público, la ficha del partido, la tabla de goleadores y las estadísticas.
- Puede ser el nombre real, un apodo deportivo o una combinación, por ejemplo `Martín "Titi" Gómez`.
- No es único: puede haber dos jugadores con el mismo nombre. Se diferencian por `usuario#hashtag`.
- Se puede editar, pero queda sujeto a moderación y a un límite para evitar cambios de identidad permanentes.
- No puede suplantar a otra persona, a un equipo, a un famoso ni contener contenido ofensivo.
- Si el jugador no lo completa, se usa el nombre de la cuenta como respaldo, pero el perfil queda marcado como incompleto.

**Regla propuesta:** el nombre de jugador se puede cambiar una vez por temporada. Un administrador puede corregirlo antes si hay suplantación o un error manifiesto, con auditoría.

## 2. Estadísticas del jugador

Las estadísticas se calculan automáticamente a partir de partidos oficiales validados y goles registrados. **No se editan a mano.**

### 2.1 Estadísticas del MVP

| Estadística | Origen | Notas |
|---|---|---|
| **Partidos jugados (PJ)** | Participaciones en partidos oficiales validados. | No cuentan partidos amistosos, anulados ni pendientes. |
| **Goles** | Eventos de gol del jugador. | No cuentan autogoles. Los goles de guests no entran en la tabla individual. |
| **Promedio de gol** | Goles / partidos jugados. | Se muestra con dos decimales. |
| **Equipo actual** | Membresía activa. | Si es jugador libre, se indica `Libre`. |
| **Posición** | Perfil deportivo. | Puede cambiar si el jugador actualiza su perfil. |
| **Temporadas** | Temporadas con al menos un partido validado. | El historial se conserva aunque cambie de equipo. |
| **Historial de partidos** | Partidos oficiales validados. | Equipo, rival, resultado, goles y fecha. |

### 2.2 Estadísticas de V1

- Asistencias.
- MVP del partido.
- Tarjetas y fair play.
- Calificación promedio como jugador libre.
- Rachas y comparativas por temporada.

### 2.3 Reglas de cálculo

1. Solo cuentan partidos oficiales validados dentro de una temporada.
2. Un partido anulado no suma a ninguna estadística.
3. Una corrección de resultado recalcula las estadísticas afectadas.
4. Los goles de un guest no cuentan para la tabla individual de goleadores.
5. Las estadísticas no se pueden editar manualmente: se corrigen desde el resultado o desde una corrección administrativa auditada.
6. El perfil muestra la temporada actual y el acumulado histórico por separado.

## 3. Puntos fuertes definidos por el capitán

Los **puntos fuertes** son características deportivas declaradas por el capitán del equipo. No son estadísticas, no son una calificación y no reemplazan los números.

### 3.1 Catálogo inicial

El capitán elige hasta **3 puntos fuertes** por jugador y por temporada. El catálogo puede incluir:

- Definición.
- Velocidad.
- Visión de juego.
- Quite y recuperación.
- Juego aéreo.
- Liderazgo.
- Resistencia.
- Polivalencia.
- Presión alta.
- Salida con pelota.

> El catálogo es configurable por administración. El capitán no puede escribir texto libre en esta primera versión: elige etiquetas para evitar insultos, ironías y datos sensibles.

### 3.2 Reglas

- Solo el capitán del equipo actual puede definir o cambiar los puntos fuertes.
- El jugador los ve en su perfil y puede pedir una revisión, pero no los edita por su cuenta.
- Se guardan con quién los definió, cuándo y para qué temporada.
- Cambiarlos queda auditado.
- No suman puntos, no afectan la tabla y no cambian las estadísticas.
- Se muestran como etiquetas en el perfil, debajo del nombre y junto a la posición.
- Si el jugador cambia de equipo, los puntos fuertes anteriores quedan en el historial; el nuevo capitán define los de la nueva temporada.
- Un jugador libre no tiene puntos fuertes permanentes hasta integrarse a un plantel.

### 3.3 Por qué los define el capitán

El capitán ve al jugador en los partidos y arma el equipo. Sus etiquetas ayudan a presentar al jugador ante otros equipos sin convertir el perfil en una autoevaluación libre. La moderación y el catálogo cerrado reducen el riesgo de abuso.

## 4. Carrusel de 3 fotos

El perfil incluye un carrusel de hasta **3 fotos** para presentar al jugador, con una estética de perfil profesional.

### 4.1 Composición

| Slot | Uso | Notas |
|---|---|---|
| **Foto 1 — Portada** | Se usa en la cabecera del perfil, tarjetas, búsqueda y goleadores. | Obligatoria para que el perfil se considere completo. |
| **Foto 2 — Presentación** | Acción, jugada o retrato deportivo. | Opcional. |
| **Foto 3 — Presentación** | Equipo, celebración o retrato alternativo. | Opcional. |

- El jugador puede reordenar las fotos y elegir cuál ocupa la portada (slot 1).
- La foto 1 no se puede eliminar sin reemplazarla si el perfil está publicado.
- Si no hay foto, se usa un avatar predeterminado con las iniciales del nombre de jugador.
- En el MVP las fotos se suben desde el perfil; no se permiten fotos de terceros sin permiso.

### 4.2 Reglas de contenido y moderación

- Solo el jugador puede subir sus fotos.
- Las fotos pasan por moderación antes de publicarse.
- No se permiten imágenes ofensivas, violentas, sexuales, políticas o que suplanten a otra persona.
- El jugador declara que tiene derecho a usar la imagen.
- Si la cuenta se da de baja, las fotos se eliminan o se anonimizan, pero el historial deportivo se conserva.
- La visibilidad del perfil aplica también a las fotos: si el perfil es privado, las fotos no se muestran al público.
- El sistema guarda el estado de cada foto: `pendiente`, `aprobada`, `rechazada`.

### 4.3 Especificación visual

- Formato recomendado: vertical 4:5.
- La portada se recorta a 4:5 para el perfil y a 1:1 para tarjetas.
- Peso máximo y formatos permitidos se definen con Cloudinary.
- El carrusel funciona con swipe en mobile y flechas en desktop.
- Las fotos se muestran en la ficha del jugador, no en la del equipo.

## 5. Pantalla de perfil

El perfil público se ordena así:

1. **Cabecera:** foto de portada, nombre de jugador, `@usuario#hashtag` en segundo plano, equipo actual, posición y puntos fuertes.
2. **Carrusel:** hasta 3 fotos con la portada primero.
3. **Tarjetas de estadísticas:** PJ, goles, promedio, temporadas.
4. **Temporada actual:** equipo, partidos, goles y posición.
5. **Historial:** partidos validados y palmarés.
6. **Insignias y logros:** top 3, goleador, fair play y torneos.
7. **Acciones:** invitar a un partido, invitar al equipo o compartir el perfil, según permisos.

### 5.1 Nombre visible en cada lugar

| Lugar | Se muestra |
|---|---|
| Perfil | Nombre de jugador. |
| Tarjetas y goleadores | Nombre de jugador. |
| Búsqueda | Nombre de jugador + `@usuario#hashtag`. |
| Invitaciones | Nombre de jugador + `@usuario#hashtag`. |
| Ficha del partido | Nombre de jugador. |
| Estadísticas | Nombre de jugador. |
| Administración | Nombre de jugador + `@usuario#hashtag` + email. |

## 6. Invariantes

1. `usuario#hashtag` es único; el nombre de jugador no.
2. El nombre de jugador es el nombre visible; el identificador de búsqueda no reemplaza al nombre.
3. Las estadísticas se derivan de partidos oficiales validados y no se editan a mano.
4. Los puntos fuertes los define el capitán, no el sistema ni el jugador.
5. Un jugador tiene como máximo 3 fotos activas.
6. La foto 1 es la portada y la única obligatoria para completar el perfil.
7. Toda foto y todo cambio de nombre pasan por moderación.
8. Un jugador suspendido conserva su perfil, pero no puede modificarlo ni recibir invitaciones.
9. El perfil de un jugador libre muestra su historial aunque no tenga equipo.
10. Los datos personales se anonimizan al darse de baja; el historial deportivo se conserva.
11. Un jugador libre no tiene puntos fuertes permanentes; las etiquetas anteriores quedan en el historial.

## 7. Criterios de aceptación

- Un jugador completa su nombre de jugador y ve su `@usuario#hashtag` como dato secundario.
- Otro usuario lo encuentra buscando por `usuario#hashtag`.
- El nombre de jugador aparece en el perfil, las tarjetas y los goleadores.
- El jugador sube 3 fotos, las ordena y la portada se usa en las tarjetas.
- Una foto rechazada no se publica y el jugador recibe el motivo.
- El capitán define 3 puntos fuertes y se ven como etiquetas en el perfil.
- Un resultado validado actualiza PJ, goles y promedio sin intervención manual.
- Una corrección de resultado recalcula las estadísticas.
- El perfil se ve bien en mobile y desktop.

## 8. Relación con el backlog

| Necesidad | Épica | Etapa |
|---|---|---|
| Nombre de jugador y búsqueda por `usuario#hashtag` | E01 — Identidad y perfiles | E1 |
| Carrusel de 3 fotos y moderación | E01 — Identidad y perfiles | E1 |
| Puntos fuertes definidos por el capitán | E02 — Equipos y plantel | E2 |
| Estadísticas del jugador y perfil público | E09 — Goles y estadísticas | E4 |
| Historial, insignias y palmarés en el perfil | E08 / E09 | E4 |
