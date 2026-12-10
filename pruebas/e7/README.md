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

## Verificación

- **33 archivos de test**
- **95 tests pasando**
- Typecheck y build OK.
- Home y tabla verificados con Chrome headless en 1440 px y 500 px.

## Pendientes del rediseño

- Canchas, buscar, equipo, jugador y perfil público.
- Formularios de partido, resultado, equipo, perfil y canchas.
- Panel de administración completo.
- Estados vacíos y mensajes de error en todas las pantallas.
- Revisión de accesibilidad y contraste final.
