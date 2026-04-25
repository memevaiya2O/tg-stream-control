import { Router, type IRouter } from "express";
import { db, queueItemsTable, audioTable, streamsTable } from "@workspace/db";
import { eq, and, asc, max } from "drizzle-orm";
import { AddToQueueBody } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";
import { recordActivity } from "../lib/activity";

const router: IRouter = Router();
router.use(requireAuth);

async function ownsStream(sessionKey: string, id: number) {
  const r = await db
    .select({ id: streamsTable.id, title: streamsTable.title })
    .from(streamsTable)
    .where(and(eq(streamsTable.id, id), eq(streamsTable.sessionKey, sessionKey)))
    .limit(1);
  return r[0] ?? null;
}

router.get("/streams/:id/queue", async (req, res) => {
  const id = Number(req.params.id);
  if (!(await ownsStream(req.sessionKey, id)))
    return res.status(404).json({ message: "Not found" });
  const rows = await db
    .select({
      item: queueItemsTable,
      audio: audioTable,
    })
    .from(queueItemsTable)
    .innerJoin(audioTable, eq(audioTable.id, queueItemsTable.audioId))
    .where(eq(queueItemsTable.streamId, id))
    .orderBy(asc(queueItemsTable.position), asc(queueItemsTable.id));
  res.json(
    rows.map(({ item, audio }) => ({
      id: item.id,
      streamId: item.streamId,
      audioId: item.audioId,
      position: item.position,
      audio: {
        id: audio.id,
        title: audio.title,
        artist: audio.artist,
        url: audio.url,
        coverUrl: audio.coverUrl,
        durationSeconds: audio.durationSeconds,
        createdAt: audio.createdAt.toISOString(),
      },
    })),
  );
});

router.post("/streams/:id/queue", async (req, res) => {
  const id = Number(req.params.id);
  const stream = await ownsStream(req.sessionKey, id);
  if (!stream) return res.status(404).json({ message: "Not found" });
  const { audioId } = AddToQueueBody.parse(req.body);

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

  const [posRow] = await db
    .select({ p: max(queueItemsTable.position) })
    .from(queueItemsTable)
    .where(eq(queueItemsTable.streamId, id));
  const position = (posRow?.p ?? -1) + 1;

  const [item] = await db
    .insert(queueItemsTable)
    .values({ streamId: id, audioId, position })
    .returning();
  res.status(201).json({
    id: item.id,
    streamId: item.streamId,
    audioId: item.audioId,
    position: item.position,
    audio: {
      id: audio.id,
      title: audio.title,
      artist: audio.artist,
      url: audio.url,
      coverUrl: audio.coverUrl,
      durationSeconds: audio.durationSeconds,
      createdAt: audio.createdAt.toISOString(),
    },
  });
});

router.delete("/streams/:id/queue/:itemId", async (req, res) => {
  const id = Number(req.params.id);
  const itemId = Number(req.params.itemId);
  if (!(await ownsStream(req.sessionKey, id)))
    return res.status(404).json({ message: "Not found" });
  await db
    .delete(queueItemsTable)
    .where(
      and(eq(queueItemsTable.id, itemId), eq(queueItemsTable.streamId, id)),
    );
  res.json({ success: true });
});

export default router;
