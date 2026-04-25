import { Router, type IRouter } from "express";
import { Api } from "telegram";
import { requireAuth } from "../middlewares/require-auth";
import { getAuthedClient } from "../lib/telegram";
import { logger } from "../lib/logger";

const router: IRouter = Router();
router.use(requireAuth);

router.get("/chats", async (req, res) => {
  try {
    const client = await getAuthedClient(req.sessionKey);
    if (!client) return res.status(401).json({ message: "Telegram session expired" });

    const result: any = await client.invoke(
      new Api.messages.GetDialogs({
        offsetDate: 0,
        offsetId: 0,
        offsetPeer: new Api.InputPeerEmpty(),
        limit: 200,
        hash: 0 as any,
        excludePinned: false,
        folderId: 0,
      }),
    );

    const out: any[] = [];
    for (const chat of result.chats ?? []) {
      const className: string = chat.className;
      let kind: "channel" | "group" | "supergroup" | null = null;
      if (className === "Channel") {
        kind = chat.megagroup ? "supergroup" : "channel";
      } else if (className === "Chat") {
        kind = "group";
      } else {
        continue;
      }
      const id = chat.id?.toString();
      if (!id) continue;
      out.push({
        id,
        title: chat.title ?? "(unnamed)",
        kind,
        membersCount: chat.participantsCount ?? null,
        photoUrl: null,
      });
    }
    res.json(out);
  } catch (err: any) {
    logger.error({ err: err?.message ?? err }, "list chats failed");
    res.status(500).json({ message: err?.message ?? "Failed to load chats" });
  }
});

export default router;
