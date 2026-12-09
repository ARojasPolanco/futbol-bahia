"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

type SignInButtonsProps = {
  googleAction: (formData: FormData) => Promise<void>;
  devAction: (formData: FormData) => Promise<void>;
  googleEnabled: boolean;
  devEnabled: boolean;
  next?: string;
};

function SubmitButton({ children }: { children: ReactNode }) {
  const { pending } = useFormStatus();

  return (
    <button className="button primary" type="submit" disabled={pending}>
      {pending ? "Ingresando..." : children}
    </button>
  );
}

export function SignInButtons({
  googleAction,
  devAction,
  googleEnabled,
  devEnabled,
  next,
}: SignInButtonsProps) {
  return (
    <section className="auth-card">
      <p className="eyebrow">Acceso</p>
      <h2>Entrá a Fútbol Bahía</h2>
      <p className="muted">
        Usá tu cuenta de Google. Después elegís tu nombre de usuario.
      </p>

      {googleEnabled ? (
        <form action={googleAction}>
          {next ? <input type="hidden" name="next" value={next} /> : null}
          <SubmitButton>Continuar con Google</SubmitButton>
        </form>
      ) : (
        <p className="notice">
          Google OAuth todavía no está configurado en este entorno.
        </p>
      )}

      {devEnabled ? (
        <div className="dev-login">
          <p className="eyebrow">Solo desarrollo</p>
          <p className="muted">
            Este acceso existe para probar el flujo sin credenciales de Google.
          </p>
          <form action={devAction} className="form compact">
            {next ? <input type="hidden" name="next" value={next} /> : null}
            <label htmlFor="dev-email">Email</label>
            <input
              id="dev-email"
              name="email"
              type="email"
              placeholder="jugador@ejemplo.com"
              required
            />
            <label htmlFor="dev-name">Nombre</label>
            <input
              id="dev-name"
              name="name"
              type="text"
              placeholder="Jugador de prueba"
            />
            <label className="checkbox-label">
              <input type="checkbox" name="acceptTerms" required />
              <span>
                Acepto los <a href="/legal/terminos">términos</a> y la{" "}
                <a href="/legal/privacidad">política de privacidad</a>.
              </span>
            </label>
            <button className="button secondary" type="submit">
              Entrar como prueba
            </button>
          </form>
        </div>
      ) : null}
    </section>
  );
}
