# 02 — Roles, permisos y estados

## 1. Roles del sistema

| Rol | Alcance | Descripción |
|---|---|---|
| **Visitante** | Global | Persona sin cuenta. Puede ver información pública y registrarse. |
| **Jugador libre** | Global | Usuario registrado sin equipo. Puede ser invitado a partidos puntuales. |
| **Jugador** | Equipo | Miembro del plantel sin permisos de gestión. |
| **Subcapitán** | Equipo | Jugador designado por el capitán. Crea partidos y carga resultados. No gestiona el plantel. |
| **Capitán** | Equipo | Responsable del equipo. Gestiona plantel, partidos, resultados, traspasos y reportes. |
| **Soporte** | Global | Revisa reportes, aplica sanciones temporales y atiende disputas. |
| **Administrador** | Global | Control total sobre usuarios, equipos, temporadas, canchas y torneos. |
| **Finanzas** | Global (V2) | Gestiona pagos, reembolsos y liquidación de torneos especiales. |
| **Responsable de complejo** | Complejo (V1) | Gestiona la disponibilidad y las reservas de un complejo aliado. |
| **Árbitro** | Partido (futuro) | Puede cargar resultados y reportes de un partido asignado. |

> Un usuario puede ser jugador de un equipo y, a la vez, capitán de ese equipo. Los roles son contextuales: "capitán de Racing" no significa "capitán de todos los equipos".

## 2. Matriz de permisos

**Referencias:** ✅ permitido · ⚠️ permitido con condiciones · 👁️ solo lectura · ❌ no permitido

| Acción | Visitante | Libre | Jugador | Subcapitán | Capitán | Soporte | Admin |
|---|---|---|---|---|---|---|---|
| Ver tabla, equipos y perfiles públicos | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Registrarse / crear cuenta | ✅ | — | — | — | — | — | — |
| Editar perfil propio | ❌ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Editar nombre de jugador | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ⚠️ |
| Subir y ordenar las 3 fotos del perfil | ❌ | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| Definir puntos fuertes de un jugador | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠️ |
| Moderar nombre y fotos de perfil | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ | ✅ |
| Crear equipo | ❌ | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Editar datos del equipo | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Invitar jugador al plantel | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠️ |
| Quitar jugador del plantel | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠️ |
| Designar subcapitán | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ❌ |
| Transferir la capitanía | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠️ |
| Crear partido | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ |
| Postular equipo a partido abierto | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ❌ |
| Aceptar/rechazar postulaciones | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ |
| Invitar equipo a un partido | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ |
| Cargar resultado | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ |
| Confirmar/disputar resultado | ❌ | ❌ | ❌ | ✅ | ✅ | ❌ | ⚠️ |
| Cargar goles propios | ❌ | ❌ | ✅ | ✅ | ✅ | ❌ | ✅ |
| Invitar jugador libre a un partido | ❌ | ❌ | ❌ | ⚠️ | ✅ | ❌ | ⚠️ |
| Crear participante sin registro (guest) | ❌ | ❌ | ❌ | ⚠️ | ✅ | ❌ | ⚠️ |
| Reportar equipo o jugador | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ✅ |
| Iniciar traspaso | ❌ | ❌ | ❌ | ❌ | ✅ | ❌ | ⚠️ |
| Aceptar/rechazar traspaso | ❌ | ❌ | ⚠️ | ⚠️ | ✅ | ❌ | ⚠️ |
| Ver traspasos | ❌ | ❌ | 👁️ propios | 👁️ propios | 👁️ propios | ✅ | ✅ |
| Intervenir un traspaso irregular | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ | ✅ |
| Ver reportes | ❌ | ❌ | ❌ | ❌ | 👁️ propios | ✅ | ✅ |
| Aplicar sanciones | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ temporal | ✅ |
| Banear usuarios/equipos | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Crear torneo especial | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Configurar temporada | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Gestionar perfiles de canchas | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |
| Reportar problema con una cancha | ❌ | ❌ | ❌ | ⚠️ | ✅ | ✅ | ✅ |
| Ver auditoría | ❌ | ❌ | ❌ | ❌ | ❌ | ⚠️ casos propios | ✅ |
| Gestionar pagos y reembolsos | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ | ✅ |

## 3. Reglas contextuales

### 3.1 Capitán

- Solo puede existir **un capitán activo por equipo**.
- El capitán puede delegar la capitanía en otro miembro del plantel. La acción queda auditada y notifica a todo el equipo.
- Si el capitán abandona el equipo o queda inactivo 30 días, se activa una sucesión:
  1. Se ofrece la capitanía al subcapitán.
  2. Si no acepta en 7 días, se ofrece a los miembros activos.
  3. Si nadie acepta, el equipo queda en pausa y no puede crear partidos oficiales.
- El capitán no puede quitarse a sí mismo del plantel sin transferir la capitanía.
- El capitán define hasta **3 puntos fuertes** por jugador y por temporada. Es una etiqueta declarativa, no una estadística ni una calificación. El cambio queda auditado.
- Un capitán con sanción activa no puede crear partidos, postularse ni cargar resultados.

### 3.2 Subcapitán

- El capitán designa **un subcapitán activo** por equipo.
- Puede crear partidos, aceptar postulaciones, cargar resultados y confirmar/disputar.
- **No puede** agregar ni quitar integrantes del plantel, ni cambiar el logo o el nombre del equipo.
- **No puede** definir los puntos fuertes de un jugador: esa decisión es del capitán.
- Puede agregar invitados sin registro o jugadores libres **solo para completar un partido**, no para el plantel.
- Si el capitán está suspendido, el subcapitán puede operar el partido, pero no puede fichar jugadores.

### 3.3 Jugador

- Puede ver todo lo público de su equipo.
- Puede editar su nombre de jugador y subir hasta 3 fotos a su perfil, sujetas a moderación.
- Puede ver sus puntos fuertes y pedir una revisión, pero no editarlos: los define el capitán.
- Sus estadísticas se calculan desde partidos validados y goles; no se editan a mano.
- Puede confirmar su disponibilidad para un partido.
- Puede cargar sus propios goles, sujeto a la validación del resultado.
- Puede aceptar o rechazar su propio traspaso.
- No puede ver reportes ni sanciones de otros.

### 3.4 Jugador libre

- No pertenece a ningún plantel.
- Mantiene su perfil, su carrusel de fotos y su historial aunque no tenga equipo.
- No tiene puntos fuertes permanentes hasta integrarse a un plantel; el capitán que lo invita puede destacarlo en la invitación, pero eso no se publica como etiqueta del perfil.
- Puede ser invitado a partidos como jugador puntual.
- Puede aceptar o rechazar invitaciones.
- Después del partido vuelve automáticamente a la condición de libre, salvo que se concrete un fichaje.
- Puede recibir reportes y sanciones.
- Un jugador libre suspendido no puede aceptar invitaciones.

### 3.5 Soporte

- Puede ver reportes, evidencia, historial y sanciones.
- Puede aplicar **sanciones temporales** (advertencia, suspensión de hasta 30 días, restricción de partidos).
- No puede banear permanentemente, eliminar cuentas ni modificar resultados validados.
- No puede intervenir en un caso donde él, un familiar o su equipo tenga interés. Debe derivar.
- Toda acción queda auditada.

### 3.6 Administrador

- Tiene control total, pero **no ilimitado**: cada acción sensible requiere motivo y queda auditada.
- Puede suspender, banear, corregir resultados, crear temporadas, canchas y torneos, y moderar nombres y fotos de perfil.
- Puede impersonar una cuenta solo en modo lectura y con registro de auditoría (recomendado).
- Debe usar 2FA.
- Las correcciones de resultados y los baneos requieren doble confirmación (recomendado).

### 3.7 Staff y conflicto de interés

- Una cuenta de staff no puede ser capitana ni jugadora de un equipo que compita en la liga.
- Si un miembro del staff quiere jugar, debe usar una cuenta personal separada y no intervenir en casos de su equipo.
- Los casos que involucren a un miembro del staff los resuelve otro administrador.

## 4. Estados de cuenta y equipo

### 4.1 Estados de usuario

| Estado | Puede iniciar sesión | Puede jugar | Puede crear partidos | Puede recibir invitaciones | Notas |
|---|---|---|---|---|---|
| `pendiente_verificacion` | ✅ (limitado) | ❌ | ❌ | ❌ | Debe verificar email. |
| `activo` | ✅ | ✅ | ✅ | ✅ | Estado normal. |
| `suspendido` | ✅ | ❌ | ❌ | ❌ | Sanción temporal. Muestra motivo y fin. |
| `baneado` | ❌ | ❌ | ❌ | ❌ | Sin acceso. Conserva historial. |
| `eliminado` | ❌ | ❌ | ❌ | ❌ | Datos anonimizados; historial deportivo se conserva. |

### 4.2 Estados de equipo

| Estado | Puede crear partidos | Puede postularse | Puede fichar | Aparece en tabla | Notas |
|---|---|---|---|---|---|
| `borrador` | ❌ | ❌ | ❌ | ❌ | Equipo en creación. |
| `activo` | ✅ | ✅ | ✅ | ✅ | Estado normal. |
| `incompleto` | ❌ | ❌ | ✅ | ❌ | No alcanza el plantel mínimo. |
| `suspendido` | ❌ | ❌ | ❌ | ⚠️ según sanción | Sanción temporal. |
| `baneado` | ❌ | ❌ | ❌ | ❌ | Sin acceso a la liga. |
| `archivado` | ❌ | ❌ | ❌ | ❌ | Equipo disuelto; conserva los podios. |

### 4.3 Efectos de una sanción

Una sanción puede combinar varios efectos:

- Bloquear la participación del jugador.
- Bloquear la creación de partidos del equipo.
- Bloquear la postulación del equipo.
- Quitar puntos o invalidar un partido.
- Restringir traspasos.
- Suspender el uso de la plataforma como equipo.

El sistema debe verificar el estado **en el momento de la acción**, no solo al inicio de la sesión.

## 5. Roles administrativos recomendados

| Rol | Puede ver reportes | Puede sancionar | Puede banear | Puede corregir resultados | Puede configurar temporada | Puede gestionar dinero |
|---|---|---|---|---|---|---|
| Soporte | ✅ | ⚠️ temporal | ❌ | ❌ | ❌ | ❌ |
| Moderador | ✅ | ⚠️ contenido | ❌ | ❌ | ❌ | ❌ |
| Administrador | ✅ | ✅ | ✅ | ✅ | ✅ | ❌ |
| Finanzas | ⚠️ pagos | ❌ | ❌ | ❌ | ❌ | ✅ |
| Superadmin | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |

> "Control total" no debería significar una sola cuenta con todos los poderes. La separación reduce errores y abuso interno.

## 6. Huecos detectados en la especificación

1. **No se define qué pasa si el capitán desaparece.** Se propone sucesión automática.
2. **No se define si el subcapitán puede agregar invitados a un partido.** Se propone que sí, solo para ese partido.
3. **No se define si el staff puede jugar.** Se propone separar cuentas y evitar conflictos de interés.
4. **No se define el alcance de "control total".** Se propone separar soporte, moderación, administración y finanzas.
5. **No se define qué pasa con el equipo si el capitán es baneado.** Se propone transferir la capitanía o archivar el equipo.
6. **No se define si un jugador suspendido puede seguir en el plantel.** Se propone que sí, pero no puede jugar ni ser transferido.
