import crypto from "node:crypto";
import type { Request, Response, NextFunction } from "express";

const COOKIE_NAME = "tg_sid";
const COOKIE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 30;

if (!process.env.SESSION_SECRET) {
  throw new Error("SESSION_SECRET environment variable is required.");
}
const SECRET = process.env.SESSION_SECRET;

function sign(value: string): string {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export function readSessionKey(req: Request): string | null {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;

  const parts = cookieHeader.split(";").map((p) => p.trim());
  for (const part of parts) {
    if (part.startsWith(`${COOKIE_NAME}=`)) {
      const raw = decodeURIComponent(part.slice(COOKIE_NAME.length + 1));
      const dot = raw.indexOf(".");
      if (dot < 0) return null;
      const value = raw.slice(0, dot);
      const sig = raw.slice(dot + 1);
      if (sign(value) !== sig) return null;
      return value;
    }
  }
  return null;
}

export function ensureSessionKey(req: Request, res: Response): string {
  const existing = readSessionKey(req);
  if (existing) return existing;

  const value = crypto.randomBytes(24).toString("hex");
  const signed = `${value}.${sign(value)}`;
  const isProd = process.env.NODE_ENV === "production";
  res.appendHeader(
    "Set-Cookie",
    [
      `${COOKIE_NAME}=${encodeURIComponent(signed)}`,
      "Path=/",
      "HttpOnly",
      "SameSite=Lax",
      isProd ? "Secure" : "",
      `Max-Age=${Math.floor(COOKIE_MAX_AGE_MS / 1000)}`,
    ]
      .filter(Boolean)
      .join("; "),
  );
  return value;
}

export function clearSession(res: Response): void {
  res.appendHeader(
    "Set-Cookie",
    `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`,
  );
}

export function sessionMiddleware(
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  req.sessionKey = ensureSessionKey(req, res);
  next();
}
