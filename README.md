# Fútbol Bahía

**Plan de producto v0.3 — borrador para validación**  
**Fecha:** 6-7 de diciembre de 2026  
**Estado:** E0 completo. E1 implementado. E2.1 implementado. E3.2 implementado. E4.1 y E4.2 implementados con divisiones F5/F7/F9/F11, cierre de temporada, podios, goleadores, disputas, correcciones versionadas y estadísticas de jugador. E5 completo con reportes, sanciones, bloqueos en partidos e invitaciones, apelaciones, notificaciones in-app, email de sanciones, auditoría y panel de administración. E6.1 a E6.4 implementados con legal, edad, consentimiento, backups, playbook, analítica, monitoreo, QA y beta local con 10 equipos, 3 complejos y carga. E7.1 en curso: rediseño visual claro con shell, home y tabla; quedan beta real, dispositivos, credenciales y el resto de las pantallas.  
**Decisiones iniciales:** D01-D06 y D21-D23 cerradas, y reglas de puntos definidas.  
**Stack:** Next.js + Postgres; Render free (Docker) para producción, Vercel para previews, Neon y Cloudinary.

## La idea en una frase

Fútbol Bahía es la liga amateur de fútbol de Bahía Blanca: equipos, jugadores, partidos, resultados, tabla, traspasos y sanciones en un solo lugar, con reglas claras y historial deportivo real.

## El loop que tiene que funcionar

1. Un capitán registra su equipo y completa el plantel.
2. El equipo consigue un partido: invitación abierta, postulación o invitación directa.
3. Se confirma la cancha, el horario, el precio y el rival.
4. Se juega y un capitán carga el resultado.
5. El rival confirma o disputa.
6. El resultado validado suma puntos a la tabla de la temporada.
7. La temporada cierra a los 6 meses, deja los podios y se reinicia.
8. Cada 3 meses se abre una ventana de traspasos.

Si ese loop no es confiable, nada de lo demás importa. Por eso el plan prioriza **resultados verificables, canchas con datos confiables y reglas de elegibilidad** antes que funciones sociales o de crecimiento.

## Cómo se suman los puntos

- Victoria 3, empate 1, derrota 0.
- Solo suman los partidos oficiales validados.
- La tabla oficial no muestra puntos provisionales: los partidos pendientes se ven aparte.
- Walkover: 3-0 y 3 puntos, sin goles individuales.
- Retiro: se mantienen los partidos jugados; los pendientes se dan por perdidos 3-0.
- Desempate: puntos, diferencia de gol, goles a favor, resultado entre sí, fair play y final opcional para el 1.º.
- Insignia de líder en vivo y podios al cierre: mínimo 5 partidos oficiales validados.

## Perfil de jugador

- **Nombre de usuario#hashtag:** sirve para que te busquen dentro de la plataforma. Es único y se muestra como dato secundario.
- **Nombre de jugador:** es el nombre visible en el perfil, las tarjetas, los goleadores y las estadísticas.
- **Estadísticas:** se calculan automáticamente desde partidos oficiales validados y goles.
- **Puntos fuertes:** hasta 3 etiquetas por temporada que define el capitán del equipo.
- **Carrusel de 3 fotos:** presentación del jugador con portada, moderación y estética de perfil profesional.

El detalle está en [`docs/13-perfil-de-jugador.md`](docs/13-perfil-de-jugador.md).

## Los cinco problemas que hay que resolver primero

1. **Confianza en los resultados.** La especificación dice que el segundo equipo no puede cargar el resultado, pero no dice qué pasa si el primero carga un resultado erróneo. Sin confirmación, disputa y auditoría, la tabla pierde valor.
2. **Canchas con datos confiables.** El capitán necesita saber dónde juega, cómo reservar y cuánto sale. La plataforma no gestiona la reserva: carga perfiles de canchas a mano y deja registro de la cancha declarada.
3. **Traspasos sin conflicto.** Falta el consentimiento del jugador, los límites por ventana y qué pasa con los jugadores libres.
4. **Reputación y sanciones.** Los reportes existen, pero no hay catálogo de sanciones, plazos, evidencia ni apelación. Sin eso, el soporte improvisa y la comunidad pierde confianza.
5. **Operación de soporte.** Los administradores tienen "control total", pero se necesitan roles acotados, auditoría y acuerdos de tiempo de respuesta.

## Documentos

| Documento | Qué contiene |
|---|---|
| [01 — Visión, alcance y personas](docs/01-vision-y-alcance.md) | Problema, propuesta de valor, personas, loop, alcance por fase y métricas. |
| [02 — Roles, permisos y estados](docs/02-roles-y-permisos.md) | Quién puede hacer qué, estados de cuenta y equipo, roles administrativos. |
| [03 — Reglas de negocio](docs/03-reglas-de-negocio.md) | Catálogo de reglas: temporada, partidos, resultados, traspasos, reportes, pagos y torneos. |
| [04 — Modelo de dominio](docs/04-modelo-de-dominio.md) | Entidades, relaciones, invariantes y máquinas de estado. |
| [05 — Flujos principales](docs/05-flujos-principales.md) | Recorridos completos: capitán, jugador libre, partido, resultado, reporte, traspaso y cierre. |
| [06 — Backlog MVP](docs/06-backlog-mvp.md) | Épicas y tareas del producto mínimo viable, con prioridad y dependencias. |
| [07 — Backlog V1 y V2](docs/07-backlog-v1-v2.md) | Traspasos, reputación, pagos, torneos especiales, chat y crecimiento. |
| [08 — Roadmap](docs/08-roadmap.md) | Fases, hitos, dependencias y criterios de salida. |
| [09 — Decisiones abiertas](docs/09-decisiones-abiertas.md) | Las decisiones que hay que tomar antes de diseñar y construir. |
| [10 — Riesgos y métricas](docs/10-riesgos-y-metricas.md) | Riesgos, mitigaciones, métricas y modelo operativo. |
| [11 — Etapas de implementación](docs/11-etapas-implementacion.md) | Etapas técnicas con Next.js + Postgres. |
| [12 — Stack y despliegue](docs/12-stack-deploy.md) | Vercel, Neon, Cloudinary, Render, Hostinger y Docker. |
| [Pruebas](pruebas/README.md) | Evidencia de tests de componentes y testeo manual por fase. |
| [13 — Perfil de jugador](docs/13-perfil-de-jugador.md) | Nombre de jugador, `usuario#hashtag`, estadísticas, puntos fuertes y carrusel de 3 fotos. |

## Desarrollo local

Requisitos: Node 22+ y Docker Desktop.

1. Copiar variables de entorno:

   PowerShell: `Copy-Item .env.example .env.local`  
   Bash: `cp .env.example .env.local`

2. Instalar dependencias: `npm install`
3. Levantar Postgres: `docker compose up -d db`
4. Aplicar migraciones: `npm run db:migrate`
5. Iniciar Next.js: `npm run dev`
6. Ejecutar tests: `npm test`

Todo el stack en Docker:

```bash
docker compose -f docker-compose.dev.yml up --build
```

Modo producción local:

```bash
docker compose up --build
```

La app queda en `http://localhost:3000` y Postgres en `localhost:5433`.

## Decisiones iniciales

| # | Decisión | Elección | Estado |
|---|---|---|---|
| D01 | ¿Web mobile-first/PWA o app nativa? | PWA mobile-first; nativa solo si la retención lo justifica. | Cerrada |
| D02 | ¿Los traspasos entran en el MVP? | No. MVP sin traspasos; V1 con ventanas, consentimiento y límites. | Cerrada |
| D03 | ¿Cómo se validan los resultados? | Confirmación del rival, auto-confirmación a las 48 h y disputa con evidencia. | Cerrada |
| D04 | ¿El jugador debe aceptar su traspaso? | Sí, obligatorio. Sin consentimiento no hay traspaso. | Cerrada |
| D05 | ¿Cómo se gestionan las canchas y turnos? | Perfiles de canchas cargados a mano; cada equipo consigue su turno. Panel para complejos en V1. | Cerrada |
| D06 | ¿Se cobra online en el MVP? | No. Se registra precio y estado de pago; pasarela en V2. | Cerrada |
| D07 | ¿Los invitados sin registro cuentan para la tabla de goleadores? | No. Sí cuentan para el resultado y las estadísticas del equipo. | Abierta |
| D08 | ¿Calificaciones a jugadores libres? | Después del partido, en una ventana de 24-72 h. | Abierta |
| D09 | ¿Edad mínima? | 18 años en el MVP. | Abierta |
| D21 | ¿Cómo se identifica y muestra un jugador? | `usuario#hashtag` para buscar; nombre de jugador para mostrar. | Cerrada |
| D22 | ¿Quién define los puntos fuertes? | El capitán, de un catálogo cerrado y hasta 3 por temporada. | Cerrada |
| D23 | ¿Cuántas fotos tiene el perfil? | Carrusel de hasta 3 fotos, con portada y moderación. | Cerrada |

Las 23 decisiones, con opciones y consecuencias, están en [`docs/09-decisiones-abiertas.md`](docs/09-decisiones-abiertas.md). La tabla anterior resume las decisiones iniciales y las nuevas del perfil; D10-D20 están desarrolladas en ese documento.

## Convenciones

- **[DEFINIDO]**: está en la especificación original.
- **[PROPUESTO]**: lo agregamos para cerrar un hueco; requiere validación del equipo.
- **[DECISIÓN]**: hay que elegir entre opciones. Está desarrollado en `09-decisiones-abiertas.md`.
- **MVP**: beta cerrada con el loop principal.
- **V1**: primera versión pública con traspasos y reputación.
- **V2**: monetización, torneos especiales y crecimiento.
