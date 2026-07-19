import { Router } from "express";
import { db, usersTable, matchesTable, metPlayersTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { SubmitRankMatchBody } from "@workspace/api-zod";
import { getRankTier, calcPointsChange, calcXpGain, BATTLE_PASS_XP_PER_TIER, BATTLE_PASS_MAX_TIER } from "../lib/rank";

const router = Router();

router.get("/rank/leaderboard", requireAuth, async (_req, res): Promise<void> => {
  const users = await db
    .select()
    .from(usersTable)
    .orderBy(desc(usersTable.rankPoints))
    .limit(100);

  const result = users.map((u, idx) => ({
    rank: idx + 1,
    userId: u.id,
    nickname: u.nickname,
    rankPoints: u.rankPoints,
    rankTier: u.rankTier,
    wins: u.wins,
    losses: u.losses,
  }));
  res.json(result);
});

router.get("/rank/me", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.userId!;
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const countRes = await db
    .select({ count: sql<number>`count(*)` })
    .from(usersTable)
    .where(sql`rank_points > ${user.rankPoints}`);
  const globalRank = Number(countRes[0].count) + 1;

  const tierIdx = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master", "Grandmaster"].indexOf(user.rankTier);
  const nextTierPoints = tierIdx < 6 ? (tierIdx + 1) * 300 + 1200 : null;

  res.json({
    rankPoints: user.rankPoints,
    rankTier: user.rankTier,
    wins: user.wins,
    losses: user.losses,
    globalRank,
    pointsToNext: 25,
    pointsToPromotion: nextTierPoints ? nextTierPoints - user.rankPoints : null,
  });
});

router.post("/rank/match", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = SubmitRankMatchBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const userId = req.userId!;
  const { won, opponentType, opponentNickname, levelIndex, duration } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const pointsChange = calcPointsChange(won, opponentType as "ai" | "human");
  const newRankPoints = Math.max(0, user.rankPoints + pointsChange);
  const newRankTier = getRankTier(newRankPoints);
  const oldTier = user.rankTier;

  const xpGained = calcXpGain(won);
  const newXp = user.battlePassXp + xpGained;
  const newBPTier = Math.min(Math.floor(newXp / BATTLE_PASS_XP_PER_TIER), BATTLE_PASS_MAX_TIER);

  const opponentName = opponentNickname ?? (opponentType === "ai" ? "AI Opponent" : "Unknown");

  await db.update(usersTable)
    .set({
      rankPoints: newRankPoints,
      rankTier: newRankTier,
      wins: won ? user.wins + 1 : user.wins,
      losses: !won ? user.losses + 1 : user.losses,
      totalGames: user.totalGames + 1,
      battlePassXp: newXp,
      battlePassTier: newBPTier,
      bestRankPoints: Math.max(user.bestRankPoints, newRankPoints),
    })
    .where(eq(usersTable.id, userId));

  await db.insert(matchesTable).values({
    userId,
    won,
    opponentType,
    opponentNickname: opponentName,
    pointsChange,
    rankTierAfter: newRankTier,
    levelIndex: levelIndex ?? 0,
    duration: duration ?? 0,
  });

  // If human match, record the met player
  if (opponentType === "human" && opponentNickname) {
    const [opp] = await db.select().from(usersTable).where(eq(usersTable.nickname, opponentNickname)).limit(1);
    if (opp) {
      await db.insert(metPlayersTable).values({ userId, metUserId: opp.id }).catch(() => {});
    }
  }

  const tierOrder = ["Bronze", "Silver", "Gold", "Platinum", "Diamond", "Master", "Grandmaster"];
  const promoted = tierOrder.indexOf(newRankTier) > tierOrder.indexOf(oldTier);
  const demoted = tierOrder.indexOf(newRankTier) < tierOrder.indexOf(oldTier);

  res.json({
    pointsChange,
    newRankPoints,
    newRankTier,
    xpGained,
    newBattlePassTier: newBPTier,
    promoted,
    demoted,
  });
});

router.get("/rank/history", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const rows = await db
    .select()
    .from(matchesTable)
    .where(eq(matchesTable.userId, req.userId!))
    .orderBy(desc(matchesTable.playedAt))
    .limit(30);

  const result = rows.map((r) => ({
    id: r.id,
    won: r.won,
    opponentType: r.opponentType,
    opponentNickname: r.opponentNickname,
    pointsChange: r.pointsChange,
    rankTierAfter: r.rankTierAfter,
    playedAt: r.playedAt,
  }));
  res.json(result);
});

export default router;
