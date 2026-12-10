import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teamFormats, teamMemberships, teams } from "@/db/schema";
import { TeamForm } from "@/components/team-form";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { updateTeam } from "../actions";

export const dynamic = "force-dynamic";

export default async function EditTeamPage() {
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
        eq(teamMemberships.role, "captain"),
      ),
    )
    .limit(1);

  if (!membership) {
    redirect("/equipo");
  }

  const [team] = await db
    .select()
    .from(teams)
    .where(eq(teams.id, membership.teamId))
    .limit(1);

  if (!team) {
    redirect("/equipo");
  }

  const formats = await db
    .select({ format: teamFormats.format })
    .from(teamFormats)
    .where(eq(teamFormats.teamId, team.id));

  return (
    <>
      <SiteHeader />
      <main className="shell narrow">
        <Link className="back-link" href="/equipo">
          Volver a mi equipo
        </Link>
        <section className="page-head">
          <div>
            <p className="eyebrow">Editar equipo</p>
            <h1 className="title">Datos del equipo.</h1>
          </div>
        </section>

        <section className="panel">
          <TeamForm
            action={updateTeam}
            submitLabel="Guardar cambios"
            defaults={{
              teamId: team.id,
              name: team.name,
              format: team.format,
              formats: formats.map((row) => row.format),
              zone: team.zone,
              logoUrl: team.logoUrl,
              cloudinaryConfigured: isCloudinaryConfigured(),
            }}
          />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
