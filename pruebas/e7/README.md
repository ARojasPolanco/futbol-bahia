# E7.1 — Rediseño visual: shell, home y tabla

**Fecha:** 10 de diciembre de 2026  
**Dirección:** claro y minimalista.  
**Alcance:** sistema de diseño base, header/footer compartidos, menú mobile, home, tabla, goleadores, podios y partidos.

## Sistema de diseño

- Fondo claro `#f5f7f3`.
- Superficies blancas con borde suave y sombra baja.
- Verde principal `#138a4d` y verde oscuro `#0d6b3b`.
- Texto principal `#101a13`, secundario `#5d6f63`.
- Radios de 10 a 24 px.
- Botones primarios verdes con texto blanco.
- Botones secundarios blancos con borde.
- Inputs blancos con foco verde.
- Badges y pills suaves.

## Shell

- Componente compartido `SiteHeader`.
- Header sticky con blur.
- Navegación pública y de admin.
- Menú mobile con `<details>`.
- Estado de sesión y acceso a cuenta.
- Footer compartido `SiteFooter`.
- Logo con punto verde.

## Home

- Hero nuevo: “Tu equipo. Tu liga. Tu tabla.”
- Acciones principales: ver tabla y crear cuenta.
- Datos rápidos: 4 formatos, 48 horas, 5 partidos.
- Acceso integrado en el hero.
- Cuatro tarjetas de propuesta.
- Pasos de uso.
- CTA final.

Capturas:

- `01-home-desktop.png`
- `02-home-mobile.png`

## Tabla

- Encabezado de página con temporada y regla de copas.
- Tabs de formato.
- Tabla con columnas ordenadas: PJ, PG, PE, PP, GF, GC, DG, PTS.
- Top 3 resaltado.
- Copas para equipos con 5 partidos.
- En mobile se ocultan PG, PE, PP, GF y GC; quedan PJ, DG y PTS.
- Leyenda de columnas.

Capturas:

- `03-tabla-desktop.png`
- `04-tabla-mobile.png`

## Goleadores

- Encabezado con temporada y aviso de invitados/autogoles.
- Tabs de formato.
- Tabla con top 3 resaltado.
- Columnas jugador, equipo y goles.
- Empty state con acceso a partidos.

Capturas:

- `05-goleadores-desktop.png`
- `05b-goleadores-mobile.png`

## Podios

- Encabezado “Podios.”.
- Temporada cerrada con cantidad de divisiones.
- Podios por formato con copas.
- Links de equipo sin subrayado.
- Empty state.

Captura:

- `06-podios-desktop.png`

## Partidos

- Encabezado “Buscando rival.”.
- Botón crear partido.
- Tarjetas con fecha, equipo, formato, cancha, nivel y precio.
- Estado “Buscando rival” y flecha de acción.
- Mobile en dos columnas con estado abajo.

Capturas:

- `07-partidos-desktop.png`
- `07b-partidos-mobile.png`

## Canchas

- Grid de complejos con formatos, dirección, teléfono, precio y reserva.
- Empty state.
- Mobile en una columna.

Capturas:

- `08-canchas-desktop.png`
- `08b-canchas-mobile.png`

## Buscar

- Buscador con resultado en tarjeta.
- Estado inicial y sin resultados.
- Mobile en una columna.

Captura: `09-buscar-desktop.png`

## Equipo público

- Hero con escudo, formatos, zona, estado y plantel.
- Posiciones por formato, copas y jugadores.
- Capitán y reporte de equipo.
- Mobile apilado.

Captura: `10-equipo-publico-desktop.png`

## Jugador público

- Avatar circular de 5 cm.
- Perfil deportivo en grilla.
- Estadísticas y últimos partidos.
- Mobile apilado.

Capturas:

- `11-jugador-publico-desktop.png`
- `11b-jugador-mobile.png`

## Cuenta

- Hero de perfil con avatar, estado y accesos.
- Datos deportivos en tarjetas.
- Acciones de cuenta.

Captura: `12-cuenta-desktop.png`

## Mi equipo

- Hero del equipo con escudo y acciones.
- Plantel con roles y acciones de capitán.
- Invitaciones y link de registro.

Captura: `13-equipo-desktop.png`

## Invitaciones

- Encabezado “Pendientes.”.
- Empty state y tarjetas de invitación.

Captura: `14-invitaciones-desktop.png`

## Detalle de partido

- Hero con local, visitante, formato, fecha, cancha y estado.
- Detalle en grilla.
- Marcador e historial de versiones.
- Acciones de resultado, postulaciones, invitaciones, guests y reprogramación.

Capturas:

- `15-partido-detalle-desktop.png`
- `15b-partido-detalle-mobile.png`

## Formularios

- Crear partido con header/footer y formulario en panel.
- Perfil deportivo con grilla de dos columnas.
- Crear y editar equipo con el mismo shell.
- Inputs, selects y fieldsets unificados.

Capturas:

- `16-crear-partido-desktop.png`
- `16b-crear-partido-mobile.png`
- `17-perfil-form-desktop.png`

## Panel de administración

- Layout compartido con `SiteHeader` variante admin y `SiteFooter`.
- Menú con Panel, Usuarios, Equipos, Reportes, Sanciones, Disputas, Resultados, Canchas, Temporada, Analítica, Auditoría y Ver sitio.
- Dashboard con métricas operativas y accesos.
- Usuarios, equipos, reportes, sanciones, disputas, resultados, canchas, temporada, analítica y auditoría con el mismo encabezado y tarjetas.
- Menú mobile con todos los accesos.

Capturas:

- `18-admin-panel-desktop.png`
- `18b-admin-panel-mobile.png`
- `19-admin-usuarios-desktop.png`
- `20-admin-equipos-desktop.png`
- `20b-admin-equipos-mobile.png`
- `21-admin-reportes-desktop.png`
- `22-admin-sanciones-desktop.png`
- `23-admin-disputas-desktop.png`
- `24-admin-resultados-desktop.png`

## Estadísticas en gráficos

- Perfil de jugador: goles por partido, resultados del equipo y goles acumulados.
- Perfil de equipo: puntos por partido, resultados, puntos acumulados y goles a favor/en contra.
- Componentes propios sin dependencias: barras, barra dividida, línea y comparación.
- Accesibles con `role="img"` y resumen textual.
- Grilla de dos columnas en desktop y una en mobile.

Capturas:

- `25-jugador-estadisticas-desktop.png`
- `25b-jugador-estadisticas-mobile.png`
- `26-equipo-estadisticas-desktop.png`
- `26b-equipo-estadisticas-mobile.png`

## Verificación

- **34 archivos de test**
- **100 tests pasando**
- Typecheck y build OK.
- Home, tabla, goleadores, podios, partidos, canchas, buscar, equipo, jugador, cuenta, invitaciones, detalle de partido, formularios y panel de administración.
- Verificadas con Chrome headless en 1440 px y 500 px.

## Pendientes del rediseño

- Páginas de onboarding, invitación por link y errores.
- Estados vacíos y mensajes de error en todas las pantallas.
- Revisión de accesibilidad y contraste final.
