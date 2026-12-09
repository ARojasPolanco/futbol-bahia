import Link from "next/link";

export const metadata = {
  title: "Política de privacidad — Fútbol Bahía",
};

export default function PrivacyPage() {
  return (
    <main className="shell narrow">
      <Link className="back-link" href="/">
        Volver al inicio
      </Link>

      <p className="eyebrow">Legal</p>
      <h1 className="title">Política de privacidad.</h1>
      <p className="lead">
        Versión beta. Este documento es un borrador operativo y debe ser
        revisado por asesoría legal antes de la apertura pública.
      </p>

      <section className="panel legal-text">
        <h2>1. Qué datos guardamos</h2>
        <p>
          Email, nombre, nombre de usuario, hashtag, fecha de nacimiento, pie
          hábil, posiciones, formato, nivel, zona, disponibilidad, bio, foto de
          perfil, equipo, partidos, goles, sanciones, reportes y notificaciones.
        </p>

        <h2>2. Para qué los usamos</h2>
        <p>
          Para crear tu cuenta, mostrarte en la liga, organizar partidos,
          calcular tablas y estadísticas, gestionar reportes y sanciones y
          enviarte notificaciones.
        </p>

        <h2>3. Qué se ve públicamente</h2>
        <p>
          Tu perfil deportivo público, tu equipo, tus estadísticas y los
          podios. Los reportes, disputas y sanciones no se muestran a terceros;
          solo los ven las partes y administración.
        </p>

        <h2>4. Base de tratamiento</h2>
        <p>
          Usamos los datos para ejecutar el servicio que pediste y, cuando
          corresponde, con tu consentimiento. Al registrarte aceptás estos
          términos y esta política.
        </p>

        <h2>5. Dónde se guardan</h2>
        <p>
          En una base PostgreSQL y en un servicio de imágenes. Durante la beta
          las imágenes pueden guardarse en el servidor local. Los proveedores
          de infraestructura pueden estar fuera de Argentina.
        </p>

        <h2>6. Cuánto tiempo</h2>
        <p>
          Mientras tu cuenta esté activa. Si pedís la baja, eliminamos o
          anonimizamos los datos que no necesitemos conservar por obligaciones
          legales o de seguridad.
        </p>

        <h2>7. Tus derechos</h2>
        <p>
          Podés pedir acceso, rectificación, actualización o eliminación de tus
          datos escribiendo a{" "}
          <a href="mailto:soporte@futbolbahia.com">soporte@futbolbahia.com</a>.
        </p>

        <h2>8. Seguridad</h2>
        <p>
          Usamos autenticación, permisos por rol y registros de auditoría.
          Ningún sistema es 100% seguro; si detectás un problema, avisanos.
        </p>

        <h2>9. Cookies y sesión</h2>
        <p>
          Usamos cookies necesarias para mantener tu sesión iniciada. No
          usamos publicidad de terceros en la beta.
        </p>

        <h2>10. Menores</h2>
        <p>
          La plataforma es solo para mayores de 18 años. No recolectamos datos
          de menores de forma intencional.
        </p>

        <h2>11. Cambios</h2>
        <p>
          Podemos actualizar esta política. Si el cambio es relevante, lo
          comunicamos dentro de la plataforma.
        </p>

        <h2>12. Contacto</h2>
        <p>
          Responsable: Fútbol Bahía, Bahía Blanca, Buenos Aires, Argentina.
          Email: <a href="mailto:soporte@futbolbahia.com">soporte@futbolbahia.com</a>.
        </p>
      </section>
    </main>
  );
}
