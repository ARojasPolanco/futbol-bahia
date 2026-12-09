import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (
  error,
  request,
  context,
) => {
  const message = error instanceof Error ? error.message : String(error);
  const digest =
    typeof error === "object" && error !== null && "digest" in error
      ? String(error.digest)
      : null;
  const payload = {
    level: "error",
    event: "request.error",
    message,
    digest,
    path: request.path,
    method: request.method,
    context,
    timestamp: new Date().toISOString(),
  };

  console.error(JSON.stringify(payload));

  const webhook = process.env.MONITORING_WEBHOOK_URL;

  if (!webhook) {
    return;
  }

  try {
    await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch (reportError) {
    console.error(
      JSON.stringify({
        level: "warn",
        event: "monitoring.webhook_failed",
        error:
          reportError instanceof Error
            ? reportError.message
            : String(reportError),
      }),
    );
  }
};
