import { Router, type IRouter } from "express";
import { db, audioTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import { CreateAudioBody as CreateAudioInput } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";
import { recordActivity } from "../lib/activity";

const router: IRouter = Router();
router.use(requireAuth);

function serialize(a: typeof audioTable.$inferSelect) {
  return {
    id: a.id,
    title: a.title,
    artist: a.artist,
    url: a.url,
    coverUrl: a.coverUrl,
    durationSeconds: a.durationSeconds,
    createdAt: a.createdAt.toISOString(),
  };
}

router.get("/audio", async (req, res) => {
  const rows = await db
    .select()
    .from(audioTable)
    .where(eq(audioTable.sessionKey, req.sessionKey))
    .orderBy(desc(audioTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/audio", async (req, res) => {
  const input = CreateAudioInput.parse(req.body);
  const [row] = await db
    .insert(audioTable)
    .values({
      sessionKey: req.sessionKey,
      title: input.title,
      artist: input.artist ?? null,
      url: input.url,
      coverUrl: input.coverUrl ?? null,
      durationSeconds: input.durationSeconds ?? null,
    })
    .returning();
  await recordActivity(
    req.sessionKey,
    "audio_added",
    `Added "${row.title}" to library`,
  );
  res.status(201).json(serialize(row));
});

router.delete("/audio/:id", async (req, res) => {
  const id = Number(req.params.id);
  const rows = await db
    .select()
    .from(audioTable)
    .where(and(eq(audioTable.id, id), eq(audioTable.sessionKey, req.sessionKey)))
    .limit(1);
  if (!rows.length) return res.status(404).json({ message: "Not found" });
  await db.delete(audioTable).where(eq(audioTable.id, id));
  res.json({ success: true });
});

export default router;
