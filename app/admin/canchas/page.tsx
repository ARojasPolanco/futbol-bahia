import { desc } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { venues } from "@/db/schema";
import { VenueForm } from "@/components/venue-form";
import { createVenue } from "@/app/canchas/actions";
import { isVenueAdmin } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function AdminVenuesPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isVenueAdmin(session.user.email)) {
    redirect("/");
  }

  const venueList = await db
    .select()
    .from(venues)
    .orderBy(desc(venues.createdAt));

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/canchas">Canchas</Link>
          <Link href="/partidos">Partidos</Link>
          <Link href="/admin/temporada">Temporada</Link>
          <Link href="/admin/disputas">Disputas</Link>
          <Link href="/admin/resultados">Resultados</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Canchas.</h1>
      <p className="lead">
        Cargá los perfiles que los equipos van a poder elegir al crear un
        partido.
      </p>

      <section className="panel">
        <VenueForm action={createVenue} />
      </section>

      <section className="panel">
        <div className="section-head">
          <div>
            <p className="eyebrow">Directorio</p>
            <h2>{venueList.length} canchas cargadas</h2>
          </div>
        </div>

        <div className="roster-list">
          {venueList.map((venue) => (
            <div key={venue.id} className="roster-row">
              <div>
                <strong>{venue.name}</strong>
                <span>
                  {venue.address} · {venue.zone} ·{" "}
                  {venue.formats.join(", ") || "Sin formato"}
                </span>
              </div>
              <span className="role-pill">
                {venue.referencePrice
                  ? `$${venue.referencePrice.toLocaleString("es-AR")}`
                  : "Sin precio"}
              </span>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
