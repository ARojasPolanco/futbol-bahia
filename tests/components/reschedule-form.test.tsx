import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { RescheduleForm } from "@/components/reschedule-form";

describe("RescheduleForm", () => {
  it("muestra el acuerdo del rival en partidos confirmados", () => {
    render(
      <RescheduleForm
        action={vi.fn()}
        matchId="match-1"
        venues={[{ id: "venue-1", name: "Complejo Norte", zone: "Centro" }]}
        defaultScheduledAt="2026-12-10T20:00"
        defaultVenueId="venue-1"
        defaultCourtLabel="Cancha 1"
        isConfirmed
      />,
    );

    expect(screen.getByLabelText("Nueva fecha y hora")).toHaveValue(
      "2026-12-10T20:00",
    );
    expect(screen.getByLabelText("Cancha")).toHaveValue("venue-1");
    expect(
      screen.getByText(/El rival acordó la reprogramación/i),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Reprogramar partido" }),
    ).toBeInTheDocument();
  });
});
