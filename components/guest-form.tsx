"use client";

import { useActionState } from "react";
import type { GuestState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type GuestFormProps = {
  action: (state: GuestState, formData: FormData) => Promise<GuestState>;
  matchId: string;
};

const initialState: GuestState = {
  error: "",
};

export function GuestForm({ action, matchId }: GuestFormProps) {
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
        <label htmlFor="guest-name">Nombre del invitado</label>
        <input
          id="guest-name"
          name="name"
          type="text"
          maxLength={80}
          placeholder="Nombre y apellido"
          required
        />
        <p className="hint">
          Máximo 3 invitados por partido. No necesitan cuenta.
        </p>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button secondary" type="submit" disabled={pending}>
        {pending ? "Agregando..." : "Agregar invitado"}
      </button>
    </form>
  );
}
