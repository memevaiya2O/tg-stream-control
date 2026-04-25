import { Router, type IRouter } from "express";
import { db, activityTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { ListActivityQueryParams as ListActivityParams } from "@workspace/api-zod";
import { requireAuth } from "../middlewares/require-auth";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/activity", async (req, res) => {
  const { limit } = ListActivityParams.parse(req.query);
  const rows = await db
    .select()
    .from(activityTable)
    .where(eq(activityTable.sessionKey, req.sessionKey))
    .orderBy(desc(activityTable.createdAt))
    .limit(Number(limit ?? 50));
  res.json(
    rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      message: r.message,
      chatTitle: r.chatTitle,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

export default router;
