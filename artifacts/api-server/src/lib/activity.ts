import { db, activityTable } from "@workspace/db";

export async function recordActivity(
  sessionKey: string,
  kind: string,
  message: string,
  chatTitle?: string | null,
): Promise<void> {
  await db.insert(activityTable).values({
    sessionKey,
    kind,
    message,
    chatTitle: chatTitle ?? null,
  });
}
