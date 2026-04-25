import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";

export const audioTable = pgTable("audio", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  title: text("title").notNull(),
  artist: text("artist"),
  url: text("url").notNull(),
  coverUrl: text("cover_url"),
  durationSeconds: integer("duration_seconds"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Audio = typeof audioTable.$inferSelect;
export type InsertAudio = typeof audioTable.$inferInsert;
