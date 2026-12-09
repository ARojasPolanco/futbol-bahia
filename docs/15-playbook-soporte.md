# Playbook de soporte

## Canales

- Email: `soporte@futbolbahia.com` (reemplazar por el definitivo).
- Reportes y apelaciones: dentro de la app.
- Casos urgentes: violencia, amenazas o datos personales expuestos.

## Tiempos objetivo

| Caso | Primera respuesta | Resolución |
|---|---|---|
| Reporte de conducta | 24 h | 72 h |
| Disputa de resultado | 24 h | 72 h |
| Apelación de sanción | 48 h | 5 días |
| Error técnico P0 | 4 h | 24 h |
| Error técnico P1 | 48 h | 7 días |

## Flujo de disputa de resultado

1. Abrir `/admin/disputas`.
2. Leer el motivo y la evidencia.
3. Comparar con el resultado cargado y el historial de versiones.
4. Decidir:
   - Validar el resultado.
   - Corregir el marcador.
   - Anular el partido.
5. Escribir una nota clara.
6. Confirmar que la tabla y los goleadores se recalcularon.

## Flujo de reporte

1. Abrir `/admin/reportes`.
2. Verificar que la parte reportada tuvo derecho a respuesta.
3. Si falta respuesta, esperar o pedirla.
4. Resolver o descartar con nota.
5. Si corresponde sanción, crearla desde `/admin/sanciones`.

## Flujo de sanción

1. Elegir tipo: advertencia, suspensión, restricción, ban o pérdida de puntos.
2. Elegir jugador o equipo.
3. Escribir motivo y fecha de fin si aplica.
4. Para pérdida de puntos, elegir formato y cantidad.
5. Confirmar notificación in-app y email (si está configurado).

## Flujo de apelación

1. Abrir `/admin/sanciones`.
2. Leer el descargo.
3. Aceptar o rechazar con nota.
4. Si se acepta, verificar que la sanción quedó revocada y los puntos revertidos.

## Comunicación

- Usar lenguaje claro, sin tecnicismos.
- No revelar datos del reportante.
- No prometer resultados antes de revisar evidencia.
- Cerrar siempre con próximo paso y plazo.

## Escalamiento

- Violencia o amenazas: suspender preventivamente y escalar.
- Datos personales expuestos: ocultar contenido y revisar accesos.
- Error que afecta la tabla: congelar correcciones y avisar.
- Caso con menor de edad: escalar de inmediato.

## Revisión semanal

- Reportes abiertos.
- Disputas pendientes.
- Sanciones activas.
- Apelaciones pendientes.
- Errores P0/P1.
- Tiempo medio de resolución.
