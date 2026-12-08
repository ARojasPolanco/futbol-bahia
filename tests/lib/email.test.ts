import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildNotificationEmail,
  isEmailConfigured,
  sendEmail,
} from "@/lib/email";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("email", () => {
  it("no envía si faltan credenciales", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_FROM", "");

    expect(isEmailConfigured()).toBe(false);
    expect(
      await sendEmail({
        to: "jugador@test.com",
        subject: "Hola",
        text: "Texto",
        html: "<p>Texto</p>",
      }),
    ).toBe("not_configured");
  });

  it("arma el contenido con título, cuerpo y link", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://futbolbahia.test");
    const content = buildNotificationEmail({
      title: "Recibiste una sanción",
      body: "Motivo de la sanción.",
      link: "/sanciones",
    });

    expect(content.subject).toBe("Recibiste una sanción");
    expect(content.text).toContain("Motivo de la sanción.");
    expect(content.text).toContain(
      "https://futbolbahia.test/sanciones",
    );
    expect(content.html).toContain("Ver en Fútbol Bahía");
  });

  it("envía cuando está configurado", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "Fútbol Bahía <no-reply@test.com>");
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendEmail({
      to: "jugador@test.com",
      subject: "Sanción",
      text: "Texto",
      html: "<p>Texto</p>",
    });

    expect(result).toBe("sent");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://api.resend.com/emails",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("marca fallo si la API responde mal", async () => {
    vi.stubEnv("RESEND_API_KEY", "re_test");
    vi.stubEnv("EMAIL_FROM", "no-reply@test.com");
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

    expect(
      await sendEmail({
        to: "jugador@test.com",
        subject: "Sanción",
        text: "Texto",
        html: "<p>Texto</p>",
      }),
    ).toBe("failed");
  });
});
