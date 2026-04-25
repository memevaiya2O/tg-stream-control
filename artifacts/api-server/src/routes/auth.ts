import { Router, type IRouter } from "express";
import { Api as TgApi } from "telegram";
import bigInt from "big-integer";
import {
  SendCodeBody,
  VerifyCodeBody,
  VerifyPasswordBody,
  GetMeResponse as MeResponse,
  SendCodeResponse,
  VerifyCodeResponse,
  VerifyPasswordResponse,
} from "@workspace/api-zod";
import {
  getOrCreatePendingClient,
  consumePendingClient,
  persistAuthedClient,
  logoutSession,
  getMe,
  computeCheck,
  Api,
} from "../lib/telegram";
import { logger } from "../lib/logger";

const router: IRouter = Router();

router.get("/auth/me", async (req, res) => {
  const me = await getMe(req.sessionKey);
  res.json(MeResponse.parse(me));
});

router.post("/auth/send-code", async (req, res) => {
  const { phone } = SendCodeBody.parse(req.body);
  try {
    const client = await getOrCreatePendingClient(req.sessionKey);
    const result: any = await client.invoke(
      new Api.auth.SendCode({
        phoneNumber: phone,
        apiId: Number(process.env.TELEGRAM_API_ID ?? 0),
        apiHash: process.env.TELEGRAM_API_HASH ?? "",
        settings: new Api.CodeSettings({
          allowFlashcall: false,
          currentNumber: false,
          allowAppHash: true,
        }),
      }),
    );
    res.json(SendCodeResponse.parse({ phoneCodeHash: result.phoneCodeHash }));
  } catch (err: any) {
    logger.error({ err: err?.message ?? err }, "send-code failed");
    res
      .status(400)
      .json({ message: err?.message ?? "Failed to send code" });
  }
});

router.post("/auth/verify-code", async (req, res) => {
  const { phone, code, phoneCodeHash } = VerifyCodeBody.parse(req.body);
  const client = consumePendingClient(req.sessionKey);
  if (!client) {
    res.status(400).json({ message: "No pending login. Request a code first." });
    return;
  }
  try {
    await client.invoke(
      new Api.auth.SignIn({
        phoneNumber: phone,
        phoneCodeHash,
        phoneCode: code,
      }),
    );
    await persistAuthedClient(req.sessionKey, client, phone);
    res.json(VerifyCodeResponse.parse({ status: "authenticated" }));
  } catch (err: any) {
    const msg = String(err?.message ?? err);
    if (msg.includes("SESSION_PASSWORD_NEEDED")) {
      // Park the client back in pending for the password step.
      (await getOrCreatePendingClient(req.sessionKey).then(() => null));
      // Re-store the client (consumePendingClient removed it).
      const { setPendingClient } = await import("../lib/telegram-pending");
      setPendingClient(req.sessionKey, client);
      res.json(VerifyCodeResponse.parse({ status: "password_required" }));
      return;
    }
    try {
      await client.disconnect();
    } catch {
      /* ignore */
    }
    logger.error({ err: msg }, "verify-code failed");
    res.status(400).json({ message: msg || "Invalid code" });
  }
});

router.post("/auth/verify-password", async (req, res) => {
  const { password } = VerifyPasswordBody.parse(req.body);
  const { takePendingClient } = await import("../lib/telegram-pending");
  const client = takePendingClient(req.sessionKey);
  if (!client) {
    res.status(400).json({ message: "No password challenge in progress." });
    return;
  }
  try {
    const passwordInfo = await client.invoke(new Api.account.GetPassword());
    const inputCheck = await computeCheck(passwordInfo as any, password);
    const me: any = await client.invoke(
      new Api.auth.CheckPassword({ password: inputCheck }),
    );
    void bigInt; // ensure import retained
    void TgApi;
    const phone = me?.user?.phone ?? "";
    await persistAuthedClient(req.sessionKey, client, phone);
    res.json(VerifyPasswordResponse.parse({ status: "authenticated" }));
  } catch (err: any) {
    try {
      await client.disconnect();
    } catch {
      /* ignore */
    }
    logger.error({ err: err?.message ?? err }, "verify-password failed");
    res
      .status(400)
      .json({ message: err?.message ?? "Invalid password" });
  }
});

router.post("/auth/logout", async (req, res) => {
  await logoutSession(req.sessionKey);
  res.json({ success: true });
});

export default router;
