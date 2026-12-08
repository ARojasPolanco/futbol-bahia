"use client";

import { useActionState } from "react";
import type { VenueFormState } from "@/app/canchas/actions";
import { VENUE_FORMAT_OPTIONS } from "@/lib/venue";
import { useFormPersistence } from "@/lib/use-form-persistence";

type VenueFormProps = {
  action: (
    state: VenueFormState,
    formData: FormData,
  ) => Promise<VenueFormState>;
};

const initialState: VenueFormState = {
  error: "",
};

export function VenueForm({ action }: VenueFormProps) {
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
        <label htmlFor="venue-name">Nombre de la cancha</label>
        <input
          id="venue-name"
          name="name"
          type="text"
          placeholder="Complejo Norte"
          maxLength={80}
          required
        />
      </div>

      <div className="form-grid">
        <div>
          <label htmlFor="venue-address">Dirección</label>
          <input
            id="venue-address"
            name="address"
            type="text"
            placeholder="Av. Alem 123"
            required
          />
        </div>
        <div>
          <label htmlFor="venue-zone">Zona</label>
          <input
            id="venue-zone"
            name="zone"
            type="text"
            placeholder="Bahía Blanca centro"
            maxLength={80}
            required
          />
        </div>
      </div>

      <fieldset className="fieldset">
        <legend>Formatos disponibles</legend>
        <div className="checkbox-grid">
          {VENUE_FORMAT_OPTIONS.map((format) => (
            <label key={format} className="checkbox-label">
              <input type="checkbox" name="formats" value={format} />
              {format}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-grid">
        <div>
          <label htmlFor="venue-phone">Teléfono</label>
          <input
            id="venue-phone"
            name="phone"
            type="tel"
            placeholder="291 555 5555"
          />
        </div>
        <div>
          <label htmlFor="venue-price">Precio de referencia</label>
          <input
            id="venue-price"
            name="referencePrice"
            type="number"
            min={0}
            step={1000}
            placeholder="45000"
          />
        </div>
      </div>

      <div>
        <label htmlFor="venue-maps">Link de Google Maps</label>
        <input
          id="venue-maps"
          name="mapsUrl"
          type="url"
          placeholder="https://maps.google.com/..."
        />
      </div>

      <div>
        <label htmlFor="venue-booking">Cómo reservar</label>
        <textarea
          id="venue-booking"
          name="bookingInstructions"
          rows={3}
          placeholder="Llamar al complejo y reservar con seña."
        />
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Guardando..." : "Guardar cancha"}
      </button>
    </form>
  );
}
