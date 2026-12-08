"use client";

import { useActionState } from "react";
import type { TeamFormState } from "@/app/equipo/actions";
import { TEAM_FORMATS } from "@/lib/team";
import { useFormPersistence } from "@/lib/use-form-persistence";

type TeamDefaults = {
  teamId?: string;
  name: string;
  format: string;
  formats: string[];
  zone: string;
  logoUrl: string | null;
  cloudinaryConfigured: boolean;
};

type TeamFormProps = {
  action: (
    state: TeamFormState,
    formData: FormData,
  ) => Promise<TeamFormState>;
  defaults: TeamDefaults;
  submitLabel: string;
};

const initialState: TeamFormState = {
  error: "",
};

export function TeamForm({ action, defaults, submitLabel }: TeamFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      {defaults.teamId ? (
        <input type="hidden" name="teamId" value={defaults.teamId} />
      ) : null}

      <div>
        <label htmlFor="team-name">Nombre del equipo</label>
        <input
          id="team-name"
          name="name"
          type="text"
          defaultValue={defaults.name}
          maxLength={50}
          placeholder="Bahía FC"
          required
        />
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="team-format">Formato</label>
          <select
            id="team-format"
            name="format"
            defaultValue={defaults.format}
            required
          >
            <option value="">Elegir</option>
            {Object.entries(TEAM_FORMATS).map(([format, limits]) => (
              <option key={format} value={format}>
                {format} · {limits.min} a {limits.max} jugadores
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="team-zone">Zona</label>
          <input
            id="team-zone"
            name="zone"
            type="text"
            defaultValue={defaults.zone}
            maxLength={80}
            placeholder="Bahía Blanca centro"
            required
          />
        </div>
      </div>

      <fieldset className="fieldset">
        <legend>Formatos en los que compite</legend>
        <div className="checkbox-grid">
          {Object.keys(TEAM_FORMATS).map((format) => (
            <label key={format} className="checkbox-label">
              <input
                type="checkbox"
                name="formats"
                value={format}
                defaultChecked={defaults.formats.includes(format)}
              />
              {format}
            </label>
          ))}
        </div>
        <p className="hint">
          El formato principal se agrega automáticamente. Podés competir en
          varios formatos con el mismo plantel.
        </p>
      </fieldset>

      <div>
        <label htmlFor="team-logo">Logo del equipo</label>
        <input id="team-logo" name="logo" type="file" accept="image/*" />
        {defaults.logoUrl ? (
          <p className="hint">
            Ya tenés un logo cargado. Si subís otro, se reemplaza.
          </p>
        ) : null}
        {!defaults.cloudinaryConfigured ? (
          <p className="notice">
            Cloudinary no está configurado en este entorno. Podés crear el
            equipo sin logo.
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Guardando..." : submitLabel}
      </button>
    </form>
  );
}
