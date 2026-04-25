import { Router, type IRouter } from "express";
import { db, streamsTable, audioTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { PlayAudioBody, SetStreamVolumeBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";
import { serializeStream } from "../lib/serializers";
import { recordActivity } from "../lib/activity";

const router: IRouter = Router();
router.use(requireAuth);

async function loadStream(sessionKey: string, id: number) {
  const r = await db
    .select()
    .from(streamsTable)
    .where(and(eq(streamsTable.id, id), eq(streamsTable.sessionKey, sessionKey)))
    .limit(1);
  return r[0] ?? null;
}

router.post("/streams/:id/play", async (req, res) => {
  const id = Number(req.params.id);
  const stream = await loadStream(req.sessionKey, id);
  if (!stream) return res.status(404).json({ message: "Not found" });
  const { audioId } = PlayAudioBody.parse(req.body);
  const audioRows = await db
    .select()
    .from(audioTable)
    .where(
      and(eq(audioTable.id, audioId), eq(audioTable.sessionKey, req.sessionKey)),
    )
    .limit(1);
  if (!audioRows.length)
    return res.status(404).json({ message: "Audio not found" });
  const audio = audioRows[0];
  const [row] = await db
    .update(streamsTable)
    .set({ playbackState: "playing", currentAudioId: audioId, updatedAt: new Date() })
    .where(eq(streamsTable.id, id))
    .returning();
  await recordActivity(
    req.sessionKey,
    "playback_play",
    `Playing "${audio.title}" on "${stream.title}"`,
    stream.chatTitle,
  );
  res.json(serializeStream(row));
});

async function setState(req: any, res: any, state: "paused" | "playing" | "idle", kind: string, msg: string) {
  const id = Number(req.params.id);
  const stream = await loadStream(req.sessionKey, id);
  if (!stream) return res.status(404).json({ message: "Not found" });
  const updates: any = { playbackState: state, updatedAt: new Date() };
  if (state === "idle") updates.currentAudioId = null;
  const [row] = await db
    .update(streamsTable)
    .set(updates)
    .where(eq(streamsTable.id, id))
    .returning();
  await recordActivity(req.sessionKey, kind, msg.replace("{title}", stream.title), stream.chatTitle);
  res.json(serializeStream(row));
}

router.post("/streams/:id/pause", (req, res) =>
  setState(req, res, "paused", "playback_pause", `Paused playback on "{title}"`),
);
router.post("/streams/:id/resume", (req, res) =>
  setState(req, res, "playing", "playback_resume", `Resumed playback on "{title}"`),
);
router.post("/streams/:id/skip", (req, res) =>
  setState(req, res, "playing", "playback_skip", `Skipped track on "{title}"`),
);
router.post("/streams/:id/stop", (req, res) =>
  setState(req, res, "idle", "playback_stop", `Stopped playback on "{title}"`),
);

router.post("/streams/:id/volume", async (req, res) => {
  const id = Number(req.params.id);
  const stream = await loadStream(req.sessionKey, id);
  if (!stream) return res.status(404).json({ message: "Not found" });
  const { volume } = SetStreamVolumeBody.parse(req.body);
  const [row] = await db
    .update(streamsTable)
    .set({ volume, updatedAt: new Date() })
    .where(eq(streamsTable.id, id))
    .returning();
  res.json(serializeStream(row));
});

export default router;
