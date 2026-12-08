"use client";

import { useActionState } from "react";
import type { MatchFormState } from "@/app/partidos/actions";
import {
  MATCH_GENDERS,
  MATCH_LEVELS,
} from "@/lib/match";
import { TEAM_FORMATS } from "@/lib/team";
import { useFormPersistence } from "@/lib/use-form-persistence";

type VenueOption = {
  id: string;
  name: string;
  zone: string;
  formats: string[];
  referencePrice: number | null;
};

type MatchFormProps = {
  action: (
    state: MatchFormState,
    formData: FormData,
  ) => Promise<MatchFormState>;
  venues: VenueOption[];
  defaultFormat: string;
  allowedFormats: string[];
};

const initialState: MatchFormState = {
  error: "",
};

export function MatchForm({
  action,
  venues,
  defaultFormat,
  allowedFormats,
}: MatchFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);
  const formatOptions = Object.entries(TEAM_FORMATS).filter(([format]) =>
    allowedFormats.includes(format),
  );
  const initialFormat = allowedFormats.includes(defaultFormat)
    ? defaultFormat
    : allowedFormats[0] ?? "";

  return (
    <form ref={formRef} action={formAction} onSubmit={capture} className="form">
      <div className="form-grid">
        <div>
          <label htmlFor="match-venue">Cancha</label>
          <select id="match-venue" name="venueId" required>
            <option value="">Elegir</option>
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name} · {venue.zone}
                {venue.referencePrice
                  ? ` · $${venue.referencePrice.toLocaleString("es-AR")}`
                  : ""}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="match-format">Formato</label>
          <select
            id="match-format"
            name="format"
            defaultValue={initialFormat}
            required
          >
            <option value="">Elegir</option>
            {formatOptions.map(([format, limits]) => (
              <option key={format} value={format}>
                {format} · {limits.min} a {limits.max}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="match-date">Fecha y hora</label>
          <input
            id="match-date"
            name="scheduledAt"
            type="datetime-local"
            required
          />
        </div>

        <div>
          <label htmlFor="match-court">Cancha / turno</label>
          <input
            id="match-court"
            name="courtLabel"
            type="text"
            placeholder="Cancha 3"
            maxLength={40}
          />
        </div>
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="match-price">Precio por equipo</label>
          <input
            id="match-price"
            name="pricePerTeam"
            type="number"
            min={0}
            step={1000}
            placeholder="45000"
            required
          />
        </div>

        <div>
          <label htmlFor="match-level">Nivel</label>
          <select
            id="match-level"
            name="level"
            defaultValue="intermedio"
            required
          >
            {MATCH_LEVELS.map((level) => (
              <option key={level} value={level}>
                {level}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="match-gender">Categoría</label>
        <select id="match-gender" name="gender" defaultValue="mixto" required>
          {MATCH_GENDERS.map((gender) => (
            <option key={gender} value={gender}>
              {gender}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="match-notes">Notas</label>
        <textarea
          id="match-notes"
          name="notes"
          rows={3}
          maxLength={500}
          placeholder="Condiciones, seña, puntualidad."
        />
      </div>

      <label className="checkbox-label">
        <input type="checkbox" name="bookingDeclared" required />
        Declaro que reservé el turno con el complejo.
      </label>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Publicando..." : "Publicar partido"}
      </button>
    </form>
  );
}
