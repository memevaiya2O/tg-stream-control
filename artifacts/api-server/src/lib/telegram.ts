import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { Api } from "telegram";
import { computeCheck } from "telegram/Password.js";
import { db, tgSessionsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { logger } from "./logger";

const API_ID = process.env.TELEGRAM_API_ID
  ? Number(process.env.TELEGRAM_API_ID)
  : 0;
const API_HASH = process.env.TELEGRAM_API_HASH ?? "";

if (!API_ID || !API_HASH) {
  logger.warn(
    "TELEGRAM_API_ID / TELEGRAM_API_HASH are not set. Telegram login will fail until you configure them at https://my.telegram.org/apps.",
  );
}

const clients = new Map<string, TelegramClient>();
const pendingClients = new Map<string, TelegramClient>();

async function buildClient(sessionString: string): Promise<TelegramClient> {
  const session = new StringSession(sessionString);
  const client = new TelegramClient(session, API_ID, API_HASH, {
    connectionRetries: 3,
    deviceModel: "Aether Stream",
    systemVersion: "Web",
    appVersion: "1.0.0",
    useWSS: true,
  });
  client.setLogLevel("none" as any);
  await client.connect();
  return client;
}

async function loadSessionRecord(sessionKey: string) {
  const rows = await db
    .select()
    .from(tgSessionsTable)
    .where(eq(tgSessionsTable.sessionKey, sessionKey))
    .limit(1);
  return rows[0] ?? null;
}

export async function getAuthedClient(
  sessionKey: string,
): Promise<TelegramClient | null> {
  const cached = clients.get(sessionKey);
  if (cached && cached.connected) return cached;

  const record = await loadSessionRecord(sessionKey);
  if (!record) return null;

  const client = await buildClient(record.sessionString);
  const me = await client.getMe().catch(() => null);
  if (!me) {
    await client.disconnect().catch(() => {});
    return null;
  }
  clients.set(sessionKey, client);
  return client;
}

export async function getOrCreatePendingClient(
  sessionKey: string,
): Promise<TelegramClient> {
  const existing = pendingClients.get(sessionKey);
  if (existing && existing.connected) return existing;

  const client = await buildClient("");
  pendingClients.set(sessionKey, client);
  return client;
}

export function consumePendingClient(sessionKey: string): TelegramClient | null {
  const c = pendingClients.get(sessionKey) ?? null;
  pendingClients.delete(sessionKey);
  return c;
}

export async function persistAuthedClient(
  sessionKey: string,
  client: TelegramClient,
  phone: string,
): Promise<void> {
  const me = (await client.getMe()) as Api.User;
  const sessionString = (client.session as StringSession).save() as unknown as string;
  let photoUrl: string | null = null;

  const existing = await loadSessionRecord(sessionKey);
  const payload = {
    sessionKey,
    telegramUserId: me.id?.toString() ?? null,
    phone,
    firstName: me.firstName ?? null,
    lastName: me.lastName ?? null,
    username: me.username ?? null,
    photoUrl,
    sessionString,
    updatedAt: new Date(),
  };

  if (existing) {
    await db
      .update(tgSessionsTable)
      .set(payload)
      .where(eq(tgSessionsTable.sessionKey, sessionKey));
  } else {
    await db.insert(tgSessionsTable).values(payload);
  }
  clients.set(sessionKey, client);
}

export async function logoutSession(sessionKey: string): Promise<void> {
  const client = clients.get(sessionKey) ?? (await getAuthedClient(sessionKey));
  if (client) {
    try {
      await client.invoke(new Api.auth.LogOut());
    } catch (err) {
      logger.warn({ err }, "telegram logout failed");
    }
    try {
      await client.disconnect();
    } catch {
      /* ignore */
    }
  }
  clients.delete(sessionKey);
  pendingClients.delete(sessionKey);
  await db
    .delete(tgSessionsTable)
    .where(eq(tgSessionsTable.sessionKey, sessionKey));
}

export async function getMe(sessionKey: string): Promise<{
  authenticated: boolean;
  id?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
  phone?: string | null;
  photoUrl?: string | null;
}> {
  const record = await loadSessionRecord(sessionKey);
  if (!record) return { authenticated: false };
  return {
    authenticated: true,
    id: record.telegramUserId,
    firstName: record.firstName,
    lastName: record.lastName,
    username: record.username,
    phone: record.phone,
    photoUrl: record.photoUrl,
  };
}

export { Api, computeCheck };
