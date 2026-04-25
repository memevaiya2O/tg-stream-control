import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const tgSessionsTable = pgTable("tg_sessions", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull().unique(),
  telegramUserId: text("telegram_user_id"),
  phone: text("phone"),
  firstName: text("first_name"),
  lastName: text("last_name"),
  username: text("username"),
  photoUrl: text("photo_url"),
  sessionString: text("session_string").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type TgSession = typeof tgSessionsTable.$inferSelect;
export type InsertTgSession = typeof tgSessionsTable.$inferInsert;
