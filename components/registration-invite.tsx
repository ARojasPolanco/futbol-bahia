"use client";

import { useActionState } from "react";
import type { InviteState } from "@/app/equipo/actions";

type RegistrationInviteProps = {
  action: (state: InviteState, formData: FormData) => Promise<InviteState>;
  teamId: string;
  existingCode: string | null;
};

const initialState: InviteState = {
  error: "",
};

export function RegistrationInvite({
  action,
  teamId,
  existingCode,
}: RegistrationInviteProps) {
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <div className="invite-block">
      {existingCode ? (
        <div className="invite-link">
          <p className="eyebrow">Link de registro activo</p>
          <code>/invitar/{existingCode}</code>
          <p className="hint">
            Compartilo con alguien que todavía no tiene cuenta. Vence en 14
            días.
          </p>
        </div>
      ) : null}

      <form action={formAction} className="form">
        <input type="hidden" name="teamId" value={teamId} />
        <p className="hint">
          Generá un link para que un jugador nuevo se registre y quede en el
          equipo.
        </p>
        {state.error ? (
          <p className="error" role="alert">
            {state.error}
          </p>
        ) : null}
        {state.success ? <p className="success">{state.success}</p> : null}
        <button className="button secondary" type="submit" disabled={pending}>
          {pending ? "Generando..." : "Generar link de registro"}
        </button>
      </form>
    </div>
  );
}
