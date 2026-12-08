"use client";

import { useActionState } from "react";
import type { ProfileState } from "@/app/cuenta/perfil/actions";
import {
  FOOT_OPTIONS,
  LEVEL_OPTIONS,
  PLAY_FORMAT_OPTIONS,
  POSITION_OPTIONS,
} from "@/lib/profile";
import { useFormPersistence } from "@/lib/use-form-persistence";

type ProfileDefaults = {
  name: string;
  birthdate: string;
  foot: string;
  positions: string[];
  playFormat: string;
  level: string;
  zone: string;
  availability: string;
  bio: string;
  photoUrl: string | null;
  cloudinaryConfigured: boolean;
};

type ProfileFormProps = {
  action: (
    state: ProfileState,
    formData: FormData,
  ) => Promise<ProfileState>;
  defaults: ProfileDefaults;
};

const initialState: ProfileState = {
  error: "",
};

export function ProfileForm({ action, defaults }: ProfileFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form profile-form"
    >
      <div className="form-grid">
        <div>
          <label htmlFor="profile-name">Nombre</label>
          <input
            id="profile-name"
            name="name"
            type="text"
            defaultValue={defaults.name}
            maxLength={80}
            required
          />
        </div>

        <div>
          <label htmlFor="birthdate">Fecha de nacimiento</label>
          <input
            id="birthdate"
            name="birthdate"
            type="date"
            defaultValue={defaults.birthdate}
            required
          />
        </div>

        <div>
          <label htmlFor="foot">Pie hábil</label>
          <select id="foot" name="foot" defaultValue={defaults.foot} required>
            <option value="">Elegir</option>
            {FOOT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="playFormat">Formato</label>
          <select
            id="playFormat"
            name="playFormat"
            defaultValue={defaults.playFormat}
            required
          >
            <option value="">Elegir</option>
            {PLAY_FORMAT_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="level">Nivel</label>
          <select
            id="level"
            name="level"
            defaultValue={defaults.level}
            required
          >
            <option value="">Elegir</option>
            {LEVEL_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="zone">Zona</label>
          <input
            id="zone"
            name="zone"
            type="text"
            defaultValue={defaults.zone}
            placeholder="Bahía Blanca centro"
            maxLength={80}
            required
          />
        </div>
      </div>

      <fieldset className="fieldset">
        <legend>Posiciones preferidas</legend>
        <div className="checkbox-grid">
          {POSITION_OPTIONS.map((position) => (
            <label key={position} className="checkbox-label">
              <input
                type="checkbox"
                name="positions"
                value={position}
                defaultChecked={defaults.positions.includes(position)}
              />
              {position}
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="availability">Disponibilidad</label>
        <input
          id="availability"
          name="availability"
          type="text"
          defaultValue={defaults.availability}
          placeholder="Martes y jueves después de las 20"
          maxLength={200}
          required
        />
      </div>

      <div>
        <label htmlFor="bio">Bio</label>
        <textarea
          id="bio"
          name="bio"
          rows={4}
          defaultValue={defaults.bio}
          maxLength={500}
          placeholder="Contá cómo jugás."
        />
      </div>

      <div>
        <label htmlFor="photo">Foto de perfil</label>
        <input id="photo" name="photo" type="file" accept="image/*" />
        {defaults.photoUrl ? (
          <p className="hint">
            Ya tenés una foto cargada. Si subís otra, se reemplaza.
          </p>
        ) : null}
        {!defaults.cloudinaryConfigured ? (
          <p className="notice">
            Cloudinary no está configurado en este entorno. Podés guardar el
            perfil sin foto.
          </p>
        ) : null}
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Guardando..." : "Guardar perfil"}
      </button>
    </form>
  );
}
