"use client";

import { useActionState } from "react";
import type { RescheduleState } from "@/app/partidos/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";

type VenueOption = {
  id: string;
  name: string;
  zone: string;
};

type RescheduleFormProps = {
  action: (
    state: RescheduleState,
    formData: FormData,
  ) => Promise<RescheduleState>;
  matchId: string;
  venues: VenueOption[];
  defaultScheduledAt: string;
  defaultVenueId: string;
  defaultCourtLabel: string;
  isConfirmed: boolean;
};

const initialState: RescheduleState = {
  error: "",
};

export function RescheduleForm({
  action,
  matchId,
  venues,
  defaultScheduledAt,
  defaultVenueId,
  defaultCourtLabel,
  isConfirmed,
}: RescheduleFormProps) {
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

      <div className="form-grid">
        <div>
          <label htmlFor="reschedule-date">Nueva fecha y hora</label>
          <input
            id="reschedule-date"
            name="scheduledAt"
            type="datetime-local"
            defaultValue={defaultScheduledAt}
            required
          />
        </div>

        <div>
          <label htmlFor="reschedule-venue">Cancha</label>
          <select
            id="reschedule-venue"
            name="venueId"
            defaultValue={defaultVenueId}
            required
          >
            {venues.map((venue) => (
              <option key={venue.id} value={venue.id}>
                {venue.name} · {venue.zone}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reschedule-court">Cancha / turno</label>
        <input
          id="reschedule-court"
          name="courtLabel"
          type="text"
          defaultValue={defaultCourtLabel}
          maxLength={40}
        />
      </div>

      {isConfirmed ? (
        <label className="checkbox-label">
          <input type="checkbox" name="opponentAgreed" required />
          El rival acordó la reprogramación.
        </label>
      ) : null}

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      {state.success ? <p className="success">{state.success}</p> : null}

      <button className="button secondary" type="submit" disabled={pending}>
        {pending ? "Reprogramando..." : "Reprogramar partido"}
      </button>
    </form>
  );
}
