# E2 — Equipos, plantel e invitaciones

**Fecha:** 7 de diciembre de 2026  
**Alcance:** creación y edición de equipo, plantel, capitán/subcapitán, invitaciones a usuarios existentes, link de registro para usuarios nuevos, aceptar/rechazar/revocar y perfil público.

## Tests de componente y unidad

- `tests/lib/team.test.ts`: slug, nombre, límites F5/F7/F11, estado, capacidad y códigos de invitación.
- `tests/lib/redirects.test.ts`: redirecciones internas seguras.
- `tests/components/team-form.test.tsx`: formulario de equipo y aviso de Cloudinary.
- `tests/components/invite-player-form.test.tsx`: buscador e invitación.
- Tests existentes de username, perfil, búsqueda y login.

Resultado:

- **10 archivos de test**
- **32 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)

## Testeo manual

Entorno local:

- Next.js en `http://localhost:3001`
- Postgres en Docker, puerto `5433`
- Google OAuth sin credenciales, por eso se usó el acceso de prueba local
- Cloudinary sin credenciales, por eso el equipo se creó sin logo

### Crear equipo e invitar

1. Se ingresó con `perfil_prueba`.
2. Se creó el equipo **Bahía FC**, formato F5, zona Bahía Blanca centro.
3. El equipo quedó **Incompleto** con 1 de 10 jugadores.
4. Se invitó a `jugador_prueba#NWKC` por búsqueda.
5. La invitación apareció en “Invitaciones enviadas”.

### Aceptar invitación

1. Se cerró sesión y se ingresó como `jugador_prueba`.
2. Se abrió `/invitaciones`.
3. Se vio la invitación de Bahía FC.
4. Se aceptó.
5. El equipo pasó a 2 de 10 jugadores.
6. El jugador quedó como “Jugador”.

### Subcapitán

1. Se volvió a ingresar como `perfil_prueba`.
2. Se designó subcapitán a `jugador_prueba`.
3. El rol cambió a “Subcapitán”.

### Link de registro

1. Se generó un link de registro.
2. Se abrió el link sin sesión.
3. Se ingresó con `nuevo.invitado@futbolbahia.test`.
4. Se completó el username `nuevo_invitado` y el hashtag quedó en `#FUTB`.
5. Se volvió automáticamente al link de invitación.
6. Se aceptó unirse a Bahía FC.
7. El equipo pasó a 3 de 10 jugadores.

### Perfil público

1. Se abrió `/equipos/bahia-fc`.
2. Se vieron formato, zona, estado, capitán y plantel.
3. Los roles se mostraron correctamente: Capitán, Subcapitán y Jugador.

## Capturas

### 1. Crear equipo

![Crear equipo](01-crear-equipo.jpeg)

### 2. Equipo creado

![Equipo creado](02-equipo-creado.jpeg)

### 3. Invitación enviada

![Invitación enviada](03-invitacion-enviada.jpeg)

### 4. Invitación recibida

![Invitación recibida](04-invitacion-recibida.jpeg)

### 5. Jugador aceptado

![Jugador aceptado](05-jugador-aceptado.jpeg)

### 6. Subcapitán designado

![Subcapitán](06-subcapitan.jpeg)

### 7. Link de registro

![Link de registro](07-link-registro.jpeg)

### 8. Invitación por link

![Invitación por link](08-invitacion-link.jpeg)

### 9. Unirme al equipo

![Unirme al equipo](09-unirme-invitacion.jpeg)

### 10. Nuevo invitado unido

![Nuevo invitado](10-nuevo-invitado-unido.jpeg)

### 11. Perfil público del equipo

![Perfil público](11-equipo-publico.jpeg)

## Pendientes de esta fase

- Notificaciones in-app de invitaciones.
- Auditoría de acciones de equipo.
- Moderación de logo.
- Prueba manual de activación con 5 jugadores; la lógica está cubierta por tests unitarios.
- Sucesión de capitán y salida voluntaria.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

Usar el acceso de prueba local en la home.
