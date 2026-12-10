# Pruebas

Esta carpeta guarda la evidencia de cada fase: tests de componentes, salida de comandos y capturas del testeo manual.

## Fases

| Fase | Alcance | Evidencia |
|---|---|---|
| E0 | Next.js, Docker, Postgres local, migraciones y health check. | [`e0/`](e0/) |
| E1 | Registro, login de prueba, nombre de usuario, perfil deportivo y búsqueda. | [`e1/`](e1/) |
| E2 | Equipos, plantel, invitaciones, subcapitán y perfil público. | [`e2/`](e2/) |
| E3 | Canchas, partidos, postulaciones, invitación directa, jugadores libres, guests y reprogramación. | [`e3/`](e3/) |
| E3 — errores | Validaciones, permisos, duplicados y solapamientos. | [`e3/errores/`](e3/errores/) |
| E4 | Temporada, resultado, confirmación, divisiones, copas, podios, goleadores, disputas, correcciones y estadísticas. | [`e4/`](e4/) |
| E5 | Reportes, sanciones, apelaciones, notificaciones, email de sanciones, auditoría, panel, métricas e imágenes locales. | [`e5/`](e5/) |
| E6.1 a E6.4 | Legal, edad, consentimiento, backups, playbook, analítica, monitoreo, QA y beta local con 10 equipos y 3 complejos. | [`e6/`](e6/) |
| E7.1 | Rediseño visual: sistema claro, shell, home y tabla. | [`e7/`](e7/) |

## Cómo se ejecutan los tests

```bash
npm test
npm run typecheck
npm run build
```

La app se levanta con:

```bash
npm run dev -- -p 3001
```

Y se prueba en `http://localhost:3001`.
