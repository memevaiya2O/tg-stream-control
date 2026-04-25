import { pgTable, serial, integer, timestamp } from "drizzle-orm/pg-core";

export const queueItemsTable = pgTable("queue_items", {
  id: serial("id").primaryKey(),
  streamId: integer("stream_id").notNull(),
  audioId: integer("audio_id").notNull(),
  position: integer("position").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type QueueItem = typeof queueItemsTable.$inferSelect;
export type InsertQueueItem = typeof queueItemsTable.$inferInsert;
