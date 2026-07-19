import { pgTable, serial, integer, text, real, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const levelsTable = pgTable("levels", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  authorId: integer("author_id").notNull(),
  authorNickname: text("author_nickname").notNull(),
  difficulty: text("difficulty").notNull().default("medium"),
  playCount: integer("play_count").notNull().default(0),
  ratingSum: integer("rating_sum").notNull().default(0),
  ratingCount: integer("rating_count").notNull().default(0),
  data: jsonb("data").notNull().default({}),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const levelRatingsTable = pgTable("level_ratings", {
  id: serial("id").primaryKey(),
  levelId: integer("level_id").notNull(),
  userId: integer("user_id").notNull(),
  stars: integer("stars").notNull(),
  ratedAt: timestamp("rated_at").notNull().defaultNow(),
});

export const metPlayersTable = pgTable("met_players", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  metUserId: integer("met_user_id").notNull(),
  metAt: timestamp("met_at").notNull().defaultNow(),
});

export const insertLevelSchema = createInsertSchema(levelsTable).omit({ id: true, playCount: true, ratingSum: true, ratingCount: true, createdAt: true });
export type InsertLevel = z.infer<typeof insertLevelSchema>;
export type Level = typeof levelsTable.$inferSelect;
