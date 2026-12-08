"use client";

import { useActionState } from "react";
import type { ResultFormState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type ResultFormProps = {
  action: (
    state: ResultFormState,
    formData: FormData,
  ) => Promise<ResultFormState>;
  matchId: string;
  homeTeamName: string;
  awayTeamName: string;
};

const initialState: ResultFormState = {
  error: "",
};

export function ResultForm({
  action,
  matchId,
  homeTeamName,
  awayTeamName,
}: ResultFormProps) {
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

      <div className="score-grid">
        <div>
          <label htmlFor="home-score">{homeTeamName}</label>
          <input
            id="home-score"
            name="homeScore"
            type="number"
            min={0}
            max={99}
            required
          />
        </div>
        <span className="score-separator">-</span>
        <div>
          <label htmlFor="away-score">{awayTeamName}</label>
          <input
            id="away-score"
            name="awayScore"
            type="number"
            min={0}
            max={99}
            required
          />
        </div>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Cargar resultado"}
      </button>
    </form>
  );
}
