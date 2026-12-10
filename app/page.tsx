import Link from "next/link";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { isDevLoginEnabled } from "@/lib/dev-login";
import { SignInButtons } from "@/components/sign-in-buttons";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import {
  signInWithDev,
  signInWithGoogle,
  signOutAction,
} from "./actions";

export const dynamic = "force-dynamic";

const FEATURES = [
  {
    title: "Partidos con rival confirmado",
    text: "Publicá tu partido, recibí postulaciones o invitá directamente. Sin cadenas de WhatsApp para armar el finde.",
  },
  {
    title: "Tabla por formato",
    text: "F5, F7, F9 y F11 tienen su propia tabla, sus copas y su podio. El mismo equipo puede competir en todos.",
  },
  {
    title: "Resultados que se validan",
    text: "El rival confirma o disputa. Si no responde en 48 horas, se confirma solo. Todo queda auditado.",
  },
  {
    title: "Goles, sanciones y apelaciones",
    text: "Goleadores, pérdida de puntos, suspensiones y apelaciones con historial. La liga funciona sin tocar la base.",
  },
];

const STEPS = [
  {
    number: "01",
    title: "Creá tu cuenta",
    text: "Entrás con Google, elegís tu usuario y completás tu perfil.",
  },
  {
    number: "02",
    title: "Armá tu equipo",
    text: "Invitá jugadores, elegí formatos y sumá un escudo.",
  },
  {
    number: "03",
    title: "Jugá el partido",
    text: "Publicá, postulá, aceptá y coordiná cancha y horario.",
  },
  {
    number: "04",
    title: "Cargá y confirmá",
    text: "Subí el resultado. El rival confirma y la tabla se actualiza.",
  },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  const { error } = await searchParams;
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET,
  );
  const devEnabled = isDevLoginEnabled();
  const admin = isAdmin(session?.user?.email);

  return (
    <>
      <SiteHeader />

      <main className="shell">
        {error === "terms" ? (
          <p className="notice">
            Tenés que aceptar los términos y la política de privacidad para
            ingresar.
          </p>
        ) : null}

        <section className="hero">
          <div className="hero-copy">
            <p className="eyebrow">Liga amateur · Bahía Blanca</p>
            <h1>
              Tu equipo.
              <br />
              Tu liga.
              <br />
              <span className="accent-text">Tu tabla.</span>
            </h1>
            <p className="lead">
              Organizá partidos, cargá resultados y seguí la tabla de tu
              formato. Sin planillas, sin mensajes perdidos y sin dudas sobre
              quién va primero.
            </p>
            <div className="actions">
              <Link className="button primary" href="/tabla">
                Ver la tabla
              </Link>
              {session?.user ? (
                <Link className="button secondary" href="/equipo">
                  Ir a mi equipo
                </Link>
              ) : (
                <Link className="button secondary" href="#acceso">
                  Crear cuenta
                </Link>
              )}
            </div>
            <ul className="hero-facts">
              <li>
                <strong>4</strong>
                <span>formatos: F5, F7, F9 y F11</span>
              </li>
              <li>
                <strong>48 h</strong>
                <span>para confirmar un resultado</span>
              </li>
              <li>
                <strong>5</strong>
                <span>partidos para pelear la copa</span>
              </li>
            </ul>
          </div>

          <div id="acceso" className="hero-side">
            {session?.user ? (
              <section className="account-card">
                <p className="eyebrow">Sesión activa</p>
                <h2>Hola, {session.user.name ?? "jugador"}.</h2>
                {session.user.username ? (
                  <p className="muted">
                    @{session.user.username}#{session.user.hashtag}
                  </p>
                ) : (
                  <p className="muted">
                    Todavía no elegiste tu nombre de usuario.
                  </p>
                )}
                <div className="actions">
                  {session.user.username ? (
                    <Link className="button primary" href="/cuenta">
                      Mi cuenta
                    </Link>
                  ) : (
                    <Link
                      className="button primary"
                      href="/onboarding/username"
                    >
                      Elegir usuario
                    </Link>
                  )}
                  {admin ? (
                    <Link className="button secondary" href="/admin">
                      Panel
                    </Link>
                  ) : null}
                  <form action={signOutAction}>
                    <button className="button secondary" type="submit">
                      Cerrar sesión
                    </button>
                  </form>
                </div>
              </section>
            ) : (
              <SignInButtons
                googleAction={signInWithGoogle}
                devAction={signInWithDev}
                googleEnabled={googleEnabled}
                devEnabled={devEnabled}
              />
            )}
          </div>
        </section>

        <section className="feature-band" aria-label="Qué resuelve">
          {FEATURES.map((feature) => (
            <article key={feature.title}>
              <span className="feature-dot" aria-hidden="true" />
              <h2>{feature.title}</h2>
              <p>{feature.text}</p>
            </article>
          ))}
        </section>

        <section className="steps-band">
          <div className="section-head">
            <div>
              <p className="eyebrow">Cómo funciona</p>
              <h2>De la cuenta al resultado.</h2>
            </div>
            <Link className="text-link" href="/como-funciona">
              Ver la guía completa
            </Link>
          </div>
          <div className="steps-grid">
            {STEPS.map((step) => (
              <div key={step.number} className="step-card">
                <span>{step.number}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cta-band">
          <div>
            <p className="eyebrow">Beta abierta</p>
            <h2>La próxima fecha empieza acá.</h2>
            <p>
              Sumá tu equipo, publicá el partido y dejá que la tabla hable.
            </p>
          </div>
          <div className="actions">
            <Link className="button primary" href="/partidos">
              Ver partidos
            </Link>
            <Link className="button secondary" href="/faq">
              Preguntas frecuentes
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
