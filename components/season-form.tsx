"use client";

import { useActionState } from "react";
import type { SeasonFormState } from "@/app/admin/temporada/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type SeasonFormProps = {
  action: (
    state: SeasonFormState,
    formData: FormData,
  ) => Promise<SeasonFormState>;
};

const initialState: SeasonFormState = {
  error: "",
};

export function SeasonForm({ action }: SeasonFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      <div>
        <label htmlFor="season-name">Nombre de la temporada</label>
        <input
          id="season-name"
          name="name"
          type="text"
          placeholder="Temporada Bahía 2026"
          maxLength={80}
          required
        />
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="season-start">Inicio</label>
          <input id="season-start" name="startsAt" type="date" required />
        </div>
        <div>
          <label htmlFor="season-end">Cierre</label>
          <input id="season-end" name="endsAt" type="date" required />
        </div>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Creando..." : "Crear temporada"}
      </button>
    </form>
  );
}
