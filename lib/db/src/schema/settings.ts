import { pgTable, text, serial, boolean, integer, timestamp } from "drizzle-orm/pg-core";

export const settingsTable = pgTable("settings", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull().unique(),
  defaultVolume: integer("default_volume").notNull().default(100),
  autoJoinScheduled: boolean("auto_join_scheduled").notNull().default(true),
  allowOtherAdmins: boolean("allow_other_admins").notNull().default(false),
  announceTrack: boolean("announce_track").notNull().default(false),
  muteOnJoin: boolean("mute_on_join").notNull().default(false),
  language: text("language").notNull().default("en"),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Settings = typeof settingsTable.$inferSelect;
export type InsertSettings = typeof settingsTable.$inferInsert;
