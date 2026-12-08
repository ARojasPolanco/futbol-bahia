# E4 — Resultados, puntos, tabla y podios

**Fecha:** 8 de diciembre de 2026  
**Alcance:** temporada, carga de resultado, confirmación, estado oficial, libro de puntos, tabla de posiciones, divisiones por formato, copas de podio, cierre de temporada, podios por formato, tabla de goleadores, resolución de disputas, correcciones versionadas y estadísticas de jugador.

## Tests de componente y unidad

- `tests/lib/result.test.ts`: puntos, validación de marcador, auto-confirmación, cálculo/orden de tabla, copas con mínimo de 5 partidos, posición de un equipo y etiquetas de disputa.
- `tests/lib/scorers.test.ts`: goles por jugador, autogoles, invitados y validación de goles atribuidos.
- `tests/components/result-form.test.tsx`: formulario de resultado con goles por jugador y autogoles.
- `tests/components/dispute-result-form.test.tsx`: motivo, evidencia y aviso de Cloudinary.
- `tests/components/season-form.test.tsx`: formulario de temporada.
- `tests/components/podium-badge.test.tsx`: copas de oro, plata y bronce con número.
- `tests/components/format-podium.test.tsx`: podio de una división con las tres copas.
- `tests/components/format-positions.test.tsx`: posiciones del equipo por formato.
- Tests anteriores de canchas, partidos, equipos, perfil y auth.

Resultado:

- **25 archivos de test**
- **69 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)

## Testeo manual

Entorno local:

- Next.js en `http://localhost:3001`
- Postgres en Docker, puerto `5433`
- Google OAuth sin credenciales, por eso se usó el acceso de prueba local
- `ADMIN_EMAILS=perfil.prueba@futbolbahia.test`

### Temporada

1. Se ingresó como `perfil_prueba`.
2. Se abrió `/admin/temporada`.
3. Se creó **Temporada Bahía 2026**, del 01/12/2026 al 31/05/2027.
4. La temporada quedó activa.

### Preparación del partido

Para poder probar el flujo de resultado se usó un partido ya confirmado y se lo preparó con SQL:

- Se le asignó la temporada activa.
- Se marcó como oficial.
- Se movió la fecha al pasado.

Esto es preparación de datos de prueba, no un flujo de producto.

### Resultado

1. Se abrió el partido **Bahía FC vs Atlético Prueba**.
2. Se cargó el marcador **3-1** como Bahía FC.
3. El resultado quedó **Pendiente de confirmación**.
4. Se ingresó como `otro.jugador` (Atlético Prueba).
5. Se aceptó el resultado.
6. El partido pasó a **Validado** y el resultado a **Confirmado**.

### Goleadores

1. Se preparó el partido **Bahía FC vs Atlético Prueba** como confirmado, oficial y con fecha pasada.
2. Se cargó el resultado **3-1** y se atribuyeron los goles:
   - Perfil Prueba: 2.
   - Jugador Prueba: 1.
   - Otro Jugador: 1.
3. El rival confirmó el resultado.
4. Se abrió `/goleadores?formato=F5`.
5. La tabla mostró a **Perfil Prueba (2)**, **Jugador Prueba (1)** y **Otro Jugador (1)**.

Los goles de invitados y los autogoles no suman en la tabla individual. El formulario permite dejar en 0 los goles si no se conoce al autor.

### Disputa y resolución

1. Se creó un partido oficial **Bahía FC vs Atlético Prueba** y se cargó **2-0**.
2. `otro_jugador` (Atlético Prueba) disputó el resultado con el motivo: “El primer gol no fue de Bahía, terminó 1-1”.
3. El admin abrió `/admin/disputas` y vio el marcador, el motivo y el formulario de resolución.
4. Se eligió **Corregir el marcador**, se ingresó **1-1** y una nota.
5. Al resolver:
   - El resultado quedó confirmado.
   - El partido pasó a validado.
   - Se recalcularon los puntos de la tabla.
   - Se borraron los eventos de gol de ese partido.
6. `/tabla?formato=F5` mostró a Bahía FC con **19 puntos** y Atlético Prueba con **10**.

La carga de evidencia usa Cloudinary. En este entorno solo está el nombre del cloud, sin API key ni secret, así que la prueba se hizo sin archivo adjunto. El formulario y el campo `disputeEvidenceUrl` quedan listos para cuando estén las credenciales.

### Correcciones versionadas

1. Se abrió `/admin/resultados`.
2. Se corrigió el partido **Bahía FC vs Atlético Prueba** de **1-1** a **2-1** con motivo “el acta marca 2-1”.
3. Se corrigió otra vez a **1-1** con motivo “se revisa el video”.
4. La tabla se recalculó en cada corrección.
5. La página del partido mostró el historial:
   - **v1**: 2-1, corregido, con motivo y fecha.
   - **v2**: 1-1, corregido, con motivo y fecha.

Cada versión guarda marcador, estado, motivo, autor y fecha.

### Estadísticas de jugador

1. Al cargar un resultado se marcan los jugadores que jugaron.
2. Se abrió `/jugadores/perfil_prueba`.
3. Se mostró:
   - **3 partidos jugados**.
   - **2 goles**.
   - **0,67 goles por partido**.
   - Últimos partidos con rival, formato, fecha y marcador.

Los PJ salen de los jugadores marcados en partidos oficiales validados. Los goles salen de los eventos de gol.

### Auto-confirmación a las 48 horas

1. Se creó un resultado **pendiente** con fecha de envío de hace **49 horas**.
2. Se abrió `/tabla`, que ejecuta la auto-confirmación.
3. El resultado pasó a **Confirmado**.
4. El partido pasó a **Validado**.
5. Se crearon los puntos y la **v1** del resultado.

### Tabla

1. Se abrió `/tabla`.
2. Se mostró la temporada activa.
3. Bahía FC quedó 1.º con 3 puntos, 3 GF y 1 GC.
4. Atlético Prueba quedó 2.º con 0 puntos, 1 GF y 3 GC.
5. No se mostró insignia de podio porque ningún equipo llegó a 5 partidos.

### Divisiones por formato

La temporada tiene cuatro divisiones independientes:

- F5.
- F7.
- F9.
- F11.

El mismo equipo puede competir en varios formatos con el mismo plantel. Cada formato tiene su propia tabla, sus propios puntos y sus propias copas.

Datos de prueba:

**F5:**

| Posición | Equipo | Pts |
|---:|---|---:|
| 1.º | Bahía FC | 15 |
| 2.º | Atlético Prueba | 9 |
| 3.º | Deportivo Tercero | 6 |

**F7:**

| Posición | Equipo | Pts |
|---:|---|---:|
| 1.º | Atlético Prueba | 21 |
| 2.º | Deportivo Tercero | 9 |
| 3.º | Bahía FC | 0 |

El mismo Bahía FC es primero en F5 y tercero en F7. Atlético Prueba es segundo en F5 y primero en F7. Las tablas no se mezclan.

Se probaron las pestañas F5, F7 y F9. F9 aparece vacía porque todavía no tiene resultados cargados.

### Insignias de podio

Para probar las copas se agregaron datos de prueba con tres equipos y al menos 5 partidos cada uno:

1. **Bahía FC**: 1.º, 5 partidos, 15 puntos.
2. **Atlético Prueba**: 2.º, 10 partidos, 9 puntos.
3. **Deportivo Tercero**: 3.º, 5 partidos, 6 puntos.

La tabla mostró:

- Copa de oro con el número 1.
- Copa de plata con el número 2.
- Copa de bronce con el número 3.

### Cierre de temporada y podios

1. Se ingresó como `perfil_prueba` (admin).
2. Se abrió `/admin/temporada`.
3. Se presionó **Cerrar temporada**.
4. El cierre calculó el podio de cada formato y guardó las copas en `season_awards`.
5. Se abrió `/podios` y se vieron los podios de F5 y F7 de la temporada cerrada.

Solo entran equipos con al menos 5 partidos oficiales validados. F9 y F11 no generaron podio porque no tenían resultados.

Para dejar la demo con una temporada activa y los podios visibles, el cierre se ejecutó sobre la temporada real y después se generó **Temporada Bahía 2025** como temporada cerrada de ejemplo con los mismos podios. Es data de prueba, documentada acá.

### Posiciones por formato en el equipo

1. Se abrió `/equipos/bahia-fc`.
2. Se mostró **Bahía FC** 1.º de 3 en F5 y 3.º de 3 en F7.
3. Se mostraron las copas ganadas: oro en F5 y bronce en F7.

## Capturas

### 1. Temporada creada

![Temporada creada](01-temporada-creada.jpeg)

### 2. Formulario de resultado

![Cargar resultado](02-cargar-resultado.jpeg)

### 3. Resultado pendiente

![Resultado pendiente](03-resultado-pendiente.jpeg)

### 4. Resultado validado

![Resultado validado](04-resultado-validado.jpeg)

### 5. Tabla de posiciones

![Tabla](05-tabla-posiciones.jpeg)

### 6. Copas de podio

![Copas de podio](06-copas-podio.jpeg)

### 7. Tabla F5

![Tabla F5](07-tabla-f5.jpeg)

### 8. Tabla F7

![Tabla F7](08-tabla-f7.jpeg)

### 9. Tabla F9 vacía

![Tabla F9](09-tabla-f9.jpeg)

### 10. Podios por formato

![Podios](10-podios.jpeg)

### 11. Posiciones y copas del equipo

![Posiciones del equipo](11-equipo-posiciones.jpeg)

### 12. Tabla de goleadores

![Goleadores](12-goleadores.jpeg)

### 13. Formulario con goles por jugador

![Formulario de goleadores](13-formulario-goleadores.jpeg)

### 14. Disputa pendiente en administración

![Disputa pendiente](14-disputa-pendiente.jpeg)

### 15. Tabla después de corregir la disputa

![Tabla después de la disputa](15-tabla-post-disputa.jpeg)

### 16. Historial de versiones de un resultado

![Historial de versiones](16-historial-versiones.jpeg)

### 17. Estadísticas del jugador

![Estadísticas del jugador](17-estadisticas-jugador.jpeg)

### 18. Auto-confirmación a las 48 horas

![Auto-confirmación](18-auto-confirmacion.jpeg)

## Pendientes de E4

- Final de desempate para el 1.º puesto (opcional según la decisión de producto).
- Prueba manual de carga de evidencia con Cloudinary configurado.
- Carga real de F9 y F11.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

Crear la temporada desde `/admin/temporada` con un usuario incluido en `ADMIN_EMAILS`.
