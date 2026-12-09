import { db } from "@/db";
import { analyticsEvents } from "@/db/schema";

export async function trackEvent(input: {
  name: string;
  userId?: string | null;
  metadata?: Record<string, unknown>;
}) {
  try {
    await db.insert(analyticsEvents).values({
      name: input.name,
      userId: input.userId ?? null,
      metadata: input.metadata ?? null,
    });
  } catch (error) {
    console.error(
      JSON.stringify({
        level: "warn",
        event: "analytics.write_failed",
        name: input.name,
        error: error instanceof Error ? error.message : String(error),
      }),
    );
  }
}
