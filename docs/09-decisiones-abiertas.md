# 09 — Decisiones abiertas

Estas son las decisiones que bloquean el diseño o cambian el alcance. Cada una tiene opciones, una recomendación y el impacto de elegir otra cosa. **Las decisiones D01-D06 y D21-D23 ya están cerradas; el resto sigue abierto.**

## Decisiones cerradas

| # | Decisión | Elección | Fecha |
|---|---|---|---|
| D01 | Plataforma inicial | PWA mobile-first | 6 dic 2026 |
| D02 | Alcance del MVP | Loop principal sin traspasos | 6 dic 2026 |
| D03 | Validación de resultados | Confirmación del rival + auto-confirmación 48 h | 6 dic 2026 |
| D04 | Traspasos | Consentimiento obligatorio del jugador | 6 dic 2026 |
| D05 | Canchas y turnos | Perfiles de canchas manuales; reserva externa | 6 dic 2026 |
| D06 | Pagos | Registrar precio y estado, sin cobro online | 6 dic 2026 |
| D21 | Identidad pública | `usuario#hashtag` para buscar; nombre de jugador para mostrar | 7 dic 2026 |
| D22 | Puntos fuertes | Catálogo cerrado, máximo 3, definidos por el capitán | 7 dic 2026 |
| D23 | Fotos de perfil | Carrusel de hasta 3, portada obligatoria y moderación | 7 dic 2026 |

### Reglas de puntos cerradas el 7 de diciembre de 2026

| # | Regla | Decisión |
|---|---|---|
| P01 | Retiro de un equipo | Se mantienen los partidos jugados; los pendientes se dan por perdidos 3-0. El equipo queda fuera de premios. |
| P02 | Empate en el 1.º puesto | Administración puede organizar una final de desempate. Si termina empatada, se define por penales. Si no se organiza, se comparte el título. |
| P03 | Insignia de líder en vivo | Se muestra a partir de 5 partidos oficiales validados. |

### Stack técnico cerrado el 7 de diciembre de 2026

| Tema | Decisión |
|---|---|
| Stack | Next.js + Postgres. Misma tecnología que REBIA, sin copiar código. |
| App en producción | Render free, con Docker. |
| Previews | Vercel. |
| Base de datos | Neon. |
| Imágenes | Cloudinary. |
| Tareas programadas | GitHub Actions o scheduler externo, a confirmar. |
| Dominio / DNS | Hostinger, solo dominio. |
| Docker | Desarrollo local y runtime de Render. |
| Etapas | Ver `11-etapas-implementacion.md`. |

## Resumen

| # | Decisión | Recomendación | Impacto |
|---|---|---|---|
| D01 | Plataforma inicial | PWA mobile-first | Define el equipo, el costo y la velocidad. |
| D02 | Alcance del MVP | Loop principal sin traspasos | Define el tiempo hasta la beta. |
| D03 | Validación de resultados | Confirmación del rival + auto-confirmación 48 h | Define la confianza en la tabla. |
| D04 | Traspasos | Consentimiento obligatorio del jugador | Define el conflicto central del producto. |
| D05 | Canchas y turnos | Perfiles de canchas manuales; reserva externa | Reduce el MVP, pero no garantiza disponibilidad. |
| D06 | Pagos | Registrar precio, no cobrar online | Define riesgo legal y operativo. |
| D07 | Guests | Máximo 3, no cuentan para goleadores | Define la integridad de la competencia. |
| D08 | Calificaciones | Después del partido, 24-72 h | Corrige una contradicción de la especificación. |
| D09 | Edad mínima | 18 años | Define el marco legal. |
| D10 | Formatos y plantel | Formato principal + mínimo/máximo | Define la elegibilidad de los partidos. |
| D11 | Desempates y premios | Puntos, DG, GF, H2H, fair play; final opcional para el 1.º; mínimo 5 partidos | Define el podio. |
| D12 | Walkover | 3-0, 3 puntos y sanción | Define qué pasa cuando no se presentan. |
| D13 | Torneos especiales | Piloto manual, sin custodia de dinero | Define el riesgo financiero. |
| D14 | Chat | No en MVP; notificaciones y link externo | Define el alcance social. |
| D15 | Geografía | Una ciudad; multi-ciudad en V2 | Define la arquitectura de expansión. |
| D16 | Staff | Cuentas separadas y sin conflicto de interés | Define la imparcialidad. |
| D17 | Canales de notificación | In-app + email; push en V1 | Define la infraestructura y el costo. |
| D18 | Publicidad de sanciones | Informar la sanción sin detalles del reporte | Define la privacidad y la confianza. |
| D19 | Género y categorías | Declarar por torneo; no hardcodear | Define la equidad y el matchmaking. |
| D20 | "Modo de juego" | Separar formato (F5/F7/F11) de nivel (competitivo/recreativo) | Define el perfil y la búsqueda de partidos. |
| D21 | Identidad pública | `usuario#hashtag` para buscar; nombre de jugador para mostrar | Define la búsqueda, las tarjetas y la desambiguación. |
| D22 | Puntos fuertes | Catálogo cerrado, máximo 3, definidos por el capitán | Define la presentación del jugador y evita autoevaluaciones libres. |
| D23 | Fotos de perfil | Carrusel de hasta 3, portada obligatoria y moderación | Define la presentación visual y el riesgo de contenido. |

---

## D01 — ¿Web mobile-first/PWA o app nativa?

**Estado:** Cerrada el 6 de diciembre de 2026. Se eligió PWA mobile-first.

**Opciones:**

1. PWA mobile-first, responsive, instalable.
2. App nativa iOS/Android desde el inicio.
3. Web de escritorio y app después.

**Recomendación:** PWA mobile-first.

**Por qué:** el capitán la usa en la cancha, con una mano y mala conexión. Una PWA permite iterar rápido, notificar y evitar las tiendas en la primera etapa. La app nativa se justifica cuando la retención y el uso diario lo pidan.

**Si se elige nativa:** sumar 2-3 meses, dos codebases o un framework híbrido, revisión de tiendas y un equipo con experiencia mobile.

**Impacto en el backlog:** cambia el diseño, las notificaciones y la estrategia de pruebas. No cambia el modelo de dominio.

---

## D02 — ¿Los traspasos entran en el MVP?

**Estado:** Cerrada el 6 de diciembre de 2026. El MVP no incluye traspasos.

**Opciones:**

1. MVP sin traspasos; V1 con ventanas y consentimiento.
2. MVP con traspasos básicos.
3. MVP con todo el alcance.

**Recomendación:** MVP sin traspasos.

**Por qué:** el loop que hay que validar primero es "equipo → partido → resultado → tabla". Los traspasos dependen de que existan equipos activos, historial y confianza. Meterlos antes agrega complejidad y retrasa la validación.

**Si se eligen en el MVP:** agregar 3-4 semanas y definir antes la ventana, el consentimiento, los límites y la sucesión de capitanes.

**Impacto:** cambia el tamaño de la beta y la fecha de la primera ventana real.

---

## D03 — ¿Cómo se valida un resultado?

**Estado:** Cerrada el 6 de diciembre de 2026. Se eligió confirmación del rival con auto-confirmación a las 48 h.

**Opciones:**

1. El primer capitán que carga el resultado lo deja firme.
2. El rival confirma o disputa; si no responde en 48 h, se auto-confirma.
3. Ambos capitanes deben cargar el mismo resultado.
4. Un árbitro o el complejo valida.

**Recomendación:** opción 2.

**Por qué:** la opción 1 permite cargar un resultado falso. La 3 es más lenta y genera bloqueos. La 4 es ideal a futuro, pero no existe en todos los partidos. La confirmación con auto-confirmación equilibra confianza y velocidad.

**Si se elige la 1:** la tabla es vulnerable y los reportes por resultado erróneo se multiplican.

**Si se elige la 3:** hay que definir qué pasa si nunca coinciden y cómo se desbloquea.

**Impacto:** define el flujo de resultado, las notificaciones y la carga de soporte.

---

## D04 — ¿El jugador debe aceptar su traspaso?

**Estado:** Cerrada el 6 de diciembre de 2026. El consentimiento del jugador es obligatorio.

**Opciones:**

1. Solo los capitanes deciden.
2. El jugador debe aceptar.
3. El jugador puede pedir su salida, pero el capitán decide.
4. Hay compensación económica y el jugador no opina.

**Recomendación:** opción 2, con consentimiento obligatorio. El jugador también puede pedir su traspaso.

**Por qué:** un jugador no es un objeto. Sin consentimiento, la plataforma genera conflictos y expulsiones. El consentimiento también protege al equipo de destino de fichar a alguien que no quiere ir.

**Si se elige la 1:** se necesita un proceso de rescisión y conflicto, y probablemente más soporte.

**Impacto:** define el estado del traspaso y las notificaciones.

---

## D05 — ¿Cómo se gestionan las canchas y los turnos?

**Estado:** Cerrada y revisada el 6 de diciembre de 2026. Se reemplazó el catálogo de turnos por perfiles de canchas cargados a mano y reserva externa.

**Opciones:**

1. El capitán escribe el lugar y la hora; la plataforma no valida.
2. El administrador carga perfiles de canchas a mano; cada equipo consigue su turno por su cuenta.
3. El administrador carga complejos, canchas y turnos; el capitán elige y la plataforma reserva.
4. Los complejos tienen su propio panel y gestionan disponibilidad y reservas.
5. Integración automática con los sistemas de reservas.

**Recomendación:** opción 2 en el MVP, opción 4 en V1, opción 5 en V2.

**Por qué:** reduce el alcance y no depende de acuerdos con complejos. Los equipos ya reservan por su cuenta; la plataforma aporta un directorio confiable y deja registro de dónde se juega. No promete disponibilidad garantizada.

**Tradeoff:** la plataforma no puede evitar que dos equipos declaren la misma cancha y horario. Se mitiga con una advertencia de duplicados, la declaración de reserva, el reporte de problemas y la curaduría de los perfiles.

**Si se elige la 3:** vuelve el modelo de turnos, bloqueo y reserva; suma 1-2 semanas y depende de cargar disponibilidad real.

**Si se elige la 4 desde el inicio:** se necesita vender el panel a los complejos y capacitarlos.

**Impacto:** en el MVP se eliminan `Court` y `TimeSlot`; E06 baja de 5 a 4 tareas. El panel de complejos queda para V1.

---

## D06 — ¿Se cobra online en el MVP?

**Estado:** Cerrada el 6 de diciembre de 2026. Solo se registra precio y estado de pago.

**Opciones:**

1. Solo se muestra el precio y se registra el estado de pago.
2. Se cobra una seña al confirmar.
3. Se cobra el total del turno.
4. La plataforma no toca el dinero; solo deriva al complejo.

**Recomendación:** opción 1 en el MVP, opción 2 en V1, opción 3 en V2.

**Por qué:** cobrar implica pasarela, conciliación, reembolsos, facturación, impuestos y soporte de disputas. Sin esa estructura, es un riesgo. Registrar el precio y el estado ya permite resolver reportes de pago.

**Si se elige la 2 desde el inicio:** sumar 4-6 semanas y asesoría legal/fiscal.

**Impacto:** define el alcance de finanzas y el nivel de riesgo.

---

## D07 — ¿Cómo se usan los participantes sin registro?

**Opciones:**

1. Sin límite, creados por el capitán.
2. Máximo 3 por partido, no cuentan para la tabla de goleadores.
3. Solo pueden jugar amistosos, no oficiales.
4. No se permiten.

**Recomendación:** opción 2.

**Por qué:** los guests resuelven el caso real de "me falta uno", pero sin límites se puede crear un equipo paralelo con jugadores encubiertos. Que no sumen a la tabla individual reduce el incentivo.

**Si se elige la 1:** hay que controlar identidad y evitar que un equipo use siempre los mismos guests.

**Si se elige la 3:** se pierde el caso de uso principal.

**Impacto:** afecta la integridad de la tabla y la tabla de goleadores.

---

## D08 — ¿Cuándo y cómo se califica a un jugador libre?

**Opciones:**

1. Antes del partido, como en la especificación literal.
2. Después del partido, en una ventana de 24-72 h.
3. Solo por el capitán, sin ventana.
4. No hay calificaciones.

**Recomendación:** opción 2.

**Por qué:** la especificación dice "puntarlos al finalizar el partido hasta tres horas antes del encuentro", que es contradictorio. Calificar antes no tiene sentido: no hay nada que evaluar. La ventana posterior permite evaluar puntualidad, actitud y nivel.

**Si se elige la 1:** el sistema tendría que calificar sin partido jugado y perdería valor.

**Impacto:** define la reputación y el matchmaking futuro.

---

## D09 — ¿Cuál es la edad mínima?

**Opciones:**

1. 18 años.
2. 16 años con consentimiento de un tutor.
3. Sin restricción, con declaración jurada.
4. Categorías por edad.

**Recomendación:** 18 años en el MVP.

**Por qué:** simplifica el consentimiento, la privacidad y la responsabilidad. Incluir menores exige un tratamiento legal específico, tutores, imágenes y seguridad.

**Si se elige la 2 o 3:** se necesita asesoría legal antes del lanzamiento y un flujo de consentimiento verificable.

**Impacto:** afecta el registro, la privacidad y los términos.

---

## D10 — ¿Cuántos formatos y jugadores puede tener un equipo?

**Opciones:**

1. Un solo formato por equipo.
2. Un formato principal y compatibilidad con otros.
3. Todos los formatos sin restricción.
4. El formato se define por partido, no por equipo.

**Recomendación:** opción 2, con mínimos y máximos: F5 5-10, F7 7-12, F11 11-18.

**Por qué:** el equipo necesita identidad y el partido necesita reglas. La opción 2 permite que un equipo de F7 juegue un amistoso de F5 sin cambiar su identidad.

**Si se elige la 1:** es más simple, pero menos flexible.

**Si se elige la 3:** se distorsiona la competencia y el plantel.

**Impacto:** define la elegibilidad de los partidos y los límites del plantel.

---

## D11 — ¿Cómo se define el podio y el desempate?

**Estado:** Actualizada el 7 de diciembre de 2026. Se mantiene el orden de desempate y se agrega una final opcional para el 1.º puesto.

**Opciones:**

1. Puntos, diferencia de gol, goles a favor.
2. Puntos, diferencia de gol, goles a favor, resultado entre sí, fair play, sorteo.
3. Puntos y luego sorteo.
4. Puntos y luego una final.

**Recomendación:** opción 2, con una final de desempate para el 1.º si administración puede organizarla. Si la final termina empatada, se define por penales. Si no se organiza, se comparte el título. Mínimo 5 partidos oficiales para el palmarés y para la insignia en vivo.

**Por qué:** es el orden habitual en ligas y reduce la arbitrariedad. El mínimo de partidos evita que un equipo con dos victorias quede primero. La final es más justa y más atractiva que un sorteo, pero no siempre se puede coordinar.

**Si se elige la 1:** puede haber empates sin resolver.

**Si se elige la 4:** se agrega una final, que puede ser deseable, pero cambia el formato de la temporada.

**Impacto:** define la tabla, el cierre y los premios.

---

## D12 — ¿Qué pasa si un equipo no se presenta?

**Opciones:**

1. Se anula el partido, sin puntos.
2. 3-0 para el rival y 3 puntos.
3. 3-0, 3 puntos y sanción económica.
4. Se reprograma automáticamente.

**Recomendación:** opción 2, con sanción administrativa. Si el complejo cobra, evaluar compensación en V1.

**Por qué:** el no-show tiene que tener consecuencia deportiva. La sanción económica requiere un marco de pagos que no existe en el MVP.

**Si se elige la 1:** se incentiva no presentarse cuando conviene.

**Impacto:** define la tabla y el sistema de sanciones.

---

## D13 — ¿Cómo se maneja el dinero de los torneos especiales?

**Opciones:**

1. La plataforma solo publica el torneo; el complejo o el organizador cobra.
2. La plataforma cobra la inscripción y la guarda.
3. La plataforma cobra, retiene una comisión y liquida el premio.
4. No hay torneos con dinero hasta V2.

**Recomendación:** opción 1 para el piloto, opción 3 para V2 con estructura legal.

**Por qué:** cobrar y custodiar dinero implica obligaciones fiscales, contables y de confianza. Un piloto manual permite validar la demanda sin ese riesgo. La opción 3 es el modelo de negocio, pero requiere preparación.

**Si se elige la 2 o 3 desde el inicio:** sumar asesoría legal, cuenta recaudadora, conciliación y soporte de reembolsos.

**Impacto:** define el modelo de ingresos y el riesgo financiero.

---

## D14 — ¿Hay chat dentro de la plataforma?

**Opciones:**

1. No. Solo notificaciones y datos de contacto.
2. Chat de equipo.
3. Chat de partido entre capitanes.
4. Chat completo con moderación.

**Recomendación:** opción 1 en el MVP; opción 3 en V1; opción 2 en V2.

**Por qué:** el chat agrega moderación, abuso, notificaciones y soporte. La coordinación básica se resuelve con notificaciones y un link de WhatsApp. No es el diferenciador.

**Si se elige el chat desde el inicio:** sumar 3-4 semanas y un plan de moderación.

**Impacto:** afecta el alcance social y la carga de soporte.

---

## D15 — ¿Una ciudad o varias?

**Opciones:**

1. Solo Bahía Blanca.
2. Bahía Blanca y alrededores.
3. Multi-ciudad desde el inicio.
4. Multi-ciudad en V2.

**Recomendación:** opción 1 en MVP/V1, opción 4 en V2.

**Por qué:** la liquidez local es el desafío principal. Expandir antes de dominar una ciudad fragmenta la oferta y la tabla. Multi-ciudad requiere zonas, administradores locales y rankings separados.

**Impacto:** define la arquitectura de datos y la operación.

---

## D16 — ¿Puede el staff jugar en la liga?

**Opciones:**

1. Sí, con la misma cuenta.
2. No.
3. Sí, con cuenta separada y sin intervenir en casos de su equipo.
4. Solo si no tiene permisos de sanción.

**Recomendación:** opción 3.

**Por qué:** separar cuentas evita mezclar el poder de administración con la participación deportiva. La prohibición total es más simple, pero expulsa a personas que quieren jugar.

**Si se elige la 1:** cualquier sanción a su equipo queda bajo sospecha.

**Impacto:** define los roles y la auditoría.

---

## D17 — ¿Qué canales de notificación se usan?

**Opciones:**

1. Solo in-app.
2. In-app + email.
3. In-app + email + push.
4. In-app + email + push + WhatsApp.

**Recomendación:** opción 2 en MVP, opción 3 en V1, opción 4 en V2.

**Por qué:** las invitaciones y los resultados necesitan llegar. El email es el mínimo confiable; el push mejora la respuesta; WhatsApp es el canal real de los capitanes, pero requiere plantillas y consentimiento.

**Impacto:** define la infraestructura de notificaciones y el costo.

---

## D18 — ¿Se publican las sanciones?

**Opciones:**

1. No se publica nada; solo las partes.
2. Se publica que hubo una sanción, sin detalles.
3. Se publica el equipo, el motivo y la duración.
4. Se publica un ranking de fair play.

**Recomendación:** opción 2 para sanciones graves; opción 4 para fair play.

**Por qué:** la transparencia ayuda a la confianza, pero exponer detalles de reportes puede revictimizar o generar conflictos. Publicar la sanción sin el relato protege a las partes.

**Impacto:** define la privacidad y el diseño del perfil.

---

## D19 — ¿La liga es mixta, masculina, femenina o por categorías?

**Opciones:**

1. Una sola categoría para todos.
2. Categorías separadas por género.
3. Categorías por edad y género.
4. Cada torneo declara su género y categoría.

**Recomendación:** opción 4. El MVP arranca con la categoría que definan los primeros equipos, pero el modelo no la hardcodea.

**Por qué:** el fútbol amateur puede ser mixto, masculino o femenino según el grupo. Si la plataforma asume una sola categoría, después es difícil separar tablas, reglamentos y matchmaking.

**Si se elige la 1:** todos compiten juntos, con reglas únicas. Es más simple, pero puede excluir grupos.

**Impacto:** afecta la tabla, los torneos, el matchmaking y el reglamento.

---

## D20 — ¿Qué significa "modo de juego" en el perfil?

**Opciones:**

1. Formato: F5, F7 u F11.
2. Nivel: competitivo, intermedio o recreativo.
3. Ambos: formato y nivel.
4. Estilo de juego: posesión, contraataque, etc.

**Recomendación:** opción 3. Separar "formato" de "nivel" y no usar "modo de juego" como campo ambiguo.

**Por qué:** un jugador puede preferir F7 y ser competitivo, o F5 y jugar por diversión. Si se mezcla en un solo campo, la búsqueda y el matchmaking no funcionan.

**Impacto:** define los campos del perfil y los filtros de búsqueda.

---

## D21 — ¿Cómo se identifica y se muestra un jugador?

**Estado:** Cerrada el 7 de diciembre de 2026. Se separan las dos identidades.

**Opciones:**

1. Un solo nombre (`usuario#hashtag`) para buscar y mostrar.
2. `usuario#hashtag` para buscar; nombre de jugador para mostrar.
3. Nombre real obligatorio y visible.
4. Nombre de jugador único.

**Recomendación:** opción 2.

**Por qué:** el identificador de búsqueda necesita ser único y estable; el nombre visible necesita ser humano, editable y puede repetirse. Si se usa el mismo dato para todo, dos personas con el mismo nombre no se pueden distinguir o se ven obligadas a usar un identificador frío en su perfil.

**Consecuencias:**

- `User.username` + `User.hashtag` forman el identificador de búsqueda.
- `User.display_name` es el nombre visible.
- Las tarjetas, goleadores y estadísticas usan el nombre de jugador.
- La búsqueda y las invitaciones muestran ambos.

**Impacto:** define el modelo de identidad y todas las pantallas donde aparece un jugador.

---

## D22 — ¿Quién define los puntos fuertes de un jugador?

**Estado:** Cerrada el 7 de diciembre de 2026. Los define el capitán, de un catálogo cerrado.

**Opciones:**

1. El jugador los elige libremente.
2. El capitán elige hasta 3 etiquetas de un catálogo cerrado.
3. Solo se muestran estadísticas automáticas, sin etiquetas.
4. Texto libre del jugador y del capitán.

**Recomendación:** opción 2.

**Por qué:** el capitán ve al jugador en los partidos y puede presentarlo con criterio. Un catálogo cerrado evita insultos, ironías, datos sensibles y etiquetas incomparables. No reemplaza las estadísticas: las complementa.

**Consecuencias:**

- `PlayerStrength` con `assigned_by`, `team_id`, `season_id` y `code`.
- Máximo 3 activos por jugador y temporada.
- El jugador puede pedir revisión, pero no editarlos.
- El cambio queda auditado.

**Impacto:** define el perfil, los permisos del capitán y la moderación.

---

## D23 — ¿Cuántas fotos tiene el perfil?

**Estado:** Cerrada el 7 de diciembre de 2026. Carrusel de hasta 3 fotos.

**Opciones:**

1. Una sola foto de avatar.
2. Carrusel de hasta 3 fotos.
3. Galería ilimitada.
4. Sin fotos.

**Recomendación:** opción 2.

**Por qué:** 3 fotos alcanzan para una presentación tipo perfil profesional sin convertir el perfil en una red social. La primera foto funciona como portada y las otras dos completan la presentación.

**Consecuencias:**

- `PlayerPhoto` con posición 1 a 3.
- La posición 1 es la portada y es obligatoria para completar el perfil.
- Todas las fotos pasan por moderación.
- Si no hay foto, se usa un avatar con iniciales.
- La privacidad del perfil aplica a las fotos.

**Impacto:** define el storage, la moderación, el diseño del perfil y la privacidad.

---

## Plantilla para cerrar una decisión

Para cada decisión que se cierre, registrar:

- **Decisión:** qué se eligió.
- **Motivo:** por qué.
- **Consecuencias:** qué cambia en el producto.
- **Responsable:** quién la tomó.
- **Fecha:** cuándo.
- **Revisión:** cuándo se revisa.

Sin este registro, las decisiones se pierden y el equipo vuelve a discutirlas.
