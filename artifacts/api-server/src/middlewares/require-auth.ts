import type { Request, Response, NextFunction } from "express";
import { db, tgSessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

export async function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const rows = await db
    .select({ id: tgSessionsTable.id })
    .from(tgSessionsTable)
    .where(eq(tgSessionsTable.sessionKey, req.sessionKey))
    .limit(1);
  if (rows.length === 0) {
    res.status(401).json({ message: "Not authenticated" });
    return;
  }
  next();
}
