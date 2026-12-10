import Link from "next/link";

export const metadata = {
  title: "Cómo funciona — Fútbol Bahía",
};

export default function HowItWorksPage() {
  return (
    <main className="shell narrow">
      <Link className="back-link" href="/">
        Volver al inicio
      </Link>

      <p className="eyebrow">Guía</p>
      <h1 className="title">Cómo funciona.</h1>
      <p className="lead">
        Fútbol Bahía ordena la liga amateur de Bahía Blanca: equipos, partidos,
        resultados, tabla y sanciones.
      </p>

      <section className="panel legal-text">
        <h2>1. Creás tu cuenta</h2>
        <p>
          Entrás con Google y elegís un nombre de usuario con hashtag, por
          ejemplo <strong>juan_perez#FUTB</strong>. Tenés que ser mayor de 18
          años y aceptar los términos y la privacidad.
        </p>

        <h2>2. Armás tu equipo</h2>
        <p>
          Un capitán crea el equipo, define zona, logo y formatos en los que
          compite. Después invita jugadores o comparte un link de registro. El
          equipo se activa cuando llega al mínimo de jugadores del formato.
        </p>

        <h2>3. Elegís el formato</h2>
        <p>
          F5, F7, F9 y F11 son divisiones independientes. El mismo equipo puede
          competir en varios formatos con el mismo plantel. Cada formato tiene
          su tabla, sus copas y su podio.
        </p>

        <h2>4. Publicás un partido</h2>
        <p>
          El capitán elige cancha, fecha, hora, formato, nivel y precio. El
          partido queda abierto para que otros equipos se postulen o reciban
          una invitación directa.
        </p>

        <h2>5. Se confirma el rival</h2>
        <p>
          Cuando aceptás una postulación o una invitación, el partido queda
          confirmado. La reserva y el pago de la cancha son un acuerdo entre los
          equipos y el complejo; la plataforma no cobra ni garantiza el turno.
        </p>

        <h2>6. Cargás el resultado</h2>
        <p>
          Después del partido, un capitán o subcapitán carga el marcador y los
          goleadores. El rival puede confirmar o disputar. Si no responde en 48
          horas, el resultado se confirma automáticamente.
        </p>

        <h2>7. Se actualiza la tabla</h2>
        <p>
          Solo los partidos oficiales validados suman puntos, goles y
          estadísticas. La tabla se separa por formato y muestra los tres
          primeros con copa de oro, plata y bronce a partir de 5 partidos.
        </p>

        <h2>8. Disputas y sanciones</h2>
        <p>
          Si no están de acuerdo con un resultado, pueden abrir una disputa con
          evidencia. Administración revisa y puede validar, corregir o anular el
          partido. Los reportes de conducta también se revisan y pueden terminar
          en advertencia, suspensión, restricción, ban o pérdida de puntos.
        </p>

        <h2>9. Notificaciones</h2>
        <p>
          Las novedades aparecen en el centro de notificaciones. Las sanciones
          también se avisan por email. El resto de los avisos queda dentro de la
          app.
        </p>

        <h2>10. Qué no incluye por ahora</h2>
        <p>
          La beta no incluye pagos online, traspasos, chat, torneos especiales,
          matchmaking ni app nativa. Tampoco reemplaza el reglamento del
          complejo ni la organización del partido.
        </p>

        <p>
          Seguí con los <Link href="/legal/terminos">términos</Link>, la{" "}
          <Link href="/legal/privacidad">privacidad</Link> o las{" "}
          <Link href="/faq">preguntas frecuentes</Link>.
        </p>
      </section>
    </main>
  );
}
