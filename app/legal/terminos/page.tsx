import Link from "next/link";

export const metadata = {
  title: "Términos y condiciones — Fútbol Bahía",
};

export default function TermsPage() {
  return (
    <main className="shell narrow">
      <Link className="back-link" href="/">
        Volver al inicio
      </Link>

      <p className="eyebrow">Legal</p>
      <h1 className="title">Términos y condiciones.</h1>
      <p className="lead">
        Versión beta. Este documento es un borrador operativo y debe ser
        revisado por asesoría legal antes de la apertura pública.
      </p>

      <section className="panel legal-text">
        <h2>1. Qué es Fútbol Bahía</h2>
        <p>
          Fútbol Bahía es una plataforma para organizar partidos, equipos,
          resultados y tablas de una liga amateur en Bahía Blanca. No organiza
          los partidos, no garantiza la reserva de canchas y no cobra por
          jugar.
        </p>

        <h2>2. Edad mínima</h2>
        <p>
          Para registrarte tenés que tener 18 años o más. Si detectamos una
          cuenta de una persona menor, puede ser suspendida.
        </p>

        <h2>3. Tu cuenta</h2>
        <p>
          Sos responsable de la información de tu cuenta, de tu nombre de
          usuario y de la actividad que se realice con ella. No podés suplantar
          a otra persona ni crear cuentas falsas.
        </p>

        <h2>4. Conducta</h2>
        <p>
          No se permite violencia, amenazas, discriminación, acoso ni
          contenido ilegal. Los reportes se revisan y pueden terminar en
          advertencias, suspensiones, restricciones, bans o pérdida de puntos.
        </p>

        <h2>5. Partidos y canchas</h2>
        <p>
          La reserva, el pago y las condiciones de la cancha son acuerdos entre
          los equipos y el complejo. La plataforma solo publica y registra la
          información del partido.
        </p>

        <h2>6. Resultados y tabla</h2>
        <p>
          Los resultados los cargan los capitanes o subcapitanes. El rival
          puede confirmar o disputar. Las disputas las resuelve administración.
          Solo los partidos oficiales validados suman a la tabla y a los
          goleadores.
        </p>

        <h2>7. Imágenes y contenido</h2>
        <p>
          Al subir una foto o logo declarás que tenés derecho a usarlo. Nos
          autorizás a mostrarlo en tu perfil, equipo o reporte según
          corresponda. Podés pedir su eliminación.
        </p>

        <h2>8. Sanciones y apelaciones</h2>
        <p>
          Las sanciones pueden bloquear acciones de juego o gestión. Podés
          apelar desde la plataforma. La resolución administrativa queda
          registrada.
        </p>

        <h2>9. Baja y suspensión</h2>
        <p>
          Podés pedir la baja de tu cuenta. Podemos suspender cuentas por
          incumplimientos, fraude o riesgo para otras personas.
        </p>

        <h2>10. Responsabilidad</h2>
        <p>
          La plataforma se ofrece “como está” durante la beta. No somos
          responsables por lesiones, daños, incumplimientos de terceros ni por
          la veracidad de la información cargada por los usuarios.
        </p>

        <h2>11. Cambios</h2>
        <p>
          Podemos actualizar estos términos. Si el cambio es relevante, lo
          comunicamos dentro de la plataforma.
        </p>

        <h2>12. Contacto</h2>
        <p>
          Consultas: <a href="mailto:soporte@futbolbahia.com">soporte@futbolbahia.com</a>.
          Domicilio: Bahía Blanca, Buenos Aires, Argentina.
        </p>
      </section>
    </main>
  );
}
