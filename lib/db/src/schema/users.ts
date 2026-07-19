import { pgTable, serial, text, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const usersTable = pgTable("users", {
  id: serial("id").primaryKey(),
  nickname: text("nickname").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  coins: integer("coins").notNull().default(500),
  boxes: integer("boxes").notNull().default(2),
  rankPoints: integer("rank_points").notNull().default(1000),
  rankTier: text("rank_tier").notNull().default("Silver"),
  battlePassTier: integer("battle_pass_tier").notNull().default(0),
  battlePassXp: integer("battle_pass_xp").notNull().default(0),
  isPremium: boolean("is_premium").notNull().default(false),
  equippedSkin: text("equipped_skin").notNull().default("default"),
  equippedMap: text("equipped_map").notNull().default("default"),
  totalGames: integer("total_games").notNull().default(0),
  wins: integer("wins").notNull().default(0),
  losses: integer("losses").notNull().default(0),
  totalCoinsEarned: integer("total_coins_earned").notNull().default(500),
  bestRankPoints: integer("best_rank_points").notNull().default(1000),
  completedLevels: jsonb("completed_levels").notNull().default([]),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({
  id: true,
  createdAt: true,
});
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
