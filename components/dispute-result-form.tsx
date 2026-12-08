"use client";

import { useActionState } from "react";
import type { DisputeState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type DisputeResultFormProps = {
  action: (
    state: DisputeState,
    formData: FormData,
  ) => Promise<DisputeState>;
  resultId: string;
};

const initialState: DisputeState = {
  error: "",
};

export function DisputeResultForm({
  action,
  resultId,
}: DisputeResultFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      <input type="hidden" name="resultId" value={resultId} />
      <div>
        <label htmlFor="dispute-reason">Motivo de la disputa</label>
        <textarea
          id="dispute-reason"
          name="reason"
          rows={3}
          maxLength={400}
          placeholder="El resultado no coincide con lo que pasó."
          required
        />
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button secondary" type="submit" disabled={pending}>
        {pending ? "Disputando..." : "Disputar resultado"}
      </button>
    </form>
  );
}
