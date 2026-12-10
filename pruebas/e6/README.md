# E6.1 a E6.4 — Legal, operación, QA y beta local

**Fecha:** 10 de diciembre de 2026  
**Alcance:** términos y privacidad, cómo funciona, FAQs, edad mínima 18, consentimiento, backups manuales, playbook de soporte, pantallas de error, analítica, monitoreo, QA end-to-end y beta local con 10 equipos, 3 complejos y carga.

## Tests

- `tests/lib/profile.test.ts`: cálculo de edad y rechazo de menores.
- `tests/lib/analytics.test.ts`: porcentajes y retención de equipos.
- `tests/lib/monitoring.test.ts`: logueo de errores y webhook.
- `tests/lib/dev-login.test.ts`: login de prueba habilitado solo donde corresponde.
- `tests/lib/uploads.test.ts`: resolución segura de imágenes locales.
- `tests/components/username-form.test.tsx`: consentimiento obligatorio.
- Resto de la suite de E1–E5.

Resultado:

- **33 archivos de test**
- **95 tests pasaron**

Salida completa: [`component-tests.txt`](component-tests.txt)  
Typecheck: [`typecheck.txt`](typecheck.txt)  
Build: [`build.txt`](build.txt)

## Legal y consentimiento

- `/legal/terminos` y `/legal/privacidad` publicados.
- `/como-funciona` y `/faq` publicados.
- Los documentos legales están marcados como **versión beta sujeta a revisión legal**.
- El login de desarrollo exige aceptar términos y privacidad.
- El onboarding de usuario también exige aceptación y confirma 18 años.
- La aceptación se guarda en `users.terms_accepted_at`.

## Edad mínima

- La edad mínima es **18 años**.
- El perfil valida la fecha de nacimiento y rechaza menores.
- La edad se calcula desde la fecha, no se guarda como número.

## Operación

- `scripts/backup-db.ps1`: genera un backup SQL con `pg_dump`.
- `scripts/restore-db.ps1`: restaura con confirmación manual.
- `docs/14-operacion.md`: entornos, variables, backups, salud y checklist de deploy.
- `docs/15-playbook-soporte.md`: flujos de disputas, reportes, sanciones y apelaciones.
- `app/error.tsx` y `app/global-error.tsx`: pantallas de error con reintento.

## Testeo manual

### 1. Términos y privacidad

1. Se abrió `/legal/terminos`.
2. Se verificó el aviso de versión beta y revisión legal.
3. Se abrió `/legal/privacidad`.
4. Los links aparecen en el footer y en el formulario de acceso.

### 2. Consentimiento

1. Se cerró sesión.
2. El formulario de acceso mostró el checkbox obligatorio.
3. Sin aceptarlo, el navegador bloquea el envío.
4. Al aceptarlo y entrar, `terms_accepted_at` quedó guardado.

### 3. Edad mínima

1. Se abrió `/cuenta/perfil`.
2. Se ingresó una fecha de nacimiento de 2015.
3. Al guardar, el sistema respondió:
   **“Tenés que ser mayor de 18 años para usar Fútbol Bahía.”**

### 4. Backup

1. Se ejecutó `.\scripts\backup-db.ps1`.
2. Se generó `backups/futbol-bahia-<fecha>.sql` de 98 KB.
3. `backups` está ignorado por Git.

### 5. Analítica y monitoreo

1. Se abrió `/admin/analitica`.
2. Se mostraron:
   - Jugadores y activación.
   - Perfiles completos.
   - Equipos, partidos y partidos abiertos.
   - Partidos oficiales validados.
   - Confirmación sin disputa.
   - Equipos activos y retención de 30 días.
   - Reportes, sanciones y apelaciones.
3. La tabla de eventos mostró `sanction.created` de los últimos 30 días.
4. `GET /api/health` devolvió `database: "ok"`.
5. Los errores de servidor se loguean como JSON y, si existe `MONITORING_WEBHOOK_URL`, se envían al webhook.

## Capturas

### 1. Términos y condiciones

![Términos](01-terminos.jpeg)

### 2. Validación de edad mínima

![Edad mínima](02-edad-minima.jpeg)

### 3. Analítica de la beta

![Analítica](03-analitica.jpeg)

### 4. Flujo de partido completo

![Flujo de partido](04-flujo-partido.jpeg)

### 5. Tabla con 10 equipos

![Tabla 10 equipos](05-tabla-10-equipos.jpeg)

### 6. Goleadores con datos de beta

![Goleadores beta](06-goleadores-beta.jpeg)

### 7. Cómo funciona

![Cómo funciona](07-como-funciona.jpeg)

### 8. Preguntas frecuentes

![FAQ](08-faq.jpeg)

### 9. Tres complejos

![Complejos](09-canchas-3-complejos.jpeg)

### 10. Privacidad

![Privacidad](10-privacidad.jpeg)

## Beta local

Detalle completo en [`beta-test.md`](beta-test.md).

- 10 equipos.
- 40 jugadores.
- 3 complejos.
- 40 partidos.
- Flujo completo: crear, postular, aceptar, cargar resultado, confirmar y ver tabla.
- Carga: 2.700 requests, 0 errores, P95 97,6 ms.

## Pendientes de E6

- Repetir con equipos y complejos reales.
- Pruebas en dispositivos reales.
- Onboarding asistido de 10 equipos reales.
- 20 partidos oficiales reales validados.
- Revisión legal profesional de términos, privacidad, cómo funciona y FAQs.
- Corrección de bugs P0/P1 de la beta.

## QA end-to-end

El detalle del smoke, permisos e integridad está en [`qa-e2e.md`](qa-e2e.md).

- Script: `scripts/qa-smoke.ps1`.
- Rutas públicas: 12/12.
- Rutas protegidas: 14/14 redirigen a login.
- Integridad: 6/6 chequeos.
- Bugs corregidos: [`bugs.md`](bugs.md).
