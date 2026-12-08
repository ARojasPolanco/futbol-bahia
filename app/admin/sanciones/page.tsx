import { isNotNull } from "drizzle-orm";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { db } from "@/db";
import { teams, users } from "@/db/schema";
import { isAdmin } from "@/lib/admin";
import {
  SANCTION_STATUS_LABELS,
  SANCTION_TYPES,
} from "@/lib/sanctions";
import {
  getAdminAppeals,
  getSanctionsForAdmin,
} from "@/lib/sanctions-service";
import { TEAM_FORMATS } from "@/lib/team";
import {
  createSanctionAction,
  resolveAppealAction,
  revokeSanctionAction,
} from "./actions";

export const dynamic = "force-dynamic";

const ERROR_MESSAGES: Record<string, string> = {
  permiso: "No tenés permisos para sancionar.",
  datos: "Completá los datos de la sanción.",
  estado: "La sanción o apelación ya no está activa.",
};

const OK_MESSAGES: Record<string, string> = {
  "1": "Sanción aplicada y notificada.",
  "2": "Sanción revocada.",
  "3": "Apelación resuelta.",
};

type AdminSanctionsPageProps = {
  searchParams: Promise<{ ok?: string; error?: string }>;
};

export default async function AdminSanctionsPage({
  searchParams,
}: AdminSanctionsPageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/");
  }

  if (!isAdmin(session.user.email)) {
    redirect("/");
  }

  const { ok, error } = await searchParams;
  const [sanctionRows, appealRows, userRows, teamRows] = await Promise.all([
    getSanctionsForAdmin(),
    getAdminAppeals(),
    db
      .select({
        id: users.id,
        name: users.name,
        username: users.username,
      })
      .from(users)
      .where(isNotNull(users.username)),
    db.select({ id: teams.id, name: teams.name }).from(teams),
  ]);

  return (
    <main className="shell">
      <header className="topbar">
        <span className="brand">Fútbol Bahía</span>
        <nav className="topbar-nav">
          <Link href="/admin">Panel</Link>
          <Link href="/admin/reportes">Reportes</Link>
          <Link href="/admin/sanciones">Sanciones</Link>
          <Link href="/admin/auditoria">Auditoría</Link>
        </nav>
      </header>

      <p className="eyebrow">Administración</p>
      <h1 className="title">Sanciones.</h1>
      <p className="lead">
        Aplicá advertencias, suspensiones, restricciones, bans o pérdida de
        puntos. Una sanción activa bloquea las acciones que correspondan.
      </p>

      {ok ? <p className="success">{OK_MESSAGES[ok] ?? "Listo."}</p> : null}
      {error ? (
        <p className="error" role="alert">
          {ERROR_MESSAGES[error] ?? "No pudimos completar la acción."}
        </p>
      ) : null}

      <section className="panel">
        <p className="eyebrow">Nueva sanción</p>
        <h2>Aplicar</h2>
        <form action={createSanctionAction} className="form">
          <div>
            <label htmlFor="sanction-type">Tipo</label>
            <select id="sanction-type" name="type" required>
              {Object.entries(SANCTION_TYPES).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sanction-target">Jugador o equipo</label>
            <select id="sanction-target" name="target" required>
              <optgroup label="Jugadores">
                {userRows.map((user) => (
                  <option key={user.id} value={`user:${user.id}`}>
                    {user.name ?? "Jugador"} (@{user.username})
                  </option>
                ))}
              </optgroup>
              <optgroup label="Equipos">
                {teamRows.map((team) => (
                  <option key={team.id} value={`team:${team.id}`}>
                    {team.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div>
            <label htmlFor="sanction-reason">Motivo</label>
            <textarea
              id="sanction-reason"
              name="reason"
              rows={3}
              maxLength={500}
              required
            />
          </div>

          <div>
            <label htmlFor="sanction-ends">Hasta (opcional)</label>
            <input id="sanction-ends" name="endsAt" type="date" />
            <p className="hint">Sin fecha, la sanción no vence.</p>
          </div>

          <div>
            <label htmlFor="sanction-points">
              Puntos a descontar (solo pérdida de puntos)
            </label>
            <input
              id="sanction-points"
              name="pointsDeducted"
              type="number"
              min={0}
              max={99}
              defaultValue={0}
            />
          </div>

          <div>
            <label htmlFor="sanction-format">
              Formato (solo pérdida de puntos)
            </label>
            <select id="sanction-format" name="format" defaultValue="">
              <option value="">Elegir</option>
              {Object.keys(TEAM_FORMATS).map((format) => (
                <option key={format} value={format}>
                  {format}
                </option>
              ))}
            </select>
          </div>

          <button className="button primary" type="submit">
            Aplicar sanción
          </button>
        </form>
      </section>

      <section className="panel">
        <p className="eyebrow">Historial</p>
        <h2>{sanctionRows.length} sanciones</h2>

        {sanctionRows.length === 0 ? (
          <p className="muted">Todavía no hay sanciones.</p>
        ) : (
          <div className="roster-list">
            {sanctionRows.map(({ sanction, targetUser, targetTeam }) => (
              <div key={sanction.id} className="roster-row">
                <div>
                  <strong>
                    {SANCTION_TYPES[sanction.type] ?? sanction.type} ·{" "}
                    {targetUser
                      ? `${targetUser.name ?? "Jugador"} (@${targetUser.username})`
                      : targetTeam?.name ?? "Sin objetivo"}
                  </strong>
                  <span>
                    {sanction.reason}
                    {sanction.pointsDeducted > 0
                      ? ` · -${sanction.pointsDeducted} pts (${sanction.format})`
                      : ""}
                  </span>
                </div>
                <span className="role-pill">
                  {SANCTION_STATUS_LABELS[sanction.status] ??
                    sanction.status}
                </span>
                {sanction.status === "active" ? (
                  <form action={revokeSanctionAction}>
                    <input
                      type="hidden"
                      name="sanctionId"
                      value={sanction.id}
                    />
                    <button className="button tiny danger" type="submit">
                      Revocar
                    </button>
                  </form>
                ) : null}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="panel">
        <p className="eyebrow">Apelaciones</p>
        <h2>{appealRows.length} apelaciones</h2>

        {appealRows.length === 0 ? (
          <p className="muted">No hay apelaciones.</p>
        ) : (
          <div className="roster-list">
            {appealRows.map(({ appeal, sanction, appellant }) => (
              <div key={appeal.id} className="roster-row">
                <div>
                  <strong>
                    {appellant.name ?? "Jugador"} ·{" "}
                    {SANCTION_TYPES[sanction.type] ?? sanction.type}
                  </strong>
                  <span>{appeal.reason}</span>
                  <span>
                    Estado: {appeal.status}
                    {appeal.resolutionNote
                      ? ` · ${appeal.resolutionNote}`
                      : ""}
                  </span>
                </div>
                {appeal.status === "pending" ? (
                  <form action={resolveAppealAction} className="form compact">
                    <input type="hidden" name="appealId" value={appeal.id} />
                    <select name="status" defaultValue="rejected">
                      <option value="accepted">Aceptar</option>
                      <option value="rejected">Rechazar</option>
                    </select>
                    <input
                      name="note"
                      type="text"
                      placeholder="Nota"
                      required
                    />
                    <button className="button tiny" type="submit">
                      Resolver
                    </button>
                  </form>
                ) : (
                  <span className="role-pill">{appeal.status}</span>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
