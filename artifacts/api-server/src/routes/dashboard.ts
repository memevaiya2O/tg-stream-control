import { Router, type IRouter } from "express";
import { db, streamsTable, audioTable } from "@workspace/db";
import { eq, and, sql } from "drizzle-orm";
import { requireAuth } from "../middlewares/require-auth";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/dashboard/stats", async (req, res) => {
  const [{ liveNow }] = await db
    .select({ liveNow: sql<number>`count(*)::int` })
    .from(streamsTable)
    .where(
      and(
        eq(streamsTable.sessionKey, req.sessionKey),
        eq(streamsTable.status, "live"),
      ),
    );
  const [{ scheduledCount }] = await db
    .select({ scheduledCount: sql<number>`count(*)::int` })
    .from(streamsTable)
    .where(
      and(
        eq(streamsTable.sessionKey, req.sessionKey),
        eq(streamsTable.status, "scheduled"),
      ),
    );
  const [{ audioCount }] = await db
    .select({ audioCount: sql<number>`count(*)::int` })
    .from(audioTable)
    .where(eq(audioTable.sessionKey, req.sessionKey));
  const [{ totalMin }] = await db
    .select({
      totalMin: sql<number>`coalesce(sum(extract(epoch from (coalesce(${streamsTable.endedAt}, now()) - ${streamsTable.startedAt})) / 60), 0)::int`,
    })
    .from(streamsTable)
    .where(
      and(
        eq(streamsTable.sessionKey, req.sessionKey),
        sql`${streamsTable.startedAt} is not null`,
      ),
    );

  res.json({
    liveNow,
    scheduledCount,
    audioCount,
    totalListenedMinutes: totalMin,
  });
});

export default router;
