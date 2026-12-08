# E3 — Casos de error y validaciones

**Fecha:** 8 de diciembre de 2026  
**Alcance:** pruebas manuales de errores de permisos, validación, duplicados, solapamientos y reprogramación.

## Casos probados

### 1. Cancha y horario duplicado

- Se creó **Deportivo Tercero** con `libre_prueba`.
- Se publicó un partido en Complejo Norte, 13/12/2026 21:00, la misma cancha y horario de un partido existente.
- El sistema permitió publicar y mostró la advertencia:
  **“Ya existe otro partido en la misma cancha y horario.”**
- Decisión: se advierte, no se bloquea, porque el complejo puede tener más de una cancha.

![Duplicado de cancha y horario](01-duplicado-cancha-horario.jpeg)

### 2. Invitación directa duplicada

- Se intentó invitar dos veces al mismo equipo al mismo partido.
- El segundo intento mostró:
  **“Ese equipo ya tiene una invitación pendiente.”**

![Invitación duplicada](02-error-invitacion-duplicada.jpeg)

### 3. Reprogramación sin acuerdo del rival

- Se intentó reprogramar un partido confirmado sin marcar que el rival aceptó.
- El sistema mostró:
  **“Para reprogramar un partido confirmado, el rival tiene que aceptar.”**

![Reprogramación sin acuerdo](03-error-reprogramar-sin-acuerdo.jpeg)

### 4. Fecha pasada

- Se intentó crear un partido con fecha 01/01/2020.
- El sistema mostró:
  **“El partido tiene que ser en el futuro.”**

![Fecha pasada](04-error-fecha-pasada.jpeg)

### 5. Falta de declaración de reserva

- Se intentó publicar un partido sin marcar la declaración de reserva.
- El sistema mostró:
  **“Tenés que declarar que reservaste el turno.”**

![Sin reserva](05-error-sin-reserva.jpeg)

### 6. Jugador sin permisos intenta crear partido

- `nuevo_invitado` es jugador de Bahía FC, no capitán ni subcapitán.
- Completó el formulario y el servidor rechazó la acción con:
  **“Solo el capitán o subcapitán pueden crear partidos.”**

![Jugador sin permisos](06-error-jugador-no-capitan.jpeg)

### 7. Acceso al panel de administración sin permisos

- `nuevo_invitado` intentó abrir `/admin/canchas`.
- El sistema lo redirigió a `/`.
- No se renderizó el panel de administración.

![Admin denegado](07-error-admin-denegado.jpeg)

### 8. Solapamiento de partido por equipo

- Se intentó crear otro partido de Bahía FC en el mismo horario de un partido ya confirmado.
- El sistema mostró:
  **“Tu equipo ya tiene otro partido en ese horario.”**

![Solapamiento](../17-solapamiento-error.jpeg)

## Hallazgos y corrección

1. **Corregido: los formularios pierden los valores después de un error de validación.**  
   Se agregó un hook reutilizable `useFormPersistence` que captura los valores antes del envío y los restaura después de un error de la server action. Se aplicó a los formularios de equipos, canchas, perfil, username, partidos, postulaciones, invitados, invitaciones, jugadores libres y reprogramación.

   Evidencia: el formulario conserva cancha, fecha, precio, notas y checkbox después del error.

   ![Formulario preservado](08-formulario-preservado.jpeg)

2. **La postulación duplicada no se pudo probar manualmente desde la UI.**  
   Después de la primera postulación, el formulario desaparece. El servidor tiene la validación, pero falta una prueba de integración/API específica.

3. **La advertencia de duplicado funciona como advertencia, no como bloqueo.**  
   Es el comportamiento definido: puede haber más de una cancha en el mismo complejo.

4. **La reprogramación de un partido confirmado depende de una declaración.**  
   El sistema exige el checkbox, pero no tiene una aprobación explícita del rival dentro de la plataforma. Queda para una mejora posterior.

## Conclusión

Se probaron casos de éxito y de error. Los errores de permisos, validación, duplicados y solapamiento responden con mensajes claros. El problema de pérdida de datos del formulario quedó corregido y verificado.
