# 05 — Flujos principales

Cada flujo describe el recorrido completo, los actores, las validaciones y los casos borde. Sirve para diseñar pantallas, escribir tests y detectar huecos antes de construir.

## Flujo 1 — Un capitán registra su equipo

**Actor:** usuario registrado que quiere ser capitán.

**Precondiciones:** cuenta activa y verificada.

**Pasos:**

1. El usuario elige "Crear equipo".
2. Completa nombre, logo, formato principal y zona.
3. Define la cantidad de integrantes objetivo.
4. El sistema valida que el nombre no exista y que el logo cumpla las reglas.
5. El equipo se crea en estado `borrador` y el usuario queda como capitán.
6. El capitán invita jugadores o comparte un link de registro.
7. Cuando alcanza el plantel mínimo, el equipo pasa a `activo`.
8. El equipo aparece en la liga y puede crear partidos.

**Validaciones:**

- Nombre único.
- Logo con formato y tamaño permitidos.
- Formato compatible con la cantidad de integrantes.
- Una membresía activa por usuario.

**Casos borde:**

- El nombre ya existe: se sugiere una variante.
- El capitán ya pertenece a otro equipo: no puede crear uno nuevo sin salir del anterior.
- El equipo se queda sin plantel mínimo: pasa a `incompleto` y no puede jugar partidos oficiales.
- El capitán abandona: se activa la sucesión.

**Resultado:** equipo activo, con capitán, plantel inicial y visibilidad pública.

---

## Flujo 2 — Invitación a un jugador existente

**Actor:** capitán.

**Precondiciones:** equipo activo o en borrador con cupo disponible.

**Pasos:**

1. El capitán busca por `usuario#hashtag`.
2. Selecciona al usuario y envía la invitación.
3. El sistema valida que el usuario no tenga equipo y que haya cupo.
4. El jugador recibe una notificación in-app y por email.
5. El jugador acepta o rechaza.
6. Si acepta, se crea la membresía y se suma al plantel.
7. Si rechaza, la invitación se cierra y se notifica al capitán.

**Validaciones:**

- El jugador no puede tener otro equipo activo.
- El equipo no puede superar el máximo de plantel.
- La invitación no puede estar vencida.
- El jugador no puede estar suspendido.

**Casos borde:**

- El jugador ya tiene una invitación pendiente del mismo equipo: no se duplica.
- El equipo se llena antes de que acepte: la invitación queda pendiente y se avisa.
- El jugador se registra con otro equipo mientras la invitación está abierta: la invitación se invalida.
- El capitán revoca la invitación: se notifica.

**Resultado:** nuevo miembro del plantel o invitación cerrada.

---

## Flujo 3 — Invitación de registro para un usuario nuevo

**Actor:** capitán.

**Precondiciones:** equipo con cupo.

**Pasos:**

1. El capitán genera un link o código de invitación.
2. Comparte el link por fuera de la plataforma.
3. La persona abre el link y completa el registro.
4. El sistema valida el código, el cupo y el estado del equipo.
5. Al completar el registro, la persona queda ligada al equipo que la invitó.
6. El capitán recibe una notificación.

**Validaciones:**

- Código de un solo uso.
- Vigencia de 14 días.
- Equipo activo y con cupo.
- Email verificado.

**Casos borde:**

- El link expiró: se muestra un mensaje y se ofrece pedir uno nuevo.
- El equipo se disolvió: el link se invalida.
- La persona ya tiene cuenta: se le ofrece iniciar sesión y aceptar la invitación.
- El equipo se llenó: queda en lista de espera.

**Resultado:** nuevo usuario registrado y vinculado al equipo.

---

## Flujo 4 — Un jugador libre consigue partido

**Actor:** jugador libre.

**Precondiciones:** cuenta activa, perfil completo y disponibilidad cargada.

**Pasos:**

1. El jugador se registra sin invitación y completa su perfil.
2. Indica posiciones, pie hábil, zona y disponibilidad.
3. Un capitán lo encuentra por búsqueda o por recomendación.
4. El capitán lo invita a un partido hasta 3 horas antes.
5. El jugador acepta o rechaza.
6. Si acepta, se agrega a la lista del partido como invitado.
7. Se juega el partido.
8. El resultado se carga y se valida.
9. El jugador vuelve automáticamente a la condición de libre.
10. El partido queda en su historial.

**Validaciones:**

- El jugador no puede estar suspendido.
- No puede aceptar dos partidos superpuestos.
- No puede jugar para dos equipos el mismo día.
- La invitación debe estar dentro del plazo.

**Casos borde:**

- El jugador no se presenta: se reporta y puede recibir sanción.
- El partido se cancela: se notifica y el jugador vuelve a estar libre.
- El jugador decide fichar por el equipo después del partido: se activa el flujo de fichaje.
- El jugador ya jugó para otro equipo ese día: el sistema bloquea la invitación.

**Resultado:** partido jugado, historial actualizado y jugador nuevamente libre.

---

## Flujo 5 — Partido con invitación abierta

**Actor:** capitán o subcapitán que necesita rival.

**Precondiciones:** equipo activo, plantel mínimo, cancha elegida y turno reservado por el equipo.

**Pasos:**

1. El capitán elige "Crear partido".
2. Selecciona formato, fecha, hora y una cancha del directorio. Si la cancha no está, la sugiere.
3. Define precio por equipo, nivel y condiciones.
4. Declara que reservó el turno con el complejo.
5. Publica la invitación abierta.
6. Otros equipos ven la invitación y se postulan.
7. El capitán revisa el perfil del equipo postulado: plantel, historial, sanciones y fair play.
8. Acepta una postulación.
9. El sistema confirma el partido, avisa si detecta otro partido en la misma cancha y horario, y rechaza las demás postulaciones.
10. Ambos equipos reciben la confirmación.

**Validaciones:**

- La cancha debe existir en el directorio o estar sugerida para revisión.
- La fecha y la hora deben ser futuras.
- El capitán debe declarar que reservó el turno.
- El equipo postulado debe estar activo y con plantel mínimo.
- No puede tener otro partido superpuesto.
- El equipo no puede estar suspendido.
- El precio debe estar definido.

**Casos borde:**

- Nadie se postula: la invitación se cierra. El equipo decide si mantiene la reserva, la reprograma o la usa para otro rival.
- Se postulan dos equipos y el capitán acepta uno: el otro recibe un rechazo automático con aviso.
- El equipo aceptado se arrepiente: se aplica la política de cancelación.
- Ya hay otro partido en la misma cancha y horario: el sistema advierte, pero no bloquea porque el complejo puede tener más de una cancha.
- El complejo cancela: se reprograma o se cancela sin sanción para los equipos.
- El capitán declaró una reserva que no existe: se puede reportar y sancionar.

**Resultado:** partido confirmado con rival, cancha, fecha, hora y precio. La reserva del turno es externa a la plataforma.

---

## Flujo 6 — Invitación directa a un equipo

**Actor:** capitán o subcapitán.

**Precondiciones:** equipo activo, cancha elegida y turno reservado por el equipo.

**Pasos:**

1. El capitán busca un equipo.
2. Revisa su perfil y estadísticas.
3. Envía una invitación con cancha, fecha, hora, precio y condiciones.
4. El equipo rival recibe la invitación.
5. Acepta o rechaza.
6. Si acepta, el partido se confirma y se avisa si hay otro partido en la misma cancha y horario.
7. Si rechaza, la invitación se cierra. El equipo mantiene su reserva y puede invitar a otro.

**Validaciones:**

- El equipo invitado debe estar activo.
- No puede tener otro partido superpuesto.
- La invitación debe tener vigencia.
- La cancha y el horario deben ser futuros.

**Casos borde:**

- El equipo no responde: la invitación expira y el equipo mantiene su reserva.
- El equipo acepta pero el complejo ya no tiene la cancha: se reprograma o se busca otra.
- El equipo está suspendido: no puede aceptar.
- Ya hay otro partido en la misma cancha y horario: se advierte, pero no se bloquea.

**Resultado:** partido confirmado o invitación cerrada. La reserva del turno es externa a la plataforma.

---

## Flujo 7 — Carga y validación del resultado

**Actor:** capitán o subcapitán de cualquiera de los dos equipos.

**Precondiciones:** partido jugado.

**Pasos:**

1. El sistema habilita la carga al terminar el horario del partido.
2. Un capitán carga el marcador y los goleadores.
3. El sistema registra quién cargó, cuándo y desde dónde.
4. El rival recibe una notificación para confirmar o disputar.
5. Si confirma, el resultado se valida y la tabla se actualiza.
6. Si disputa, se abre un caso de soporte con evidencia.
7. Si no responde en 48 horas, el resultado se confirma automáticamente.
8. Soporte revisa la disputa y resuelve.
9. Si hay corrección, un administrador la aplica y queda auditada.

**Validaciones:**

- El partido debe estar confirmado y en estado `jugado`.
- Solo un capitán o subcapitán de los equipos puede cargar.
- El marcador no puede ser negativo.
- Los goleadores deben pertenecer a uno de los dos equipos.
- La suma de goles debe coincidir con el marcador, salvo autogoles.
- No se puede cargar dos veces el mismo resultado.

**Casos borde:**

- Ambos capitanes intentan cargar al mismo tiempo: gana el primero y el segundo pasa a confirmación.
- El resultado cargado es erróneo: el rival disputa con evidencia.
- Nadie carga el resultado: se envía recordatorio y, a las 24 horas, interviene soporte.
- El partido se suspende: se anula o se reprograma.
- Hay un jugador inelegible: soporte decide si invalida el partido.

**Resultado:** resultado validado, tabla actualizada y estadísticas recalculadas.

---

## Flujo 8 — Reporte, sanción y apelación

**Actor:** capitán reportante, soporte, reportado.

**Precondiciones:** partido o hecho identificable.

**Pasos:**

1. El capitán crea un reporte con tipo, descripción y evidencia.
2. El sistema notifica al equipo o jugador reportado.
3. El reporte entra en la cola de soporte.
4. Soporte revisa el historial y pide información si falta.
5. El reportado tiene 72 horas para responder.
6. Soporte decide: sanción o absolución.
7. Se notifica la decisión con motivo y plazo.
8. El reportado puede apelar dentro de 7 días.
9. Otro administrador revisa la apelación.
10. Se cierra el caso y queda auditado.

**Validaciones:**

- El reportante debe ser capitán del equipo afectado.
- El reporte debe tener un tipo y una descripción.
- No se puede reportar dos veces el mismo hecho por la misma persona.
- El reporte debe estar dentro del plazo de 30 días.
- Nadie puede resolver un caso de su propio equipo.

**Casos borde:**

- El reporte es falso: se sanciona al reportante.
- El reportado no responde: se resuelve con la evidencia disponible.
- Hay conflicto de interés: se deriva a otro administrador.
- La sanción afecta un partido ya jugado: se evalúa pérdida de puntos.
- El reporte involucra a un menor: se escala según el protocolo legal.

**Resultado:** caso cerrado, sanción aplicada o absolución, y registro histórico.

---

## Flujo 9 — Traspaso durante la ventana

**Actor:** capitán de origen, capitán de destino, jugador.

**Precondiciones:** ventana abierta, jugador con equipo, clubes activos.

**Pasos:**

1. El equipo de destino hace una oferta o el de origen marca al jugador como transferible.
2. El jugador recibe la propuesta y acepta o rechaza.
3. El equipo de origen acepta o rechaza.
4. El equipo de destino confirma que tiene cupo.
5. El sistema valida límites de plantel y sanciones.
6. Se completa el traspaso.
7. El jugador pasa al nuevo equipo y se actualiza el historial.
8. Ambos equipos y el jugador reciben la notificación.

**Validaciones:**

- Ventana abierta.
- Tres consentimientos.
- Plantel mínimo y máximo.
- Límite de altas y bajas.
- Jugador no suspendido.
- Equipos activos.
- El jugador no puede tener otro traspaso aceptado.

**Casos borde:**

- La ventana cierra antes de completar: el traspaso expira.
- El equipo de origen queda bajo el mínimo: no se permite.
- El jugador se arrepiente: se cancela.
- El equipo de destino se llena: no se completa.
- El jugador tiene un reporte grave abierto: se bloquea hasta resolver.

**Resultado:** jugador en nuevo equipo, historial actualizado y cupos ajustados.

---

## Flujo 10 — Cierre de temporada

**Actor:** administrador.

**Precondiciones:** fecha de fin de temporada.

**Pasos:**

1. El sistema congela la carga de resultados de la temporada.
2. Revisa partidos pendientes y disputas abiertas.
3. Calcula la tabla final y aplica desempates.
4. Si persiste un empate en el 1.º puesto, administración puede organizar una final de desempate. Si no se organiza, se comparte el título.
5. Verifica el mínimo de partidos para podio.
6. Genera premios: campeón, subcampeón, tercero, goleador y fair play.
7. Publica el palmarés en los perfiles.
8. Convierte los iconos de líderes en insignias permanentes.
9. Archiva la temporada.
10. Crea la nueva temporada y abre la pretemporada.
11. Notifica a todos los equipos.

**Validaciones:**

- No debe haber partidos oficiales sin resolver.
- Las disputas deben estar cerradas o marcadas como pendientes.
- Los equipos deben cumplir el mínimo de partidos.
- Los premios no se duplican.

**Casos borde:**

- Un partido se resuelve después del cierre: se evalúa si se reabre la temporada o se registra como exhibición.
- Hay empate en el primer puesto: se aplican desempates y, si persiste, se ofrece una final organizada por administración. Si la final termina empatada, se define por penales. Si no se organiza, se comparte el título.
- Un equipo sancionado queda en podio: se aplica la sanción antes de publicar.
- La temporada se cancela: no hay premios y se informa.

**Resultado:** temporada cerrada, palmarés publicado y nueva temporada lista.

---

## Flujo 11 — Torneo especial (V1/V2)

**Actor:** administrador, capitanes.

**Pasos:**

1. El administrador crea el torneo con formato, fechas, cupo, fee y premio.
2. Publica las bases.
3. Los equipos se inscriben y pagan.
4. Se confirma el cupo.
5. Se congela el plantel.
6. Se genera el fixture.
7. Se juegan los partidos y se cargan los resultados.
8. Se definen los ganadores.
9. Se entregan premios e insignias.
10. Se liquida el dinero según el reglamento.

**Casos borde:**

- No se llega al cupo mínimo: se cancela y se reembolsa.
- Un equipo se baja: se reemplaza o se ajusta el fixture.
- Un equipo usa un jugador no elegible: se sanciona.
- El torneo se suspende: se define reembolso.

**Resultado:** torneo cerrado, premios entregados y finanzas liquidadas.

---

## Flujo 12 — Sucesión de capitán

**Actor:** sistema, subcapitán, miembros.

**Pasos:**

1. El sistema detecta 30 días de inactividad del capitán o su salida del equipo.
2. Notifica al subcapitán.
3. El subcapitán tiene 7 días para aceptar.
4. Si no acepta, se notifica a los miembros activos.
5. El primero que acepta queda como capitán.
6. Si nadie acepta, el equipo pasa a pausa.
7. Un administrador puede intervenir si hay conflicto.

**Resultado:** equipo con capitán activo o en pausa con aviso.

---

## Flujo 13 — Perfil de jugador y presentación

**Actor:** jugador, capitán del equipo y moderación.

**Precondiciones:** cuenta activa y verificada.

**Pasos:**

1. En el onboarding, el jugador elige su **nombre de jugador**. El sistema genera su `usuario#hashtag` de búsqueda.
2. El jugador sube hasta 3 fotos a su perfil, define el orden y elige la portada.
3. El sistema envía las fotos y el nombre a moderación.
4. Si el jugador pertenece a un equipo, el capitán define hasta 3 **puntos fuertes** de un catálogo cerrado.
5. El jugador juega partidos oficiales; los resultados validados actualizan sus estadísticas.
6. El perfil público muestra, en este orden:
   - nombre de jugador;
   - `@usuario#hashtag` como dato secundario;
   - equipo, posición y puntos fuertes;
   - carrusel de 3 fotos;
   - estadísticas e historial.
7. El jugador puede cambiar su nombre una vez por temporada y reemplazar sus fotos cuando quiera, siempre con moderación.
8. Si cambia de equipo, el historial y las etiquetas anteriores se conservan; el nuevo capitán define los puntos fuertes de la nueva temporada.
9. Si queda libre, mantiene el perfil, las fotos y el historial, pero no tiene puntos fuertes permanentes.

**Validaciones:**

- El nombre de jugador no puede suplantar a otra persona ni contener contenido ofensivo.
- `usuario#hashtag` es único; el nombre de jugador puede repetirse.
- Máximo 3 fotos activas; la primera es la portada.
- Las fotos requieren derecho de imagen y pasan por moderación.
- Solo el capitán del equipo define los puntos fuertes.
- Los puntos fuertes salen de un catálogo y no superan 3 por jugador y temporada.
- Las estadísticas se derivan de partidos oficiales validados y no se editan a mano.
- La privacidad del perfil aplica a fotos, estadísticas e historial.

**Casos borde:**

- Dos jugadores eligen el mismo nombre de jugador: se diferencian por `usuario#hashtag`.
- Una foto se rechaza: no se publica, se muestra el motivo y se usa la portada anterior o el avatar predeterminado.
- El jugador no sube fotos: el perfil se publica con avatar de iniciales y queda marcado como incompleto.
- El capitán cambia de equipo o se va: los puntos fuertes anteriores quedan en el historial y no se pueden editar desde el equipo anterior.
- Un resultado se corrige o se anula: las estadísticas del jugador se recalculan.
- El jugador se da de baja: se anonimizan sus datos y se eliminan sus fotos, pero se conserva el historial deportivo.

**Resultado:** perfil publicado con nombre de jugador, carrusel de 3 fotos, puntos fuertes y estadísticas confiables.
