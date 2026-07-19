import { Router } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterBody, LoginBody } from "@workspace/api-zod";
import { requireAuth, signToken, type AuthenticatedRequest } from "../middlewares/auth";

const router = Router();

// ── Register ──────────────────────────────────────────────
router.post("/auth/register", async (req, res): Promise<void> => {
  const parsed = RegisterBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { nickname, password } = parsed.data;

  const existing = await db.select().from(usersTable).where(eq(usersTable.nickname, nickname)).limit(1);
  if (existing.length > 0) { res.status(409).json({ error: "이미 사용 중인 닉네임입니다" }); return; }

  const passwordHash = await bcrypt.hash(password, 10);
  const [user] = await db.insert(usersTable).values({ nickname, passwordHash }).returning();
  res.status(201).json({ user: toProfile(user), token: signToken(user.id, user.nickname) });
});

// ── Login ─────────────────────────────────────────────────
router.post("/auth/login", async (req, res): Promise<void> => {
  const parsed = LoginBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { nickname, password } = parsed.data;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.nickname, nickname)).limit(1);
  if (!user) { res.status(401).json({ error: "닉네임 또는 비밀번호가 올바르지 않습니다" }); return; }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) { res.status(401).json({ error: "닉네임 또는 비밀번호가 올바르지 않습니다" }); return; }

  res.json({ user: toProfile(user), token: signToken(user.id, user.nickname) });
});

// ── Google (Firebase ID token) ─────────────────────────────
router.post("/auth/google", async (req, res): Promise<void> => {
  const { idToken } = req.body as { idToken?: string };
  if (!idToken) { res.status(400).json({ error: "idToken이 없습니다" }); return; }

  // Verify with Google's public endpoint (no firebase-admin needed)
  const verifyResp = await fetch(
    `https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`
  );
  if (!verifyResp.ok) { res.status(401).json({ error: "유효하지 않은 Google 토큰입니다" }); return; }
  const payload = await verifyResp.json() as {
    sub: string; email: string; name?: string; picture?: string; error_description?: string;
  };
  if (payload.error_description) { res.status(401).json({ error: payload.error_description }); return; }

  const googleUid = `google_${payload.sub}`;
  const displayName = payload.name || payload.email?.split("@")[0] || "Player";

  // Find or create by google UID stored as nickname prefix
  let [user] = await db.select().from(usersTable).where(eq(usersTable.nickname, googleUid)).limit(1);

  if (!user) {
    // Pick a clean display nickname (deduplicate if taken)
    let nickname = displayName.replace(/[^a-zA-Z0-9_가-힣]/g, "").slice(0, 18) || "Player";
    const taken = await db.select().from(usersTable).where(eq(usersTable.nickname, nickname)).limit(1);
    if (taken.length > 0) nickname = nickname + Math.floor(Math.random() * 9000 + 1000);

    // Create with a random password (Google users never use password login)
    const passwordHash = await bcrypt.hash(Math.random().toString(36), 4);
    [user] = await db
      .insert(usersTable)
      .values({ nickname: googleUid, passwordHash, equippedSkin: "default", equippedMap: "default" })
      .returning();
    // Set display nickname separately so it's visible in the UI
    // We store the "display" nickname in a second pass
    [user] = await db
      .update(usersTable)
      .set({ nickname })
      .where(eq(usersTable.id, user.id))
      .returning();
  }

  res.json({ user: toProfile(user), token: signToken(user.id, user.nickname) });
});

// ── Guest ─────────────────────────────────────────────────
router.post("/auth/guest", async (req, res): Promise<void> => {
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();
  const nickname = `Guest_${suffix}`;
  const passwordHash = await bcrypt.hash(Math.random().toString(36), 4);
  const [user] = await db.insert(usersTable).values({ nickname, passwordHash, coins: 200 }).returning();
  res.status(201).json({ user: toProfile(user), token: signToken(user.id, user.nickname) });
});

// ── Logout ────────────────────────────────────────────────
router.post("/auth/logout", (_req, res): void => {
  res.json({ success: true, message: "Logged out" });
});

// ── Me ────────────────────────────────────────────────────
router.get("/auth/me", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(401).json({ error: "User not found" }); return; }
  res.json(toProfile(user));
});

router.get("/auth/me/stats", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }
  const { levelsTable } = await import("@workspace/db");
  const myLevels = await db.select().from(levelsTable).where(eq(levelsTable.authorId, req.userId!));
  const completedArr = Array.isArray(user.completedLevels) ? user.completedLevels : [];
  res.json({
    totalGames: user.totalGames,
    wins: user.wins,
    losses: user.losses,
    winRate: user.totalGames > 0 ? Math.round((user.wins / user.totalGames) * 100) : 0,
    bestRankPoints: user.bestRankPoints,
    totalCoinsEarned: user.totalCoinsEarned,
    levelsCreated: myLevels.length,
    levelsPlayed: completedArr.length,
  });
});

export function toProfile(user: any) {
  return {
    id: user.id,
    nickname: user.nickname,
    coins: user.coins,
    boxes: user.boxes,
    rankPoints: user.rankPoints,
    rankTier: user.rankTier,
    battlePassTier: user.battlePassTier,
    isPremium: user.isPremium,
    equippedSkin: user.equippedSkin,
    equippedMap: user.equippedMap,
    createdAt: user.createdAt,
  };
}

export default router;
