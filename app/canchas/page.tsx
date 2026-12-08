import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { db } from "@/db";
import { venues } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function VenuesPage() {
  const venueList = await db
    .select()
    .from(venues)
    .where(eq(venues.status, "active"))
    .orderBy(desc(venues.createdAt));

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/partidos">Partidos</Link>
          <Link href="/equipo">Mi equipo</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Canchas</p>
      <h1 className="title">Dónde jugar.</h1>
      <p className="lead">
        Perfiles cargados a mano. Cada equipo reserva su turno directamente
        con el complejo.
      </p>

      {venueList.length === 0 ? (
        <section className="panel">
          <p className="muted">Todavía no hay canchas cargadas.</p>
        </section>
      ) : (
        <section className="player-list">
          {venueList.map((venue) => (
            <article key={venue.id} className="panel">
              <div className="section-head">
                <div>
                  <h2>{venue.name}</h2>
                  <p className="muted">
                    {venue.address} · {venue.zone}
                  </p>
                </div>
                <span className="role-pill">
                  {venue.formats.join(", ") || "Sin formato"}
                </span>
              </div>

              <dl className="details">
                <div>
                  <dt>Teléfono</dt>
                  <dd>{venue.phone ?? "Sin completar"}</dd>
                </div>
                <div>
                  <dt>Precio de referencia</dt>
                  <dd>
                    {venue.referencePrice
                      ? `$${venue.referencePrice.toLocaleString("es-AR")}`
                      : "Sin completar"}
                  </dd>
                </div>
                <div>
                  <dt>Cómo reservar</dt>
                  <dd>{venue.bookingInstructions ?? "Sin completar"}</dd>
                </div>
              </dl>

              {venue.mapsUrl ? (
                <a
                  className="button secondary"
                  href={venue.mapsUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Ver en Maps
                </a>
              ) : null}
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
