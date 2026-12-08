"use client";

import { useActionState } from "react";
import type { InviteState } from "@/app/equipo/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type InvitePlayerFormProps = {
  action: (state: InviteState, formData: FormData) => Promise<InviteState>;
  teamId: string;
};

const initialState: InviteState = {
  error: "",
};

export function InvitePlayerForm({
  action,
  teamId,
}: InvitePlayerFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      <input type="hidden" name="teamId" value={teamId} />

      <div>
        <label htmlFor="invite-query">Buscar jugador</label>
        <div className="input-row">
          <span aria-hidden="true">@</span>
          <input
            id="invite-query"
            name="query"
            type="text"
            placeholder="nombre#FUTB"
            autoComplete="off"
            required
          />
        </div>
        <p className="hint">
          Buscá por <strong>nombre#hashtag</strong> y enviá la invitación.
        </p>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Invitar jugador"}
      </button>
    </form>
  );
}
