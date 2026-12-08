export type EmailResult = "sent" | "not_configured" | "failed";

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export function absoluteAppUrl(path: string) {
  const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  return `${base.replace(/\/$/, "")}${path.startsWith("/") ? path : `/${path}`}`;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function buildNotificationEmail(input: {
  title: string;
  body: string;
  link?: string | null;
}) {
  const link = input.link ? absoluteAppUrl(input.link) : null;
  const text = [
    input.title,
    "",
    input.body,
    ...(link ? ["", `Ver en Fútbol Bahía: ${link}`] : []),
  ].join("\n");
  const html = `
    <div style="font-family: system-ui, sans-serif; color: #0b1712; background: #f5f7f2; padding: 24px;">
      <div style="max-width: 560px; margin: 0 auto; background: #ffffff; border-radius: 16px; padding: 24px; border: 1px solid #dfe6da;">
        <p style="margin: 0 0 8px; font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #4c7a2f;">Fútbol Bahía</p>
        <h1 style="margin: 0 0 12px; font-size: 24px;">${escapeHtml(input.title)}</h1>
        <p style="margin: 0 0 20px; line-height: 1.5;">${escapeHtml(input.body)}</p>
        ${
          link
            ? `<p style="margin: 0;"><a href="${link}" style="display: inline-block; padding: 10px 18px; background: #b8f36b; color: #0b1712; border-radius: 999px; font-weight: 700; text-decoration: none;">Ver en Fútbol Bahía</a></p>`
            : ""
        }
      </div>
    </div>
  `.trim();

  return { subject: input.title, text, html };
}

export async function sendEmail(input: {
  to: string;
  subject: string;
  text: string;
  html: string;
}): Promise<EmailResult> {
  if (!isEmailConfigured()) {
    return "not_configured";
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.EMAIL_FROM,
        to: [input.to],
        subject: input.subject,
        text: input.text,
        html: input.html,
      }),
    });

    return response.ok ? "sent" : "failed";
  } catch {
    return "failed";
  }
}
