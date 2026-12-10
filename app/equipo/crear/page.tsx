import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teamMemberships } from "@/db/schema";
import { TeamForm } from "@/components/team-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { createTeam } from "../actions";

export const dynamic = "force-dynamic";

export default async function CreateTeamPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!session.user.username) {
    redirect("/onboarding/username");
  }

  const [membership] = await db
    .select()
    .from(teamMemberships)
    .where(
      and(
        eq(teamMemberships.userId, session.user.id),
        eq(teamMemberships.status, "active"),
      ),
    )
    .limit(1);

  if (membership) {
    redirect("/equipo");
  }

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <Link className="back-link" href="/equipo">
          Volver a mi equipo
        </Link>
        <section className="page-head">
          <div>
            <p className="eyebrow">Nuevo equipo</p>
            <h1 className="title">Creá tu equipo.</h1>
            <p className="lead">
              Elegí el formato y la zona. Después vas a poder invitar jugadores
              y designar un subcapitán.
            </p>
          </div>
        </section>

        <section className="panel">
          <TeamForm
            action={createTeam}
            submitLabel="Crear equipo"
            defaults={{
              name: "",
              format: "",
              formats: [],
              zone: "",
              logoUrl: null,
              cloudinaryConfigured: isCloudinaryConfigured(),
            }}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
