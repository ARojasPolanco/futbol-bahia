# 03 — Reglas de negocio

Este documento ordena las reglas de la especificación original y agrega las que faltan para que el producto sea operable. No es el reglamento legal definitivo: es la base funcional para diseñar, construir y testear.

## Cómo leerlo

- **[DEFINIDO]**: surge de la especificación original.
- **[PROPUESTO]**: lo agregamos para cerrar un hueco. Requiere validación.
- **[CERRADO]**: decisión tomada para el MVP.
- **[DECISIÓN]**: hay que elegir. La opción recomendada está en `09-decisiones-abiertas.md`.

> **Actualización (6-7 dic 2026):** las decisiones D01-D06 y D21-D23 están cerradas y las reglas de puntos P01-P13 quedaron definidas. Las reglas propuestas que dependen de ellas se consideran aprobadas para el MVP.
>
> El perfil de jugador —nombre visible, búsqueda por `usuario#hashtag`, estadísticas, puntos fuertes y carrusel de 3 fotos— se detalla en `13-perfil-de-jugador.md`.

---

## A. Identidad, registro y perfil

| ID | Estado | Regla |
|---|---|---|
| RN-A01 | DEFINIDO | Un visitante puede registrarse sin invitación y queda como jugador libre. |
| RN-A02 | DEFINIDO | Un visitante puede registrarse con una invitación de equipo y queda ligado a ese equipo. |
| RN-A03 | PROPUESTO | El identificador de búsqueda es `nombre de usuario#hashtag`. El conjunto es único y se usa para buscar y mencionar personas. No es el nombre visible del perfil. |
| RN-A04 | PROPUESTO | El hashtag se genera automáticamente y se puede cambiar una vez cada 30 días. |
| RN-A05 | PROPUESTO | Datos obligatorios: nombre de jugador, fecha de nacimiento, pie hábil, posiciones preferidas, disponibilidad y zona. Las fotos son opcionales para registrarse; la portada es necesaria para completar el perfil público. |
| RN-A06 | DECISIÓN | Edad mínima: 18 años en el MVP. Incluir menores exige consentimiento, tutores y un tratamiento legal específico. |
| RN-A07 | PROPUESTO | Verificación de email en el MVP; verificación de teléfono en V1. |
| RN-A08 | PROPUESTO | Una cuenta por persona. Las cuentas duplicadas pueden suspenderse. |
| RN-A09 | PROPUESTO | La baja de cuenta anonimiza los datos personales y conserva el historial deportivo. |
| RN-A10 | PROPUESTO | Una cuenta suspendida puede iniciar sesión y ver, pero no jugar, postularse, cargar resultados ni recibir invitaciones. |
| RN-A11 | PROPUESTO | Una cuenta baneada no puede iniciar sesión. Su historial deportivo se conserva. |
| RN-A12 | PROPUESTO | El perfil muestra equipo actual, posición, partidos jugados, goles, temporadas y sanciones vigentes. |
| RN-A13 | PROPUESTO | El **nombre de jugador** es el nombre visible en el perfil, las tarjetas, los goleadores y las estadísticas. No es único. |
| RN-A14 | PROPUESTO | El nombre de jugador se puede cambiar una vez por temporada. Antes, solo por corrección administrativa auditada. |
| RN-A15 | PROPUESTO | Las estadísticas del perfil se calculan desde partidos oficiales validados y goles registrados. No se editan a mano. |
| RN-A16 | PROPUESTO | El capitán del equipo define hasta 3 **puntos fuertes** por jugador y temporada, de un catálogo cerrado. No son estadísticas, no son calificación y no suman puntos. |
| RN-A17 | PROPUESTO | El perfil admite un carrusel de hasta 3 fotos. La primera es la portada y es obligatoria para completar el perfil. Todas pasan por moderación. |
| RN-A18 | PROPUESTO | El jugador libre conserva su perfil, fotos e historial; no tiene puntos fuertes permanentes hasta integrarse a un plantel. |

**Nota:** la edad se guarda como fecha de nacimiento, no como número, para que no quede desactualizada.

**Nota sobre las dos identidades:** `usuario#hashtag` es para buscar y mencionar; el nombre de jugador es para mostrar. Si un jugador se llama igual que otro, el identificador de búsqueda es el que desambigua. El detalle está en `13-perfil-de-jugador.md`.

---

## B. Equipos y plantel

| ID | Estado | Regla |
|---|---|---|
| RN-B01 | DEFINIDO | Solo un usuario registrado puede crear un equipo y queda como capitán. |
| RN-B02 | DEFINIDO | Al crear el equipo se define nombre, logo y cantidad de integrantes. |
| RN-B03 | PROPUESTO | El nombre del equipo es único (sin distinguir mayúsculas) y el logo pasa por moderación. |
| RN-B04 | PROPUESTO | Formatos admitidos: F5, F7 y F11. Plantel mínimo/máximo: F5 5-10, F7 7-12, F11 11-18. |
| RN-B05 | PROPUESTO | El equipo declara un formato principal. Puede jugar otro formato si cumple el mínimo de jugadores. |
| RN-B06 | DEFINIDO | El capitán designa un subcapitán. |
| RN-B07 | PROPUESTO | Solo hay un subcapitán activo por equipo. El capitán puede reemplazarlo. |
| RN-B08 | PROPUESTO | El capitán puede transferir la capitanía a otro miembro. La acción queda auditada. |
| RN-B09 | PROPUESTO | Si el capitán queda inactivo 30 días, se ofrece la capitanía al subcapitán y luego a los miembros activos. |
| RN-B10 | DECISIÓN | ¿El capitán puede quitar jugadores fuera de la ventana de traspasos? Recomendado: solo por baja voluntaria, inactividad o sanción. |
| RN-B11 | PROPUESTO | Un equipo suspendido no puede crear partidos, postularse ni fichar. Sus jugadores pueden solicitar la salida. |
| RN-B12 | PROPUESTO | Un equipo por debajo del plantel mínimo queda `incompleto` y no puede jugar partidos oficiales hasta regularizar. |
| RN-B13 | PROPUESTO | Un jugador solo puede tener una membresía activa. Puede jugar como invitado en partidos puntuales, pero no pertenecer a dos planteles. |
| RN-B14 | PROPUESTO | El nombre y el logo se pueden cambiar una vez por temporada, salvo error manifiesto o sanción. |
| RN-B15 | PROPUESTO | El equipo conserva su identidad y palmarés aunque cambie de plantel. |
| RN-B16 | PROPUESTO | Un equipo no puede participar en dos torneos oficiales simultáneos con planteles distintos. |

---

## C. Invitaciones

| ID | Estado | Regla |
|---|---|---|
| RN-C01 | DEFINIDO | El capitán puede invitar a un usuario existente buscando por `usuario#hashtag`. |
| RN-C02 | DEFINIDO | El capitán puede generar una invitación de registro para un nuevo usuario. |
| RN-C03 | PROPUESTO | La invitación de equipo expira a los 7 días. La de registro, a los 14 días. |
| RN-C04 | PROPUESTO | Cada invitación es de un solo uso y puede revocarse. |
| RN-C05 | PROPUESTO | Aceptar una invitación crea la membresía solo si hay cupo y el equipo está activo. |
| RN-C06 | PROPUESTO | Si el equipo se llena, la invitación queda pendiente y se notifica al invitado. |
| RN-C07 | PROPUESTO | La invitación de partido expira a las 24 horas o 12 horas antes del partido, lo que ocurra primero. |
| RN-C08 | PROPUESTO | Toda invitación genera notificación y registro de auditoría. |
| RN-C09 | PROPUESTO | Un usuario puede tener como máximo 3 invitaciones de equipo pendientes al mismo tiempo. |

**Nota:** la invitación de registro debe estar vinculada al equipo y al capitán que la generó. Si el equipo se disuelve antes del registro, la invitación se invalida.

---

## D. Partidos

| ID | Estado | Regla |
|---|---|---|
| RN-D01 | DEFINIDO | El capitán y el subcapitán pueden crear partidos. |
| RN-D02 | DEFINIDO | Un partido con invitación abierta incluye cancha, fecha, hora, precio por equipo y condiciones. |
| RN-D03 | DEFINIDO | El equipo que recibe postulaciones puede ver la información del equipo postulado y aceptar o rechazar. |
| RN-D04 | DEFINIDO | El capitán puede invitar directamente a un equipo concreto. |
| RN-D05 | PROPUESTO | El capitán elige una cancha del directorio, indica fecha y hora, y declara que reservó el turno. La plataforma no bloquea ni garantiza la disponibilidad. |
| RN-D06 | PROPUESTO | Al aceptar una postulación, el partido queda confirmado y las demás postulaciones se rechazan automáticamente. |
| RN-D07 | PROPUESTO | Cancelar con menos de 48 horas de anticipación genera una penalización: primero aviso, luego restricción para crear partidos. |
| RN-D08 | PROPUESTO | El plantel y los invitados se pueden modificar hasta 3 horas antes del partido. |
| RN-D09 | PROPUESTO | Mínimo para jugar: F5 5, F7 7, F11 11. Si un equipo se presenta con menos, el rival decide si juega o reclama walkover. |
| RN-D10 | PROPUESTO | No-show: 3-0 a favor del rival, 3 puntos y sanción al equipo ausente. |
| RN-D11 | DECISIÓN | ¿Todos los partidos cuentan para la tabla o solo los "oficiales"? Recomendado: solo los oficiales. |
| RN-D12 | PROPUESTO | Un equipo no puede tener dos partidos oficiales superpuestos. |
| RN-D13 | PROPUESTO | La reprogramación requiere acuerdo de ambos equipos y una nueva cancha, fecha y hora. Si no hay acuerdo, decide soporte. |
| RN-D14 | PROPUESTO | Si el complejo cancela por clima o fuerza mayor, el partido se reprograma sin sanción. |
| RN-D15 | PROPUESTO | Un partido confirmado requiere dos equipos, cancha, fecha, hora, declaración de reserva y precio definido. |
| RN-D16 | PROPUESTO | El partido declara formato, nivel, género y edad permitida. Aceptar la invitación implica aceptar esas condiciones. |
| RN-D17 | PROPUESTO | Un equipo no puede jugar dos partidos el mismo día con menos de 3 horas de diferencia. |
| RN-D18 | DECISIÓN | ¿Se permiten partidos amistosos que no suman a la tabla? Recomendado: sí, marcados como amistosos. |

**Nota sobre "oficial":** para que un partido sume a la tabla debe ser creado dentro de la temporada, tener dos equipos activos, cumplir el mínimo de jugadores, tener cancha, fecha y hora declaradas, y un resultado confirmado. Sin esta regla, un equipo podría inflar la tabla jugando partidos informales.

---

## E. Resultados y validación

| ID | Estado | Regla |
|---|---|---|
| RN-E01 | DEFINIDO | El capitán carga el resultado al finalizar el partido. |
| RN-E02 | DEFINIDO | Si el otro equipo ya cargó el resultado, el segundo no puede cargar otro. |
| RN-E03 | PROPUESTO | El rival debe confirmar o disputar dentro de las 48 horas. Si no responde, el resultado se confirma automáticamente. |
| RN-E04 | PROPUESTO | Una disputa abre un caso de soporte. Ambos equipos pueden adjuntar evidencia. Soporte resuelve en hasta 7 días. |
| RN-E05 | PROPUESTO | Solo un administrador puede corregir un resultado validado. La corrección queda auditada y notifica a ambos equipos. |
| RN-E06 | DEFINIDO | Puntos: victoria 3, empate 1, derrota 0. |
| RN-E07 | PROPUESTO | Walkover: 3-0, 3 puntos al rival y sanción al ausente. El equipo ausente no recibe punto. |
| RN-E08 | PROPUESTO | Solo cuentan los partidos oficiales con ambos equipos activos, plantel mínimo, resultado validado y dentro de la temporada. |
| RN-E09 | PROPUESTO | La carga del resultado tiene una ventana de 24 horas después del partido. Pasada la ventana, se recuerda y, si no hay acuerdo, interviene soporte. |
| RN-E10 | PROPUESTO | Un partido con jugador inelegible puede ser invalidado o dado por perdido. Lo decide soporte. |
| RN-E11 | PROPUESTO | Los goles se cargan junto con el resultado y quedan sujetos a la misma confirmación. |
| RN-E12 | PROPUESTO | Un resultado auto-confirmado no impide una apelación por error manifiesto dentro de los 7 días. |
| RN-E13 | PROPUESTO | Un resultado validado no se edita directamente: se corrige con un caso y queda registro de quién, cuándo y por qué. |
| RN-E14 | PROPUESTO | Si un equipo no se presenta y el otro tampoco, el partido se anula sin puntos para ninguno, con revisión de soporte. |

**Flujo recomendado de resultado:**

```
Capitán A carga resultado
   → Capitán B confirma (tabla se actualiza)
   → Capitán B disputa (caso de soporte)
   → Capitán B no responde en 48 h (auto-confirmación)
   → Soporte revisa evidencia y resuelve
   → Administrador corrige si hay error validado
```

**Por qué no alcanza con "el segundo no puede cargar":** el primero podría cargar un resultado falso. La confirmación del rival y la evidencia son la barrera mínima.

---

## F. Temporada, tabla y premios

| ID | Estado | Regla |
|---|---|---|
| RN-F01 | DEFINIDO | La temporada dura 6 meses y luego se resetea la tabla. |
| RN-F02 | DEFINIDO | Los 3 primeros de la tabla tienen un icono especial mientras dure la temporada, a partir de 5 partidos oficiales validados. |
| RN-F03 | DEFINIDO | Al cerrar la temporada, el perfil del equipo conserva el puesto (1.º, 2.º o 3.º) y el nombre del torneo. |
| RN-F04 | PROPUESTO | Cada temporada tiene nombre, fechas y reglas congeladas al inicio. |
| RN-F05 | PROPUESTO | Desempate: puntos, diferencia de gol, goles a favor, resultado entre sí, fair play y, para el 1.º puesto, final de desempate organizada por administración. Si no se organiza, se comparte el título. Para el resto de las posiciones, sorteo. |
| RN-F06 | PROPUESTO | Para cobrar premio o insignia de podio al cierre se requieren al menos 5 partidos oficiales validados. |
| RN-F07 | PROPUESTO | Al cierre: se congelan resultados, se calculan premios, se publican y se crea la nueva temporada. |
| RN-F08 | PROPUESTO | La tabla es por temporada; no se acumula entre temporadas. |
| RN-F09 | PROPUESTO | Los iconos de líderes son dinámicos; el palmarés es permanente. |
| RN-F10 | PROPUESTO | Un equipo desafiliado conserva su historial, pero no aparece en la tabla activa. |
| RN-F11 | DECISIÓN | ¿El fair play suma puntos a la tabla? Recomendado: no. Es un indicador separado. |
| RN-F12 | PROPUESTO | Los partidos jugados antes del inicio o después del cierre no cuentan para esa temporada. |
| RN-F13 | PROPUESTO | Si la temporada se cancela antes de tiempo, no se otorgan podios y se informa el motivo. |
| RN-F14 | PROPUESTO | El palmarés guarda temporada, puesto, puntos, partidos jugados y nombre del torneo. |
| RN-F15 | PROPUESTO | Si un equipo se retira, se mantienen los partidos jugados y los pendientes se dan por perdidos 3-0. El equipo queda fuera de la temporada y no recibe premios. |

**Nota sobre los iconos:** el icono de líder es un estado vivo de la tabla y se muestra a partir de 5 partidos oficiales validados. Al cerrar la temporada se convierte en un logro permanente en el palmarés. No se deben mezclar ambos conceptos.

---

## G. Traspasos

| ID | Estado | Regla |
|---|---|---|
| RN-G01 | DEFINIDO | Cada 3 meses hay una ventana de traspasos de una semana. |
| RN-G02 | DEFINIDO | El capitán puede generar una orden de traspaso y recibir solicitudes de otros equipos. |
| RN-G03 | PROPUESTO | Ningún traspaso se completa sin el consentimiento del jugador. |
| RN-G04 | PROPUESTO | Se requiere la aceptación del equipo de destino y del equipo de origen. |
| RN-G05 | PROPUESTO | Límite por ventana: 3 altas y 3 bajas por equipo, configurable. |
| RN-G06 | PROPUESTO | El traspaso debe respetar el plantel mínimo y máximo. |
| RN-G07 | PROPUESTO | Jugadores suspendidos o con reportes abiertos graves no pueden transferirse hasta resolver. |
| RN-G08 | PROPUESTO | Las solicitudes pendientes expiran al cerrar la ventana. |
| RN-G09 | PROPUESTO | El historial de traspasos queda en el perfil del jugador y del equipo. |
| RN-G10 | DECISIÓN | ¿Un jugador libre puede fichar fuera de la ventana? Recomendado: sí, porque no tiene equipo; el límite aplica a cambios entre equipos. |
| RN-G11 | DECISIÓN | ¿Hay compensación económica? Recomendado: no en la liga amateur; solo en torneos especiales. |
| RN-G12 | PROPUESTO | Un jugador no puede jugar para dos equipos el mismo día. |
| RN-G13 | PROPUESTO | Un jugador que se va no puede volver al mismo equipo dentro de la misma ventana. |
| RN-G14 | PROPUESTO | Un jugador no puede tener dos traspasos aceptados al mismo tiempo. |
| RN-G15 | PROPUESTO | Un traspaso no se completa si deja al equipo de origen por debajo del plantel mínimo. |
| RN-G16 | PROPUESTO | El jugador puede rechazar una oferta sin consecuencias. |
| RN-G17 | PROPUESTO | Soporte puede ver y auditar los traspasos, y bloquear uno irregular con motivo. No aprueba los traspasos normales. |

**Ventanas por temporada:** con temporadas de 6 meses se proponen dos ventanas: una a mitad de temporada (mes 3) y otra en la pretemporada (cierre y nuevo inicio). La plataforma no genera ofertas automáticamente: habilita la ventana y muestra qué jugadores están transferibles.

**Flujo recomendado de traspaso:**

```
Ventana abierta
  → Equipo A marca a un jugador como transferible o Equipo B hace una oferta
  → El jugador recibe la propuesta y acepta o rechaza
  → El equipo de origen acepta o rechaza
  → El equipo de destino confirma cupo
  → Se completa el traspaso y se notifica
```

**Hueco detectado:** la especificación habla de "orden de traspaso" y de "solicitudes", pero no define quién inicia, quién acepta ni si el jugador opina. Se propone que el consentimiento del jugador sea obligatorio.

---

## H. Jugadores libres y participantes sin registro

| ID | Estado | Regla |
|---|---|---|
| RN-H01 | DEFINIDO | Un jugador libre puede ser invitado a un partido hasta 3 horas antes. |
| RN-H02 | DEFINIDO | Al terminar el partido, si no ficha, vuelve a quedar libre. |
| RN-H03 | DEFINIDO | Su perfil muestra los partidos jugados, con qué equipo y el resultado. |
| RN-H04 | DEFINIDO | Un capitán puede crear participantes sin registro con un icono predeterminado. |
| RN-H05 | PROPUESTO | Máximo 3 participantes sin registro por partido. |
| RN-H06 | PROPUESTO | Los goles de guests cuentan para el resultado y las estadísticas del equipo, pero no para la tabla individual de goleadores. |
| RN-H07 | PROPUESTO | Un guest puede reclamar su perfil después. Si se verifica, el historial se vincula. |
| RN-H08 | PROPUESTO | Un jugador libre puede jugar como máximo en 2 equipos por temporada. |
| RN-H09 | DECISIÓN | ¿Puede jugar playoffs o finales? Recomendado: no, salvo que el reglamento del torneo lo permita. |
| RN-H10 | PROPUESTO | La calificación del jugador libre se hace después del partido, en una ventana de 24 a 72 horas. |
| RN-H11 | PROPUESTO | Un jugador libre suspendido no puede ser invitado. |
| RN-H12 | PROPUESTO | El capitán es responsable de los guests que registra. |
| RN-H13 | PROPUESTO | Un guest no puede jugar si ya jugó para otro equipo ese mismo día. |
| RN-H14 | PROPUESTO | Un jugador libre puede rechazar invitaciones sin penalización. El no-show sí penaliza. |
| RN-H15 | PROPUESTO | El guest no tiene cuenta, no recibe notificaciones y no puede apelar por sí mismo; el capitán responde por él. |

**Contradicción detectada:** la especificación dice "puntarlos al finalizar el partido hasta tres horas antes del encuentro". Es imposible puntuar después del partido y antes del partido a la vez. Se interpreta como dos reglas distintas:

1. La invitación se puede enviar hasta 3 horas antes.
2. La calificación se hace después del partido, con una ventana de 24 a 72 horas.

---

## I. Goles y estadísticas

| ID | Estado | Regla |
|---|---|---|
| RN-I01 | DEFINIDO | El usuario puede anotar los goles que mete por partido. |
| RN-I02 | PROPUESTO | Los goles se cargan junto con el resultado y los confirma el rival. |
| RN-I03 | DEFINIDO | Existe una tabla de goleadores. |
| RN-I04 | PROPUESTO | La tabla de goleadores es por temporada. |
| RN-I05 | PROPUESTO | El autogol no suma al goleador; se registra como gol en contra. |
| RN-I06 | PROPUESTO | Desempate de goleadores: goles, menos partidos jugados, asistencias y, si persiste, compartido. |
| RN-I07 | PROPUESTO | Asistencias y MVP son V1. |
| RN-I08 | PROPUESTO | Estadísticas del equipo: PJ, PG, PE, PP, GF, GC, DG, puntos, racha y fair play. |
| RN-I09 | PROPUESTO | El jugador puede elegir si su perfil es público o solo visible para su equipo. |
| RN-I10 | PROPUESTO | La corrección de goles queda auditada. |
| RN-I11 | PROPUESTO | Los goles de un partido anulado no cuentan para ninguna estadística. |
| RN-I12 | PROPUESTO | El perfil del jugador muestra partidos jugados, goles, promedio, temporadas, historial y puntos fuertes. |
| RN-I13 | PROPUESTO | Las estadísticas se recalculan cuando un resultado se valida, se corrige o se anula. |
| RN-I14 | PROPUESTO | Los puntos fuertes son etiquetas declaradas por el capitán; no se calculan ni modifican las estadísticas. |
| RN-I15 | PROPUESTO | La tabla de goleadores y las tarjetas usan el nombre de jugador, no el `usuario#hashtag`. |

---

## J. Reportes, sanciones y apelaciones

| ID | Estado | Regla |
|---|---|---|
| RN-J01 | DEFINIDO | El capitán puede reportar a otro equipo. |
| RN-J02 | DEFINIDO | Tipos de reporte: comportamiento, problemas con el pago, fair play y resultado erróneo. |
| RN-J03 | DEFINIDO | El equipo reportado recibe una notificación. |
| RN-J04 | DEFINIDO | Los reportes no son visibles para otros usuarios, pero pueden derivar sanciones. |
| RN-J05 | DEFINIDO | Si un jugador libre es reportado, recibe notificación y una suspensión de días. |
| RN-J06 | PROPUESTO | Estados del reporte: nuevo, en revisión, esperando información, resuelto, apelado y cerrado. |
| RN-J07 | PROPUESTO | El reportado tiene 72 horas para responder y aportar evidencia. |
| RN-J08 | PROPUESTO | Soporte resuelve en hasta 7 días hábiles. El plazo se informa al reportante y al reportado. |
| RN-J09 | PROPUESTO | Catálogo de sanciones: advertencia, suspensión de 1 a 30 días, pérdida de puntos, walkover, restricción para crear partidos, suspensión de equipo y ban. |
| RN-J10 | PROPUESTO | Toda sanción indica motivo, duración, efectos y cómo apelar. |
| RN-J11 | PROPUESTO | La apelación se presenta dentro de 7 días y la resuelve un administrador distinto del que sancionó. |
| RN-J12 | PROPUESTO | Los reportes falsos o reiterados también se sancionan. |
| RN-J13 | PROPUESTO | Nadie puede resolver un caso de su propio equipo o de una persona con la que tenga relación. |
| RN-J14 | PROPUESTO | Todo el ciclo queda auditado. Las evidencias se conservan según la política de datos. |
| RN-J15 | DECISIÓN | ¿Se publica el nombre del equipo sancionado? Recomendado: informar la sanción, sin exponer los detalles del reporte. |
| RN-J16 | PROPUESTO | Las medidas cautelares solo se aplican en casos graves y deben revisarse en 48 horas. |
| RN-J17 | PROPUESTO | La reincidencia agrava la sanción. |
| RN-J18 | PROPUESTO | Un reporte prescribe a los 30 días desde el hecho, salvo casos graves. |
| RN-J19 | PROPUESTO | Si un reporte por comportamiento involucra a un participante libre o guest, el capitán puede pedir una resolución a soporte para que la sanción se dirija al jugador y no al equipo. |

**Nota sobre el reporte de resultado erróneo:** no debería convivir con el flujo normal de disputa. Si el resultado ya está validado, el reporte abre una corrección administrativa, no un nuevo resultado.

---

## K. Canchas y turnos

**Decisión del MVP (6 dic 2026):** cada equipo consigue su turno por su cuenta. La plataforma no gestiona disponibilidad ni reservas: muestra perfiles de canchas cargados a mano y deja registro de dónde se juega.

| ID | Estado | Regla |
|---|---|---|
| RN-K01 | DEFINIDO | El partido debe tener cancha, fecha y hora. |
| RN-K02 | CERRADO | En el MVP, el administrador carga los perfiles de canchas a mano. |
| RN-K03 | PROPUESTO | El perfil incluye nombre, dirección, zona, mapa, contacto, formatos, fotos, precio de referencia y cómo reservar. |
| RN-K04 | PROPUESTO | El capitán selecciona una cancha del directorio y declara que reservó el turno. La plataforma no verifica la reserva. |
| RN-K05 | PROPUESTO | Si la cancha no está en el directorio, el capitán puede sugerirla. El administrador la revisa y la agrega. |
| RN-K06 | PROPUESTO | El sistema advierte si ya hay un partido en la misma cancha y horario, pero no bloquea automáticamente: puede haber más de una cancha en el mismo complejo. |
| RN-K07 | PROPUESTO | El precio del partido lo define el capitán según lo que le cobra el complejo. El perfil muestra un precio de referencia. |
| RN-K08 | PROPUESTO | Si el complejo cancela, el partido se reprograma o se cancela sin sanción para los equipos. |
| RN-K09 | PROPUESTO | Un partido no se publica sin cancha, fecha, hora y declaración de reserva. |
| RN-K10 | PROPUESTO | El capitán puede reportar datos incorrectos o problemas con una cancha. |
| RN-K11 | PROPUESTO | En V1, el complejo puede gestionar disponibilidad y reservas desde su panel. |
| RN-K12 | PROPUESTO | En V2, se evalúa la integración con sistemas de reservas del complejo. |

---

## L. Pagos

| ID | Estado | Regla |
|---|---|---|
| RN-L01 | DEFINIDO | El partido muestra el precio por equipo. |
| RN-L02 | PROPUESTO | En el MVP no se cobra online: se registra el precio y el estado de pago. |
| RN-L03 | PROPUESTO | Estados de pago: pendiente, pagado, a cuenta, exento y en disputa. |
| RN-L04 | PROPUESTO | El reporte de pago se asocia al partido y al equipo. |
| RN-L05 | DECISIÓN | ¿Se cobra una seña al confirmar? Recomendado: V1. |
| RN-L06 | PROPUESTO | En V2 se integra una pasarela (Mercado Pago), split y reembolsos. |
| RN-L07 | PROPUESTO | La comisión de plataforma se aplica solo a torneos especiales. |
| RN-L08 | PROPUESTO | Facturación e impuestos se definen antes de cobrar. |
| RN-L09 | PROPUESTO | Los torneos especiales tienen fee, premio y política de cancelación. |
| RN-L10 | PROPUESTO | Si el complejo exige seña, el partido no se confirma hasta que esté paga. |

**Nota:** "problemas con el pago" como motivo de reporte implica que la plataforma necesita registrar quién pagó, cuánto y cuándo, aunque no procese el cobro. Sin ese registro, el reporte no se puede resolver.

---

## M. Torneos especiales

| ID | Estado | Regla |
|---|---|---|
| RN-M01 | DEFINIDO | Los administradores pueden crear torneos especiales con valor económico. |
| RN-M02 | PROPUESTO | Son independientes de la liga: tienen su propia tabla, fixture y premios. |
| RN-M03 | PROPUESTO | Configuración: nombre, formato, fechas, cupo, fee, premio, reglas y canchas. |
| RN-M04 | PROPUESTO | La inscripción es por equipo, con pago y confirmación. |
| RN-M05 | PROPUESTO | El plantel se congela al inicio. Solo se permiten reemplazos por lesión avalados por soporte. |
| RN-M06 | PROPUESTO | Fixture y resultados propios; no afectan la tabla de la liga. |
| RN-M07 | PROPUESTO | Premios: trofeo o insignia en el perfil y, si corresponde, dinero. |
| RN-M08 | DECISIÓN | ¿Quién custodia el dinero? Recomendado: no custodiar hasta tener estructura legal y financiera. |
| RN-M09 | PROPUESTO | Elegibilidad: equipos activos, plantel completo y sin sanciones graves. |
| RN-M10 | PROPUESTO | Cancelación: reembolso total o parcial según el reglamento del torneo. |
| RN-M11 | PROPUESTO | No otorgan puntos para la temporada regular, salvo una insignia especial. |
| RN-M12 | PROPUESTO | Cupo mínimo y máximo de equipos definido por torneo. |

**Nota:** "valor económico" puede significar tres cosas distintas: (a) inscripción paga, (b) premio en dinero, (c) ambos. Hay que definirlo antes de construir. También hay que definir quién cobra, quién guarda el dinero y qué pasa si el torneo se cancela.

---

## N. Notificaciones

| ID | Estado | Regla |
|---|---|---|
| RN-N01 | DEFINIDO | El equipo reportado recibe una notificación. |
| RN-N02 | PROPUESTO | Eventos notificables: invitación, postulación, confirmación, cancelación, resultado, disputa, traspaso, reporte, sanción, temporada y ventana. |
| RN-N03 | PROPUESTO | Canales: in-app y email en el MVP; push en V1; WhatsApp en V2. |
| RN-N04 | PROPUESTO | Las notificaciones críticas (sanción, cancelación, resultado) no se pueden desactivar. |
| RN-N05 | PROPUESTO | Reintentos y registro de entrega. |
| RN-N06 | PROPUESTO | Preferencias por tipo de notificación, sin spam. |
| RN-N07 | PROPUESTO | No se envían notificaciones no críticas entre las 23:00 y las 08:00. |

---

## O. Administración y auditoría

| ID | Estado | Regla |
|---|---|---|
| RN-O01 | DEFINIDO | Los administradores tienen control total sobre usuarios y equipos. |
| RN-O02 | PROPUESTO | Separar roles: soporte, moderación, administración, finanzas y superadmin. |
| RN-O03 | PROPUESTO | 2FA obligatorio para todo el staff. |
| RN-O04 | PROPUESTO | Auditoría inmutable de acciones sensibles. |
| RN-O05 | PROPUESTO | Suspensión y ban con motivo, duración y notificación. |
| RN-O06 | PROPUESTO | Corrección de resultados solo con auditoría. |
| RN-O07 | PROPUESTO | Moderación de nombres, logos y contenido. |
| RN-O08 | PROPUESTO | SLA de soporte y cola priorizada. |
| RN-O09 | DEFINIDO | Creación y gestión de torneos especiales. |
| RN-O10 | PROPUESTO | Exportación de datos y respuesta a pedidos de privacidad. |
| RN-O11 | PROPUESTO | No se borra el historial deportivo; se archiva. |
| RN-O12 | PROPUESTO | Revisión periódica de sanciones y cuentas inactivas. |

---

## P. Sistema de puntos

| ID | Estado | Regla |
|---|---|---|
| RN-P01 | PROPUESTO | Los puntos no se editan a mano: se derivan de partidos validados y ajustes auditados. |
| RN-P02 | PROPUESTO | La tabla oficial solo suma partidos validados. Los partidos pendientes o en disputa se muestran aparte. |
| RN-P03 | PROPUESTO | Fórmula: PTS = 3 × PG + 1 × PE + ajustes. PJ = PG + PE + PP. DG = GF - GC. |
| RN-P04 | PROPUESTO | Walkover: 3-0 y 3 puntos al rival. No suma goles individuales. |
| RN-P05 | PROPUESTO | Si ambos equipos no se presentan, el partido se anula sin puntos y con revisión de soporte. |
| RN-P06 | PROPUESTO | Una sanción con pérdida de puntos se registra como ajuste negativo; no modifica GF/GC. |
| RN-P07 | PROPUESTO | Una corrección de resultado anula las entradas anteriores, crea las nuevas y recalcula la tabla. |
| RN-P08 | PROPUESTO | Si un equipo se retira, se mantienen los partidos jugados y los pendientes se dan por perdidos 3-0. Queda fuera de premios. |
| RN-P09 | PROPUESTO | Si un equipo es expulsado por sanción grave, la resolución puede anular sus resultados con fundamento. |
| RN-P10 | PROPUESTO | Si persiste el empate en el 1.º puesto, administración puede organizar una final de desempate. No suma puntos de temporada. El ganador es campeón y el perdedor queda 2.º. Si termina empatada, se define por penales. Si no se organiza, se comparte el título. |
| RN-P11 | PROPUESTO | Insignia de top 3 en vivo y palmarés al cierre: mínimo 5 partidos oficiales validados. |
| RN-P12 | PROPUESTO | Los torneos especiales tienen tabla y puntos propios; no afectan la temporada regular. |
| RN-P13 | PROPUESTO | El fair play no suma puntos; se usa como criterio de desempate. |

**Nota sobre la final de desempate:** se registra como un partido especial. No modifica la tabla de la temporada ni la tabla de goleadores; solo define al campeón. Los goles quedan en el historial del partido.

---

## Resumen de huecos críticos

| Hueco | Regla propuesta | Impacto si no se resuelve |
|---|---|---|
| Resultado falso cargado por el primer equipo | Confirmación del rival + disputa + evidencia | La tabla pierde credibilidad. |
| Partidos que no deberían contar | Solo oficiales, con elegibilidad y resultado validado | Se puede inflar la tabla. |
| Traspaso sin consentimiento | Consentimiento obligatorio del jugador | Conflictos y jugadores atrapados. |
| Jugador libre que ficha fuera de ventana | Permitido, con límites | No se puede completar un equipo a mitad de temporada. |
| Guests sin control | Máximo 3, no cuentan para goleadores, capitán responsable | Equipos "contratando" jugadores encubiertos. |
| Reportes sin proceso | Estados, plazos, evidencia, apelación | Soporte improvisa y hay favoritismos. |
| Canchas sin perfiles confiables | Perfiles cargados a mano, declaración de reserva y advertencia de duplicados | Datos incompletos y partidos en la misma cancha y horario. |
| Dinero de torneos | Definir cobro, custodia y reembolso | Riesgo legal y financiero. |
| Staff jugando | Cuentas separadas y conflicto de interés | Casos resueltos con favoritismo. |
| Capitán desaparecido | Sucesión automática | Equipos huérfanos. |
| Perfil de jugador sin presentación | Nombre de jugador, carrusel de 3 fotos, puntos fuertes y estadísticas | El jugador no se puede mostrar y la búsqueda se vuelve un listado frío. |
| Fotos o nombres sin moderación | Revisión previa, derecho de imagen y catálogo cerrado de puntos fuertes | Riesgo de suplantación, abuso o contenido inapropiado. |
