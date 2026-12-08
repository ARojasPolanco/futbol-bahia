# E3 — Canchas y partidos

**Fecha:** 8 de diciembre de 2026  
**Alcance:** perfiles de canchas, partidos abiertos, postulaciones, invitación directa a equipos, jugadores libres, guests, reprogramación, conflictos de horario y estado oficial/amistoso.

## Tests de componente y unidad

- `tests/lib/venue.test.ts`: validación de canchas y formatos.
- `tests/lib/match.test.ts`: validación de partidos, fecha futura, reserva y corte de 3 horas.
- `tests/components/venue-form.test.tsx`: formulario de cancha.
- `tests/components/match-form.test.tsx`: formulario de partido.
- `tests/components/match-invite-form.test.tsx`: invitación directa a un equipo.
- `tests/components/free-agent-invite-form.test.tsx`: invitación a jugador libre.
- `tests/components/reschedule-form.test.tsx`: reprogramación y acuerdo del rival.
- Tests anteriores de equipos, perfil, auth y búsqueda.

Resultado:

- **17 archivos de test**
- **46 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)

## Testeo manual

Entorno local:

- Next.js en `http://localhost:3001`
- Postgres en Docker, puerto `5433`
- Google OAuth sin credenciales, por eso se usó el acceso de prueba local
- Cloudinary sin credenciales, por eso no se subieron imágenes
- `ADMIN_EMAILS=perfil.prueba@futbolbahia.test` para probar la administración de canchas

### Cancha

1. Se ingresó como `perfil_prueba`.
2. Se abrió `/admin/canchas`.
3. Se creó **Complejo Norte**, Av. Alem 123, Bahía Blanca centro, F5/F7, teléfono y precio de referencia.
4. La cancha apareció en el directorio.

### Partido abierto y postulación

1. Se creó un partido de Bahía FC para el 10/12/2026.
2. Se agregó el invitado **Invitado Uno**.
3. Se creó el equipo **Atlético Prueba** con `otro_jugador`.
4. Atlético Prueba se postuló.
5. Bahía FC aceptó la postulación.
6. El partido quedó confirmado como **Amistoso** porque ambos equipos están incompletos.

### Invitación directa

1. Se creó un segundo partido de Bahía FC para el 12/12/2026.
2. Se invitó directamente a **Atlético Prueba**.
3. Atlético Prueba aceptó desde `/invitaciones`.
4. El partido quedó confirmado como **Amistoso**.
5. La invitación directa no permitió duplicar el partido ni superponer horarios.

### Jugador libre

1. Se creó el usuario `libre_prueba` sin equipo.
2. Atlético Prueba lo invitó al partido como jugador libre.
3. `libre_prueba` aceptó desde `/invitaciones`.
4. El jugador apareció como **Confirmado** en el partido.

### Reprogramación

1. Se ingresó como `perfil_prueba`.
2. Se cambió la fecha del partido del 12/12/2026 al 13/12/2026.
3. Se marcó que el rival acordó la reprogramación.
4. El sistema guardó la nueva fecha y mostró “Partido reprogramado”.

### Solapamiento

1. Se intentó crear otro partido de Bahía FC para el mismo horario del partido reprogramado.
2. El sistema bloqueó la creación con el mensaje “Tu equipo ya tiene otro partido en ese horario”.

## Capturas

### 1. Administración de canchas

![Admin canchas](01-admin-canchas.jpeg)

### 2. Cancha creada

![Cancha creada](02-cancha-creada.jpeg)

### 3. Crear partido

![Crear partido](03-crear-partido.jpeg)

### 4. Partido creado

![Partido creado](04-partido-creado.jpeg)

### 5. Guest agregado

![Guest agregado](05-guest-agregado.jpeg)

### 6. Postulación

![Postulación](06-postulacion.jpeg)

### 7. Postulación enviada

![Postulación enviada](07-postulacion-enviada.jpeg)

### 8. Postulación recibida

![Postulación recibida](08-postulacion-recibida.jpeg)

### 9. Partido confirmado

![Partido confirmado](09-partido-confirmado.jpeg)

### 10. Partido amistoso con opciones E3.2

![Partido amistoso](10-partido-amistoso-directo.jpeg)

### 11. Invitación directa enviada

![Invitación directa](11-invitacion-directa.jpeg)

### 12. Invitación directa recibida

![Invitación directa recibida](12-invitacion-directa-recibida.jpeg)

### 13. Invitación directa confirmada

![Invitación directa confirmada](13-invitacion-directa-confirmada.jpeg)

### 14. Invitación a jugador libre

![Invitación libre](14-invitacion-libre-enviada.jpeg)

### 15. Jugador libre recibe la invitación

![Libre recibe](15-invitacion-libre-recibida.jpeg)

### 16. Reprogramación

![Reprogramación](16-reprogramado.jpeg)

### 17. Bloqueo por solapamiento

![Solapamiento](17-solapamiento-error.jpeg)

## Casos de error

Se agregó una suite manual de errores y validaciones en [`errores/`](errores/):

- Cancha/horario duplicado.
- Invitación directa duplicada.
- Reprogramación sin acuerdo del rival.
- Fecha pasada.
- Partido sin declaración de reserva.
- Jugador sin permisos creando partido.
- Acceso denegado al panel de administración.
- Solapamiento de partido por equipo.

## Pendientes

- Notificaciones push/email de invitaciones y reprogramaciones.
- Historial de reprogramaciones.
- Reprogramación con aprobación explícita del rival dentro del sistema, en lugar de declaración.
- Validación de plantel mínimo para partidos oficiales; hoy los equipos incompletos juegan amistosos.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

Configurar `ADMIN_EMAILS` con el email de prueba para acceder a `/admin/canchas`.
