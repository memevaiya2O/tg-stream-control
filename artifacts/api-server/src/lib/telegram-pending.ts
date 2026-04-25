import type { TelegramClient } from "telegram";

const pendingPasswordClients = new Map<string, TelegramClient>();

export function setPendingClient(
  sessionKey: string,
  client: TelegramClient,
): void {
  pendingPasswordClients.set(sessionKey, client);
}

export function takePendingClient(
  sessionKey: string,
): TelegramClient | null {
  const c = pendingPasswordClients.get(sessionKey) ?? null;
  pendingPasswordClients.delete(sessionKey);
  return c;
}
