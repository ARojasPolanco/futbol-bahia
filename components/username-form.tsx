"use client";

import { useActionState } from "react";
import type { UsernameState } from "@/app/onboarding/username/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type UsernameFormProps = {
  action: (
    state: UsernameState,
    formData: FormData,
  ) => Promise<UsernameState>;
  next?: string;
};

const initialState: UsernameState = {
  error: "",
};

export function UsernameForm({ action, next }: UsernameFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      {next ? <input type="hidden" name="next" value={next} /> : null}
      <label htmlFor="username">Nombre de usuario</label>
      <div className="input-row">
        <span aria-hidden="true">@</span>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          minLength={3}
          maxLength={20}
          pattern="[a-z0-9_]+"
          placeholder="tu_nombre"
          required
        />
      </div>
      <p className="hint">
        De 3 a 20 caracteres. Letras minúsculas, números y guión bajo.
      </p>

      <label htmlFor="hashtag">Hashtag (opcional)</label>
      <div className="input-row">
        <span aria-hidden="true">#</span>
        <input
          id="hashtag"
          name="hashtag"
          type="text"
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          minLength={4}
          maxLength={4}
          pattern="[A-Za-z0-9]{4}"
          placeholder="FUTB"
        />
      </div>
      <p className="hint">
        Si lo dejás vacío, usamos <strong>#FUTB</strong>.
      </p>

      <label className="checkbox-label">
        <input type="checkbox" name="acceptTerms" required />
        <span>
          Acepto los <a href="/legal/terminos">términos</a> y la{" "}
          <a href="/legal/privacidad">política de privacidad</a>. Confirmo que
          tengo 18 años o más.
        </span>
      </label>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Guardando..." : "Guardar usuario"}
      </button>
    </form>
  );
}
