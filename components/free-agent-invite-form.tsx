"use client";

import { useActionState } from "react";
import type { FreeAgentInviteState } from "@/app/partidos/actions";

type FreeAgentOption = {
  id: string;
  name: string;
  username: string;
  hashtag: string | null;
  positions: string[];
};

type FreeAgentInviteFormProps = {
  action: (
    state: FreeAgentInviteState,
    formData: FormData,
  ) => Promise<FreeAgentInviteState>;
  matchId: string;
  freeAgents: FreeAgentOption[];
};

const initialState: FreeAgentInviteState = {
  error: "",
};

export function FreeAgentInviteForm({
  action,
  matchId,
  freeAgents,
}: FreeAgentInviteFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="form">
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <label htmlFor="free-agent">Jugador libre</label>
        <select id="free-agent" name="userId" required>
          <option value="">Elegir jugador</option>
          {freeAgents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.name} · @{agent.username}#
              {agent.hashtag ?? "FUTB"} ·{" "}
              {agent.positions.join(", ") || "Sin posición"}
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
        {pending ? "Invitando..." : "Invitar jugador libre"}
      </button>
    </form>
  );
}
