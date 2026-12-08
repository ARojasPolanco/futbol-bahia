# E4.1 — Resultados, puntos y tabla

**Fecha:** 8 de diciembre de 2026  
**Alcance:** temporada, carga de resultado, confirmación, estado oficial, libro de puntos y tabla de posiciones.

## Tests de componente y unidad

- `tests/lib/result.test.ts`: puntos, validación de marcador, auto-confirmación y cálculo/orden de tabla.
- `tests/components/result-form.test.tsx`: formulario de resultado.
- `tests/components/season-form.test.tsx`: formulario de temporada.
- `tests/components/podium-badge.test.tsx`: copas de oro, plata y bronce con número.
- Tests anteriores de canchas, partidos, equipos, perfil y auth.

Resultado:

- **21 archivos de test**
- **55 tests pasaron**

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

### Tabla

1. Se abrió `/tabla`.
2. Se mostró la temporada activa.
3. Bahía FC quedó 1.º con 3 puntos, 3 GF y 1 GC.
4. Atlético Prueba quedó 2.º con 0 puntos, 1 GF y 3 GC.
5. No se mostró insignia de podio porque ningún equipo llegó a 5 partidos.

### Insignias de podio

Para probar las copas se agregaron datos de prueba con tres equipos y al menos 5 partidos cada uno:

1. **Bahía FC**: 1.º, 5 partidos, 15 puntos.
2. **Atlético Prueba**: 2.º, 10 partidos, 9 puntos.
3. **Deportivo Tercero**: 3.º, 5 partidos, 6 puntos.

La tabla mostró:

- Copa de oro con el número 1.
- Copa de plata con el número 2.
- Copa de bronce con el número 3.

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

## Pendientes de E4

- Resolución de disputas por soporte.
- Cierre de temporada y palmarés.
- Tabla de goleadores.
- Correcciones administrativas versionadas.
- Final de desempate para el 1.º puesto.
- Prueba manual de auto-confirmación a las 48 horas.
- Prueba manual de disputa de resultado.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

Crear la temporada desde `/admin/temporada` con un usuario incluido en `ADMIN_EMAILS`.
