# E3.1 — Canchas y partidos abiertos

**Fecha:** 8 de diciembre de 2026  
**Alcance:** perfiles de canchas, creación de partidos, listado de partidos abiertos, postulaciones, aceptar/rechazar, confirmación y guests.

## Tests de componente y unidad

- `tests/lib/venue.test.ts`: validación de canchas y formatos.
- `tests/lib/match.test.ts`: validación de partidos, fecha futura, reserva y corte de 3 horas.
- `tests/components/venue-form.test.tsx`: formulario de cancha.
- `tests/components/match-form.test.tsx`: formulario de partido.
- Tests anteriores de equipos, perfil, auth y búsqueda.

Resultado:

- **14 archivos de test**
- **43 tests pasaron**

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

### Partido

1. Se abrió `/partidos/crear`.
2. Se publicó un partido de Bahía FC:
   - F5.
   - 10/12/2026 20:00.
   - Complejo Norte, Cancha 1.
   - $45.000 por equipo.
   - Nivel intermedio, mixto.
3. Como el equipo está incompleto, el sistema avisó que el partido no será oficial hasta completar el plantel.
4. Se agregó el invitado **Invitado Uno** (1 de 3).

### Postulación y confirmación

1. Se ingresó como `otro_jugador`.
2. Se creó el equipo **Atlético Prueba**.
3. Se abrió el partido y se postuló con un mensaje.
4. Se volvió a ingresar como `perfil_prueba`.
5. Se vio la postulación de Atlético Prueba.
6. Se aceptó la postulación.
7. El partido pasó a **Confirmado** y mostró Bahía FC vs Atlético Prueba.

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

### 6. Postulación de Atlético Prueba

![Postulación](06-postulacion.jpeg)

### 7. Postulación enviada

![Postulación enviada](07-postulacion-enviada.jpeg)

### 8. Postulación recibida por el capitán

![Postulación recibida](08-postulacion-recibida.jpeg)

### 9. Partido confirmado

![Partido confirmado](09-partido-confirmado.jpeg)

## Pendientes de E3

- Invitación directa a un equipo.
- Invitación a jugadores libres.
- Reprogramación de partidos.
- Advertencia de cancha/horario duplicado con prueba manual.
- Bloqueo de equipos incompletos para partidos oficiales.
- Límite de partidos superpuestos por equipo.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

Configurar `ADMIN_EMAILS` con el email de prueba para acceder a `/admin/canchas`.
