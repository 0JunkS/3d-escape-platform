import { Router } from "express";
import { db, levelsTable, levelRatingsTable, usersTable } from "@workspace/db";
import { eq, and, desc, sql } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { CreateLevelBody, UpdateLevelBody, RateLevelBody } from "@workspace/api-zod";

const router = Router();

function toLevel(row: any) {
  return {
    id: row.id,
    title: row.title,
    authorId: row.authorId,
    authorNickname: row.authorNickname,
    difficulty: row.difficulty,
    playCount: row.playCount,
    rating: row.ratingCount > 0 ? Math.round((row.ratingSum / row.ratingCount) * 10) / 10 : 0,
    ratingCount: row.ratingCount,
    data: row.data ?? { gridSize: 7, arrows: [] },
    createdAt: row.createdAt,
  };
}

router.get("/levels", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db.select().from(levelsTable).orderBy(desc(levelsTable.createdAt)).limit(50);
  res.json(rows.map(toLevel));
});

router.post("/levels", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = CreateLevelBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const [level] = await db.insert(levelsTable).values({
    title: parsed.data.title,
    authorId: req.userId!,
    authorNickname: user.nickname,
    difficulty: parsed.data.difficulty,
    data: parsed.data.data ?? { gridSize: 7, arrows: [] },
  }).returning();

  res.status(201).json(toLevel(level));
});

router.get("/levels/featured", requireAuth, async (_req, res): Promise<void> => {
  const rows = await db
    .select()
    .from(levelsTable)
    .orderBy(desc(levelsTable.ratingSum), desc(levelsTable.playCount))
    .limit(20);
  res.json(rows.map(toLevel));
});

router.get("/levels/mine", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const rows = await db.select().from(levelsTable).where(eq(levelsTable.authorId, req.userId!)).orderBy(desc(levelsTable.createdAt));
  res.json(rows.map(toLevel));
});

router.get("/levels/:id", requireAuth, async (req, res): Promise<void> => {
  const id = parseInt(String(req.params.id));
  const [row] = await db.select().from(levelsTable).where(eq(levelsTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "레벨을 찾을 수 없습니다" }); return; }
  res.json(toLevel(row));
});

router.put("/levels/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const id = parseInt(String(req.params.id));
  const [row] = await db.select().from(levelsTable).where(eq(levelsTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  if (row.authorId !== req.userId!) { res.status(403).json({ error: "권한이 없습니다" }); return; }

  const parsed = UpdateLevelBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const updateData: any = {};
  if (parsed.data.title) updateData.title = parsed.data.title;
  if (parsed.data.difficulty) updateData.difficulty = parsed.data.difficulty;
  if (parsed.data.data) updateData.data = parsed.data.data;

  const [updated] = await db.update(levelsTable).set(updateData).where(eq(levelsTable.id, id)).returning();
  res.json(toLevel(updated));
});

router.delete("/levels/:id", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const id = parseInt(String(req.params.id));
  const [row] = await db.select().from(levelsTable).where(eq(levelsTable.id, id)).limit(1);
  if (!row) { res.status(404).json({ error: "Not found" }); return; }
  if (row.authorId !== req.userId!) { res.status(403).json({ error: "권한이 없습니다" }); return; }
  await db.delete(levelsTable).where(eq(levelsTable.id, id));
  res.json({ success: true, message: "레벨이 삭제되었습니다" });
});

router.post("/levels/:id/rate", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const id = parseInt(String(req.params.id));
  const parsed = RateLevelBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { stars } = parsed.data;

  const existing = await db.select().from(levelRatingsTable).where(
    and(eq(levelRatingsTable.levelId, id), eq(levelRatingsTable.userId, req.userId!))
  ).limit(1);

  if (existing.length > 0) {
    // Update existing rating
    const oldStars = existing[0].stars;
    await db.update(levelRatingsTable).set({ stars }).where(eq(levelRatingsTable.id, existing[0].id));
    await db.update(levelsTable)
      .set({ ratingSum: sql`rating_sum - ${oldStars} + ${stars}` })
      .where(eq(levelsTable.id, id));
  } else {
    await db.insert(levelRatingsTable).values({ levelId: id, userId: req.userId!, stars });
    await db.update(levelsTable)
      .set({ ratingSum: sql`rating_sum + ${stars}`, ratingCount: sql`rating_count + 1`, playCount: sql`play_count + 1` })
      .where(eq(levelsTable.id, id));
  }

  res.json({ success: true, message: "평가가 등록되었습니다" });
});

export default router;
