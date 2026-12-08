import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  isSanctionActive,
  SANCTION_STATUS_LABELS,
  SANCTION_TYPES,
} from "@/lib/sanctions";
import { getSanctionsForTarget } from "@/lib/sanctions-service";
import { getTeamIdsForUser } from "@/lib/reports-service";
import { createAppealAction } from "./actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  motivo: "Contá el motivo de la apelación con al menos 10 caracteres.",
  estado: "La sanción ya no se puede apelar.",
};

type SanctionsPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function SanctionsPage({
  searchParams,
}: SanctionsPageProps) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const teamIds = await getTeamIdsForUser(session.user.id);
  const rows = await getSanctionsForTarget(session.user.id, teamIds);

  return (
    <main className="shell narrow">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/tabla">Tabla</Link>
          <Link href="/notificaciones">Notificaciones</Link>
          <Link href="/cuenta">Mi cuenta</Link>
        </nav>
      </header>

      <p className="eyebrow">Sanciones</p>
      <h1 className="title">Mis sanciones.</h1>
      <p className="lead">
        Una sanción activa puede bloquear jugar, crear partidos o gestionar tu
        equipo. Podés apelar.
      </p>

      {ok ? <p className="success">Apelación enviada.</p> : null}

      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos completar la acción."}
        </p>
      ) : null}

      {rows.length === 0 ? (
        <section className="panel">
          <p className="muted">No tenés sanciones.</p>
        </section>
      ) : (
        rows.map(({ sanction, appeal }) => {
          const active = isSanctionActive(
            sanction.status,
            sanction.startsAt,
            sanction.endsAt,
          );

          return (
            <section key={sanction.id} className="panel">
              <div className="section-head">
                <div>
                  <p className="eyebrow">
                    {sanction.createdAt.toLocaleDateString("es-AR")}
                  </p>
                  <h2>{SANCTION_TYPES[sanction.type] ?? sanction.type}</h2>
                </div>
                <span className="role-pill">
                  {active
                    ? "Activa"
                    : SANCTION_STATUS_LABELS[sanction.status] ??
                      sanction.status}
                </span>
              </div>

              <p className="notice">{sanction.reason}</p>

              <p className="muted">
                Desde {sanction.startsAt.toLocaleDateString("es-AR")}
                {sanction.endsAt
                  ? ` hasta ${sanction.endsAt.toLocaleDateString("es-AR")}`
                  : " sin vencimiento"}
                {sanction.pointsDeducted > 0
                  ? ` · -${sanction.pointsDeducted} puntos (${sanction.format})`
                  : ""}
              </p>

              {appeal ? (
                <p className="muted">
                  Apelación: {appeal.status}
                  {appeal.resolutionNote
                    ? ` · ${appeal.resolutionNote}`
                    : ""}
                </p>
              ) : active ? (
                <form action={createAppealAction} className="form">
                  <input
                    type="hidden"
                    name="sanctionId"
                    value={sanction.id}
                  />
                  <div>
                    <label htmlFor={`appeal-${sanction.id}`}>
                      Motivo de la apelación
                    </label>
                    <textarea
                      id={`appeal-${sanction.id}`}
                      name="reason"
                      rows={3}
                      maxLength={500}
                      required
                    />
                  </div>
                  <button className="button secondary" type="submit">
                    Apelar sanción
                  </button>
                </form>
              ) : null}
            </section>
          );
        })
      )}
    </main>
  );
}
