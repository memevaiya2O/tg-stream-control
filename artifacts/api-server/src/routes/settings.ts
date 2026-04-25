import { Router, type IRouter } from "express";
import { db, settingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { UpdateSettingsBody as UpdateSettingsInput } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";

const router: IRouter = Router();
router.use(requireAuth);

const DEFAULTS = {
  defaultVolume: 100,
  autoJoinScheduled: true,
  allowOtherAdmins: false,
  announceTrack: false,
  muteOnJoin: false,
  language: "en" as const,
};

async function load(sessionKey: string) {
  const rows = await db
    .select()
    .from(settingsTable)
    .where(eq(settingsTable.sessionKey, sessionKey))
    .limit(1);
  return rows[0] ?? null;
}

function serialize(s: typeof settingsTable.$inferSelect | null) {
  if (!s) return DEFAULTS;
  return {
    defaultVolume: s.defaultVolume,
    autoJoinScheduled: s.autoJoinScheduled,
    allowOtherAdmins: s.allowOtherAdmins,
    announceTrack: s.announceTrack,
    muteOnJoin: s.muteOnJoin,
    language: s.language as "en" | "bn",
  };
}

router.get("/settings", async (req, res) => {
  const row = await load(req.sessionKey);
  res.json(serialize(row));
});

router.patch("/settings", async (req, res) => {
  const input = UpdateSettingsInput.parse(req.body);
  const existing = await load(req.sessionKey);
  if (existing) {
    const [row] = await db
      .update(settingsTable)
      .set({ ...input, updatedAt: new Date() })
      .where(eq(settingsTable.sessionKey, req.sessionKey))
      .returning();
    return res.json(serialize(row));
  }
  const [row] = await db
    .insert(settingsTable)
    .values({
      sessionKey: req.sessionKey,
      ...DEFAULTS,
      ...input,
    })
    .returning();
  res.json(serialize(row));
});

export default router;
