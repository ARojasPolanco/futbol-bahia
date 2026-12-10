# Prueba de beta — 10 equipos, 3 complejos y flujo completo

**Fecha:** 10 de diciembre de 2026  
**Entorno:** Docker local (`localhost:3000`) + Postgres 17.

## Datos de prueba

Script idempotente: [`scripts/seed-beta.sql`](../scripts/seed-beta.sql).

| Dato | Cantidad |
|---|---:|
| Equipos | 10 |
| Jugadores | 40 |
| Complejos | 3 |
| Partidos | 40 |
| Entradas de puntos | 77 |
| Eventos de gol | 49 |

Los 3 complejos son:

- Complejo Norte.
- Complejo Sur.
- Complejo Oeste.

Los 10 equipos compiten en F5. Se generaron 3 rondas de partidos oficiales validados con resultados, puntos, alineaciones y goles.

## Flujo completo probado

Se usaron **Beta FC 1** y **Beta FC 2**:

1. Beta FC 1 creó un partido en Complejo Norte.
2. Beta FC 2 se postuló.
3. Beta FC 1 aceptó la postulación.
4. El partido quedó confirmado y oficial.
5. Beta FC 1 cargó **3-1** con goleadores.
6. Beta FC 2 confirmó el resultado.
7. El partido pasó a **Validado**.
8. La tabla F5 y los goleadores se actualizaron.

Capturas:

- `04-flujo-partido.jpeg`
- `05-tabla-10-equipos.jpeg`
- `06-goleadores-beta.jpeg`

## Prueba de carga

Script: [`scripts/load-test.mjs`](../scripts/load-test.mjs).

Comando:

```bash
node scripts/load-test.mjs http://localhost:3000 15 20
```

Resultado:

| Métrica | Valor |
|---|---:|
| Requests | 2.700 |
| Errores | 0 |
| RPS | 179,6 |
| Promedio | 63,3 ms |
| P50 | 63 ms |
| P95 | 97,6 ms |
| P99 | 128,6 ms |

Rutas medidas: home, tabla F5, goleadores F5, podios, partidos, canchas y health.

Salida completa: [`load-test.txt`](load-test.txt).

## Smoke de rutas

- Rutas públicas: 12/12 OK.
- Rutas protegidas: 14/14 redirigen a login.
- `/api/health`: app + base OK.

## Legal y ayuda

Publicado y enlazado desde el footer:

- `/legal/terminos`
- `/legal/privacidad`
- `/como-funciona`
- `/faq`

Capturas:

- `01-terminos.jpeg`
- `07-como-funciona.jpeg`
- `08-faq.jpeg`
- `10-privacidad.jpeg`

## Complejos

Captura de los 3 complejos: `09-canchas-3-complejos.jpeg`.

## Conclusión

- El flujo completo funciona sin intervención manual.
- La tabla y los goleadores se actualizan correctamente.
- La carga local no muestra errores con 20 requests concurrentes.
- Los datos de beta se pueden regenerar con el script.

## Pendientes

- Repetir con equipos y complejos reales.
- Probar en dispositivos reales.
- Probar email y Cloudinary con credenciales.
- Revisión legal profesional de los cuatro documentos.
