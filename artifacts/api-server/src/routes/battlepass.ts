import { Router } from "express";
import { db, usersTable, inventoryTable, battlePassClaimsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import {
  BATTLE_PASS_TIERS,
} from "../lib/battlepass";
import {
  CURRENT_SEASON,
  SEASON_NAME,
  SEASON_ENDS,
  PREMIUM_COST,
  BATTLE_PASS_XP_PER_TIER,
  BATTLE_PASS_MAX_TIER,
} from "../lib/rank";

const router = Router();

router.get("/battlepass/current", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const claims = await db.select().from(battlePassClaimsTable).where(
    and(eq(battlePassClaimsTable.userId, req.userId!), eq(battlePassClaimsTable.season, CURRENT_SEASON))
  );

  const xp = user.battlePassXp;
  const currentTier = Math.min(Math.floor(xp / BATTLE_PASS_XP_PER_TIER), BATTLE_PASS_MAX_TIER);
  const xpToNext = currentTier < BATTLE_PASS_MAX_TIER ? BATTLE_PASS_XP_PER_TIER - (xp % BATTLE_PASS_XP_PER_TIER) : 0;

  res.json({
    season: CURRENT_SEASON,
    seasonName: SEASON_NAME,
    currentTier,
    maxTier: BATTLE_PASS_MAX_TIER,
    xp,
    xpToNext,
    isPremium: user.isPremium,
    premiumCost: PREMIUM_COST,
    endsAt: SEASON_ENDS,
    claimedTiers: claims.map((c) => c.tier),
  });
});

router.get("/battlepass/tiers", requireAuth, async (_req, res): Promise<void> => {
  res.json(BATTLE_PASS_TIERS);
});

router.post("/battlepass/upgrade", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }
  if (user.isPremium) { res.status(400).json({ error: "이미 프리미엄입니다" }); return; }
  if (user.coins < PREMIUM_COST) { res.status(402).json({ error: "코인이 부족합니다" }); return; }

  await db.update(usersTable)
    .set({ isPremium: true, coins: user.coins - PREMIUM_COST })
    .where(eq(usersTable.id, req.userId!));

  const claims = await db.select().from(battlePassClaimsTable).where(
    and(eq(battlePassClaimsTable.userId, req.userId!), eq(battlePassClaimsTable.season, CURRENT_SEASON))
  );
  const xp = user.battlePassXp;
  const currentTier = Math.min(Math.floor(xp / BATTLE_PASS_XP_PER_TIER), BATTLE_PASS_MAX_TIER);

  res.json({
    season: CURRENT_SEASON,
    seasonName: SEASON_NAME,
    currentTier,
    maxTier: BATTLE_PASS_MAX_TIER,
    xp,
    xpToNext: currentTier < BATTLE_PASS_MAX_TIER ? BATTLE_PASS_XP_PER_TIER - (xp % BATTLE_PASS_XP_PER_TIER) : 0,
    isPremium: true,
    premiumCost: PREMIUM_COST,
    endsAt: SEASON_ENDS,
    claimedTiers: claims.map((c) => c.tier),
  });
});

router.post("/battlepass/claim/:tier", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const tier = parseInt(String(req.params.tier));
  const userId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const currentTier = Math.min(Math.floor(user.battlePassXp / BATTLE_PASS_XP_PER_TIER), BATTLE_PASS_MAX_TIER);
  if (tier > currentTier) { res.status(400).json({ error: "아직 해당 티어에 도달하지 못했습니다" }); return; }

  const tierDef = BATTLE_PASS_TIERS.find((t) => t.tier === tier);
  if (!tierDef) { res.status(400).json({ error: "Invalid tier" }); return; }

  const rewardType = user.isPremium ? "premium" : "free";
  const existingClaim = await db.select().from(battlePassClaimsTable).where(
    and(
      eq(battlePassClaimsTable.userId, userId),
      eq(battlePassClaimsTable.season, CURRENT_SEASON),
      eq(battlePassClaimsTable.tier, tier),
      eq(battlePassClaimsTable.rewardType, rewardType)
    )
  ).limit(1);

  if (existingClaim.length > 0) { res.status(400).json({ error: "이미 수령한 보상입니다" }); return; }

  const reward = user.isPremium ? tierDef.premiumReward : tierDef.freeReward;
  await db.insert(battlePassClaimsTable).values({ userId, season: CURRENT_SEASON, tier, rewardType });

  let newCoins = user.coins;
  let newBoxes = user.boxes;
  let unlockedItem: string | null = null;

  if (reward.type === "coins") {
    newCoins += reward.amount;
    await db.update(usersTable).set({ coins: newCoins }).where(eq(usersTable.id, userId));
  } else if (reward.type === "box") {
    newBoxes += reward.amount;
    await db.update(usersTable).set({ boxes: newBoxes }).where(eq(usersTable.id, userId));
  } else if (reward.type === "skin" || reward.type === "map") {
    unlockedItem = reward.itemId;
    if (reward.itemId) {
      await db.insert(inventoryTable).values({ userId, itemId: reward.itemId, itemType: reward.type });
    }
  }

  res.json({ reward, newCoins, newBoxes, unlockedItem });
});

export default router;
