import { pgTable, text, serial, timestamp, boolean, integer } from "drizzle-orm/pg-core";

export const streamsTable = pgTable("streams", {
  id: serial("id").primaryKey(),
  sessionKey: text("session_key").notNull(),
  chatId: text("chat_id").notNull(),
  chatTitle: text("chat_title").notNull(),
  chatPhotoUrl: text("chat_photo_url"),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default("scheduled"),
  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),
  startedAt: timestamp("started_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  autoStart: boolean("auto_start").notNull().default(false),
  loopQueue: boolean("loop_queue").notNull().default(true),
  muted: boolean("muted").notNull().default(false),
  volume: integer("volume").notNull().default(100),
  playbackState: text("playback_state").notNull().default("idle"),
  currentAudioId: integer("current_audio_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Stream = typeof streamsTable.$inferSelect;
export type InsertStream = typeof streamsTable.$inferInsert;
