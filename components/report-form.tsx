"use client";

import { useActionState } from "react";
import type { ReportFormState } from "@/app/reportes/actions";
import { useFormPersistence } from "@/lib/use-form-persistence";
import { REPORT_CATEGORIES } from "@/lib/reports";

type ReportFormProps = {
  action: (
    state: ReportFormState,
    formData: FormData,
  ) => Promise<ReportFormState>;
  targetLabel: string;
  defaultCategory?: string;
  reportedUserId?: string;
  reportedTeamId?: string;
  matchId?: string;
};

const initialState: ReportFormState = {
  error: "",
};

export function ReportForm({
  action,
  targetLabel,
  defaultCategory = "conduct",
  reportedUserId,
  reportedTeamId,
  matchId,
}: ReportFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { formRef, capture } = useFormPersistence(state);

  return (
    <form
      ref={formRef}
      action={formAction}
      onSubmit={capture}
      className="form"
    >
      {reportedUserId ? (
        <input type="hidden" name="reportedUserId" value={reportedUserId} />
      ) : null}
      {reportedTeamId ? (
        <input type="hidden" name="reportedTeamId" value={reportedTeamId} />
      ) : null}
      {matchId ? <input type="hidden" name="matchId" value={matchId} /> : null}

      <p className="notice">Reporte sobre: {targetLabel}</p>

      <div>
        <label htmlFor="report-category">Motivo</label>
        <select
          id="report-category"
          name="category"
          defaultValue={defaultCategory}
          required
        >
          {Object.entries(REPORT_CATEGORIES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="report-reason">Qué pasó</label>
        <textarea
          id="report-reason"
          name="reason"
          rows={5}
          maxLength={1000}
          placeholder="Contá lo que pasó con la mayor precisión posible."
          required
        />
      </div>

      <div>
        <label htmlFor="report-evidence">Evidencia (opcional)</label>
        <input
          id="report-evidence"
          name="evidence"
          type="file"
          accept="image/*"
        />
        <p className="hint">Una captura o foto. Máximo 4 MB.</p>
      </div>

      {state.error ? (
        <p className="error" role="alert">
          {state.error}
        </p>
      ) : null}

      <button className="button primary" type="submit" disabled={pending}>
        {pending ? "Enviando..." : "Enviar reporte"}
      </button>
    </form>
  );
}
