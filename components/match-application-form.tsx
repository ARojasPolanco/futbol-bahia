"use client";

import { useActionState } from "react";
import type { ApplicationState } from "@/app/partidos/actions";

type MatchApplicationFormProps = {
  action: (
    state: ApplicationState,
    formData: FormData,
  ) => Promise<ApplicationState>;
  matchId: string;
};

const initialState: ApplicationState = {
  error: "",
};

export function MatchApplicationForm({
  action,
  matchId,
}: MatchApplicationFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="form">
      <input type="hidden" name="matchId" value={matchId} />
      <div>
        <label htmlFor="application-message">Mensaje para el rival</label>
        <textarea
          id="application-message"
          name="message"
          rows={3}
          maxLength={300}
          placeholder="Somos un equipo de F5, nos gustaría jugar."
        />
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Postular mi equipo"}
      </button>
    </form>
  );
}
