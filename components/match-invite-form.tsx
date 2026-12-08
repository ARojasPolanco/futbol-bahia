"use client";

import { useActionState } from "react";
import type { MatchInviteState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type TeamOption = {
  id: string;
  name: string;
  zone: string;
  format: string;
};

type MatchInviteFormProps = {
  action: (
    state: MatchInviteState,
    formData: FormData,
  ) => Promise<MatchInviteState>;
  matchId: string;
  teams: TeamOption[];
};

const initialState: MatchInviteState = {
  error: "",
};

export function MatchInviteForm({
  action,
  matchId,
  teams,
}: MatchInviteFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <label htmlFor="invited-team">Equipo a invitar</label>
        <select id="invited-team" name="invitedTeamId" required>
          <option value="">Elegir equipo</option>
          {teams.map((team) => (
            <option key={team.id} value={team.id}>
              {team.name} · {team.zone} · {team.format}
            </option>
          ))}
        </select>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button secondary" type="submit" disabled={pending}>
        {pending ? "Invitando..." : "Invitar equipo"}
      </button>
    </form>
  );
}
