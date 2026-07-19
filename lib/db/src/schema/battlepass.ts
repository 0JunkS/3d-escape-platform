import { pgTable, serial, integer, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const battlePassClaimsTable = pgTable("battle_pass_claims", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  season: integer("season").notNull(),
  tier: integer("tier").notNull(),
  rewardType: text("reward_type").notNull(), // "free" | "premium"
  claimedAt: timestamp("claimed_at").notNull().defaultNow(),
});

export const insertBattlePassClaimSchema = createInsertSchema(battlePassClaimsTable).omit({ id: true, claimedAt: true });
export type InsertBattlePassClaim = z.infer<typeof insertBattlePassClaimSchema>;
export type BattlePassClaim = typeof battlePassClaimsTable.$inferSelect;
