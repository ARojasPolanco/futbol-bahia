"use client";

import { useActionState } from "react";
import type { ResultFormState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type PlayerOption = {
  id: string;
  name: string;
};

type ResultFormProps = {
  action: (
    state: ResultFormState,
    formData: FormData,
  ) => Promise<ResultFormState>;
  matchId: string;
  homeTeamName: string;
  awayTeamName: string;
  homePlayers: PlayerOption[];
  awayPlayers: PlayerOption[];
};

const initialState: ResultFormState = {
  error: "",
};

export function ResultForm({
  action,
  matchId,
  homeTeamName,
  awayTeamName,
  homePlayers,
  awayPlayers,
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

      <fieldset className="fieldset">
        <legend>Goleadores de {homeTeamName}</legend>
        <p className="hint">
          Marcá quién jugó y cargá sus goles. Dejá 0 si no sabés quién hizo los
          goles.
        </p>
        <div className="goal-grid">
          {homePlayers.map((player) => (
            <div key={player.id} className="goal-row">
              <label className="goal-player">
                <input
                  type="checkbox"
                  name={`homePlayed:${player.id}`}
                  defaultChecked
                />
                <span>{player.name}</span>
              </label>
              <input
                type="number"
                name={`homeGoal:${player.id}`}
                aria-label={`Goles de ${player.name}`}
                min={0}
                max={99}
                defaultValue={0}
              />
            </div>
          ))}
        </div>
        <label className="goal-row own-goal">
          <span>Autogoles de {homeTeamName} (suman a {awayTeamName})</span>
          <input
            type="number"
            name="homeOwnGoals"
            min={0}
            max={99}
            defaultValue={0}
          />
        </label>
      </fieldset>

      <fieldset className="fieldset">
        <legend>Goleadores de {awayTeamName}</legend>
        <p className="hint">
          Marcá quién jugó y cargá sus goles. Dejá 0 si no sabés quién hizo los
          goles.
        </p>
        <div className="goal-grid">
          {awayPlayers.map((player) => (
            <div key={player.id} className="goal-row">
              <label className="goal-player">
                <input
                  type="checkbox"
                  name={`awayPlayed:${player.id}`}
                  defaultChecked
                />
                <span>{player.name}</span>
              </label>
              <input
                type="number"
                name={`awayGoal:${player.id}`}
                aria-label={`Goles de ${player.name}`}
                min={0}
                max={99}
                defaultValue={0}
              />
            </div>
          ))}
        </div>
        <label className="goal-row own-goal">
          <span>Autogoles de {awayTeamName} (suman a {homeTeamName})</span>
          <input
            type="number"
            name="awayOwnGoals"
            min={0}
            max={99}
            defaultValue={0}
          />
        </label>
      </fieldset>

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
