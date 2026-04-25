import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";

export const activityTable = pgTable("activity", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  kind: text("kind").notNull(),
  message: text("message").notNull(),
  chatTitle: text("chat_title"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type ActivityEntry = typeof activityTable.$inferSelect;
export type InsertActivityEntry = typeof activityTable.$inferInsert;
