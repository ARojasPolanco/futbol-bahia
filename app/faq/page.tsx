import Link from "next/link";

export const metadata = {
  title: "Preguntas frecuentes — Fútbol Bahía",
};

const FAQS = [
  {
    question: "¿Fútbol Bahía es gratis?",
    answer:
      "Sí. Durante la beta el uso de la plataforma es gratuito. La cancha se paga aparte al complejo y la app no interviene en ese pago.",
  },
  {
    question: "¿Cómo me registro?",
    answer:
      "Entrás con tu cuenta de Google, elegís un nombre de usuario con hashtag y completás tu perfil deportivo. Tenés que ser mayor de 18 años.",
  },
  {
    question: "¿Puedo jugar en más de un equipo?",
    answer:
      "Cada jugador tiene un solo equipo activo. Un equipo sí puede competir en varios formatos con el mismo plantel.",
  },
  {
    question: "¿Cómo creo un equipo?",
    answer:
      "Desde Mi equipo. El creador queda como capitán, define nombre, zona y formatos, y después suma jugadores con invitaciones o un link de registro.",
  },
  {
    question: "¿Cuántos jugadores necesita un equipo?",
    answer:
      "F5 pide 5 como mínimo, F7 pide 7, F9 pide 9 y F11 pide 11. El máximo depende del formato. Mientras no llegue al mínimo, el equipo queda incompleto y sus partidos no son oficiales.",
  },
  {
    question: "¿Cómo consigo rival?",
    answer:
      "Publicás un partido con cancha, fecha y condiciones. Otros equipos se postulan o reciben una invitación directa. Vos elegís a quién aceptar.",
  },
  {
    question: "¿Quién carga el resultado?",
    answer:
      "El capitán o subcapitán de cualquiera de los dos equipos. Después el rival confirma o disputa. Si no responde en 48 horas, se confirma solo.",
  },
  {
    question: "¿Qué pasa si el resultado está mal?",
    answer:
      "El rival puede disputarlo con un motivo y evidencia. Administración revisa y puede validar el resultado, corregir el marcador o anular el partido. La tabla se recalcula.",
  },
  {
    question: "¿Cuándo suma un partido a la tabla?",
    answer:
      "Solo si es oficial y está validado. Los amistosos no suman. Las copas y los podios aparecen a partir de 5 partidos jugados.",
  },
  {
    question: "¿Cómo funcionan F5, F7, F9 y F11?",
    answer:
      "Son divisiones independientes. Cada una tiene su propia tabla, sus puntos, sus goleadores y su podio. Un equipo de F5 no compite contra uno de F11.",
  },
  {
    question: "¿Cómo se cuentan los goles?",
    answer:
      "Se cargan por jugador al registrar el resultado. Solo cuentan partidos oficiales validados. Los goles de invitados y los autogoles no suman en la tabla individual.",
  },
  {
    question: "¿Qué pasa si un jugador está sancionado?",
    answer:
      "Una suspensión le impide jugar y aparecer en alineaciones. Una restricción bloquea gestionar equipos y partidos. Un ban bloquea ambas cosas. La pérdida de puntos descuenta en la tabla.",
  },
  {
    question: "¿Puedo apelar una sanción?",
    answer:
      "Sí. Desde Mis sanciones podés apelar. Administración acepta o rechaza con una nota. Si acepta, la sanción se revoca y los puntos descontados se revierten.",
  },
  {
    question: "¿Cómo me entero de las novedades?",
    answer:
      "En el centro de notificaciones de la app. Las sanciones también se envían por email. El resto de los avisos queda solo in-app.",
  },
  {
    question: "¿Dónde se ven las fotos?",
    answer:
      "La foto de perfil se muestra como un círculo de 5 cm. Los logos de equipo se muestran en el equipo y en los partidos. Podés pedir la eliminación de una imagen.",
  },
  {
    question: "¿Puedo borrar mi cuenta?",
    answer:
      "Sí. Escribinos a soporte@futbolbahia.com y pedimos la baja. Conservamos solo lo que sea necesario por seguridad u obligaciones legales.",
  },
  {
    question: "¿Hay pagos online?",
    answer:
      "Todavía no. La beta no procesa pagos. El precio del partido es informativo y se acuerda con el complejo.",
  },
  {
    question: "¿Hay app para el celular?",
    answer:
      "Por ahora es una app web que funciona en el navegador del celular. La app nativa está para más adelante.",
  },
];

export default function FaqPage() {
  return (
    <main className="shell narrow">
      <Link className="back-link" href="/">
        Volver al inicio
      </Link>

      <p className="eyebrow">Ayuda</p>
      <h1 className="title">Preguntas frecuentes.</h1>
      <p className="lead">
        Lo esencial para jugar, cargar resultados y entender la tabla.
      </p>

      <section className="panel faq-list">
        {FAQS.map((item) => (
          <details key={item.question} className="faq-item">
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <section className="panel">
        <p className="eyebrow">Más información</p>
        <p>
          <Link href="/como-funciona">Cómo funciona</Link> ·{" "}
          <Link href="/legal/terminos">Términos y condiciones</Link> ·{" "}
          <Link href="/legal/privacidad">Privacidad</Link>
        </p>
      </section>
    </main>
  );
}
