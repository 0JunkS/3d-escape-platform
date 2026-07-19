import { pgTable, serial, integer, boolean, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const matchesTable = pgTable("matches", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  won: boolean("won").notNull(),
  opponentType: text("opponent_type").notNull(), // "ai" | "human"
  opponentNickname: text("opponent_nickname").notNull().default("AI"),
  pointsChange: integer("points_change").notNull(),
  rankTierAfter: text("rank_tier_after").notNull(),
  levelIndex: integer("level_index").notNull().default(0),
  duration: integer("duration").notNull().default(0),
  playedAt: timestamp("played_at").notNull().defaultNow(),
});

export const insertMatchSchema = createInsertSchema(matchesTable).omit({ id: true, playedAt: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
