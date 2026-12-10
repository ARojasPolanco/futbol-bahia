import Link from "next/link";
import { auth } from "@/auth";
import { isAdmin } from "@/lib/admin";
import { isDevLoginEnabled } from "@/lib/dev-login";
import { SignInButtons } from "@/components/sign-in-buttons";
import {
  signInWithDev,
  signInWithGoogle,
  signOutAction,
} from "./actions";

export const dynamic = "force-dynamic";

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

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/goleadores">Goleadores</Link>
          <Link href="/podios">Podios</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/buscar">Buscar</Link>
          {session?.user ? (
            <>
              <Link href="/invitaciones">Invitaciones</Link>
              <Link href="/reportes">Reportes</Link>
              <Link href="/sanciones">Sanciones</Link>
              <Link href="/notificaciones">Notificaciones</Link>
              {isAdmin(session.user.email) ? (
                <Link href="/admin">Panel</Link>
              ) : null}
            </>
          ) : null}
          <span className="muted">
            {session?.user ? session.user.email : "Etapa 0"}
          </span>
        </nav>
      </header>

      {error === "terms" ? (
        <p className="notice">
          Tenés que aceptar los términos y la política de privacidad para
          ingresar.
        </p>
      ) : null}

      <section className="hero">
        <div>
          <p className="eyebrow">Liga amateur</p>
          <h1>La liga amateur de Bahía Blanca.</h1>
          <p className="lead">
            Equipos, partidos, resultados y una tabla que importa.
          </p>
        </div>

        {session?.user ? (
          <section className="auth-card">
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
                  Ver mi cuenta
                </Link>
              ) : (
                <Link className="button primary" href="/onboarding/username">
                  Elegir nombre de usuario
                </Link>
              )}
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
      </section>

      <section className="grid" aria-label="Resumen del proyecto">
        <article>
          <strong>MVP</strong>
          <span>Equipos, partidos, resultados y tabla.</span>
        </article>
        <article>
          <strong>Stack</strong>
          <span>Next.js, Postgres y Cloudinary.</span>
        </article>
        <article>
          <strong>Deploy</strong>
          <span>Vercel + Neon + Render.</span>
        </article>
      </section>

      <footer>
        <span>Fútbol Bahía · Beta</span>
        <span>
          <Link href="/como-funciona">Cómo funciona</Link> ·{" "}
          <Link href="/faq">FAQ</Link> ·{" "}
          <Link href="/legal/terminos">Términos</Link> ·{" "}
          <Link href="/legal/privacidad">Privacidad</Link>
        </span>
      </footer>
    </main>
  );
}
