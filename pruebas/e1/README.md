# E1 — Registro, perfil y búsqueda

**Fecha:** 7 de diciembre de 2026  
**Alcance:** registro con Google preparado, login de prueba local, elección de `nombre#hashtag`, hashtag por defecto `#FUTB`, perfil deportivo y búsqueda pública.

## Tests de componente y unidad

- `tests/lib/username.test.ts`: normalización, validación y hashtag por defecto.
- `tests/lib/profile.test.ts`: validación del perfil y parseo del formulario.
- `tests/components/sign-in-buttons.test.tsx`: Google, aviso de Google no configurado y acceso de prueba.
- `tests/components/username-form.test.tsx`: hashtag opcional, valor por defecto y error del servidor.
- `tests/components/profile-form.test.tsx`: datos precargados y aviso de Cloudinary.
- `tests/components/search-form.test.tsx`: buscador y valor inicial.

Resultado:

- **6 archivos de test**
- **20 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)  
Docker y migraciones: [`../e0/docker.txt`](../e0/docker.txt)

## Testeo manual

Entorno local:

- Next.js en `http://localhost:3001`
- Postgres en Docker, puerto `5433`
- Google OAuth sin credenciales, por eso se usó el acceso de prueba local
- `AUTH_DEV_LOGIN=true` solo en desarrollo
- Cloudinary sin credenciales, por eso el perfil se guardó sin foto

### Registro y username

1. Se abrió la home sin sesión.
2. Se verificó el aviso de Google no configurado y el formulario de prueba.
3. Se ingresó con `jugador.prueba@futbolbahia.test`.
4. Se completó el nombre de usuario `jugador_prueba`.
5. Se guardó y se llegó al perfil.
6. Se cerró sesión.
7. Se ingresó con un segundo usuario y se intentó usar `jugador_prueba`.
8. El sistema mostró “Ese nombre de usuario ya está en uso.”

### Perfil deportivo, hashtag por defecto y búsqueda

1. Se ingresó con `perfil.prueba@futbolbahia.test`.
2. Se completó el username `perfil_prueba` y se dejó el hashtag vacío.
3. El perfil se creó como `@perfil_prueba#FUTB`.
4. Se completó el perfil deportivo:
   - Fecha de nacimiento: 10/05/2000.
   - Pie hábil: derecha.
   - Posición: mediocampista.
   - Formato: F7.
   - Nivel: intermedio.
   - Zona: Bahía Blanca centro.
   - Disponibilidad: martes y jueves después de las 20.
5. El perfil quedó en estado “Completo”.
6. Se buscó `perfil_prueba#FUTB`.
7. El resultado apareció con nombre, username, hashtag y zona.
8. Se abrió el perfil público y se mostraron los datos deportivos.

## Capturas

### 1. Home sin sesión

![Home sin sesión](01-home.jpeg)

### 2. Elección de nombre de usuario

![Onboarding de username](02-onboarding-username.jpeg)

### 3. Perfil con username y hashtag

![Cuenta creada](03-cuenta.jpeg)

### 4. Username duplicado

![Username duplicado](04-username-duplicado.jpeg)

### 5. Hashtag vacío con default #FUTB

![Hashtag por defecto](05-onboarding-hashtag-default.jpeg)

### 6. Cuenta con perfil incompleto

![Cuenta incompleta](06-cuenta-incompleta.jpeg)

### 7. Formulario de perfil deportivo

![Formulario de perfil](07-perfil-form.jpeg)

### 8. Cuenta con perfil completo

![Cuenta completa](08-cuenta-completa.jpeg)

### 9. Búsqueda por nombre#hashtag

![Buscar jugador](09-buscar-jugador.jpeg)

### 10. Perfil público

![Perfil público](10-perfil-publico.jpeg)

## Pendientes de esta fase

- Configurar `AUTH_GOOGLE_ID` y `AUTH_GOOGLE_SECRET` para probar el login real con Google.
- Configurar Cloudinary para probar la subida real de la foto de perfil.
- Implementar onboarding de jugador libre vs. jugador con equipo.
- Implementar carrusel de hasta 3 fotos, portada y moderación.
- Definir privacidad del perfil público.
- Agregar más campos de estadísticas cuando existan partidos.
- Persistir la fecha de último acceso.

## Cómo reproducirlo

```bash
docker compose up -d db
npm run db:migrate
npm run dev -- -p 3001
```

En la home, usar el formulario “Solo desarrollo”.
