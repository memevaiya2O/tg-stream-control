import { Router, type IRouter } from "express";
import { db, streamsTable } from "@workspace/db";
import { eq, and, desc } from "drizzle-orm";
import {
  CreateStreamBody as CreateStreamInput,
  UpdateStreamBody as UpdateStreamInput,
  ListStreamsQueryParams as ListStreamsParams,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";
import { serializeStream } from "../lib/serializers";
import { recordActivity } from "../lib/activity";

const router: IRouter = Router();

router.use(requireAuth);

router.get("/streams", async (req, res) => {
  const { status } = ListStreamsParams.parse(req.query);
  const conditions = [eq(streamsTable.sessionKey, req.sessionKey)];
  if (status && status !== "all") {
    conditions.push(eq(streamsTable.status, status));
  }
  const rows = await db
    .select()
    .from(streamsTable)
    .where(and(...conditions))
    .orderBy(desc(streamsTable.createdAt));
  res.json(rows.map(serializeStream));
});

router.get("/streams/live", async (req, res) => {
  const rows = await db
    .select()
    .from(streamsTable)
    .where(
      and(
        eq(streamsTable.sessionKey, req.sessionKey),
        eq(streamsTable.status, "live"),
      ),
    )
    .orderBy(desc(streamsTable.startedAt));
  res.json(rows.map(serializeStream));
});

router.get("/streams/upcoming", async (req, res) => {
  const rows = await db
    .select()
    .from(streamsTable)
    .where(
      and(
        eq(streamsTable.sessionKey, req.sessionKey),
        eq(streamsTable.status, "scheduled"),
      ),
    )
    .orderBy(streamsTable.scheduledAt);
  res.json(rows.map(serializeStream));
});

router.post("/streams", async (req, res) => {
  const input = CreateStreamInput.parse(req.body);
  const [row] = await db
    .insert(streamsTable)
    .values({
      sessionKey: req.sessionKey,
      chatId: input.chatId,
      chatTitle: input.chatTitle,
      chatPhotoUrl: input.chatPhotoUrl ?? null,
      title: input.title,
      description: input.description ?? null,
      scheduledAt: input.scheduledAt ?? null,
      autoStart: input.autoStart ?? false,
      loopQueue: input.loopQueue ?? true,
      status: "scheduled",
    })
    .returning();
  await recordActivity(
    req.sessionKey,
    "stream_created",
    `Created stream "${row.title}"`,
    row.chatTitle,
  );
  res.status(201).json(serializeStream(row));
});

async function loadStream(sessionKey: string, id: number) {
  const rows = await db
    .select()
    .from(streamsTable)
    .where(
      and(eq(streamsTable.sessionKey, sessionKey), eq(streamsTable.id, id)),
    )
    .limit(1);
  return rows[0] ?? null;
}

router.get("/streams/:id", async (req, res) => {
  const id = Number(req.params.id);
  const row = await loadStream(req.sessionKey, id);
  if (!row) return res.status(404).json({ message: "Not found" });
  res.json(serializeStream(row));
});

router.patch("/streams/:id", async (req, res) => {
  const id = Number(req.params.id);
  const input = UpdateStreamInput.parse(req.body);
  const existing = await loadStream(req.sessionKey, id);
  if (!existing) return res.status(404).json({ message: "Not found" });
  const [row] = await db
    .update(streamsTable)
    .set({
      title: input.title ?? existing.title,
      description:
        input.description === undefined ? existing.description : input.description,
      scheduledAt:
        input.scheduledAt === undefined
          ? existing.scheduledAt
          : input.scheduledAt,
      autoStart: input.autoStart ?? existing.autoStart,
      loopQueue: input.loopQueue ?? existing.loopQueue,
      updatedAt: new Date(),
    })
    .where(eq(streamsTable.id, id))
    .returning();
  res.json(serializeStream(row));
});

router.delete("/streams/:id", async (req, res) => {
  const id = Number(req.params.id);
  const existing = await loadStream(req.sessionKey, id);
  if (!existing) return res.status(404).json({ message: "Not found" });
  await db.delete(streamsTable).where(eq(streamsTable.id, id));
  await recordActivity(
    req.sessionKey,
    "stream_deleted",
    `Deleted stream "${existing.title}"`,
    existing.chatTitle,
  );
  res.json({ success: true });
});

async function patchAndReturn(
  req: any,
  res: any,
  changes: Partial<typeof streamsTable.$inferInsert>,
  activityKind?: string,
  activityMsg?: (s: typeof streamsTable.$inferSelect) => string,
) {
  const id = Number(req.params.id);
  const existing = await loadStream(req.sessionKey, id);
  if (!existing) return res.status(404).json({ message: "Not found" });
  const [row] = await db
    .update(streamsTable)
    .set({ ...changes, updatedAt: new Date() })
    .where(eq(streamsTable.id, id))
    .returning();
  if (activityKind && activityMsg) {
    await recordActivity(
      req.sessionKey,
      activityKind,
      activityMsg(row),
      row.chatTitle,
    );
  }
  res.json(serializeStream(row));
}

router.post("/streams/:id/start", (req, res) =>
  patchAndReturn(
    req,
    res,
    { status: "live", startedAt: new Date(), playbackState: "idle" },
    "stream_started",
    (s) => `Started live stream "${s.title}"`,
  ),
);

router.post("/streams/:id/end", (req, res) =>
  patchAndReturn(
    req,
    res,
    {
      status: "ended",
      endedAt: new Date(),
      playbackState: "idle",
      currentAudioId: null,
    },
    "stream_ended",
    (s) => `Ended stream "${s.title}"`,
  ),
);

router.post("/streams/:id/mute", (req, res) =>
  patchAndReturn(req, res, { muted: true }, "stream_muted", (s) => `Muted "${s.title}"`),
);

router.post("/streams/:id/unmute", (req, res) =>
  patchAndReturn(req, res, { muted: false }, "stream_unmuted", (s) => `Unmuted "${s.title}"`),
);

export default router;
