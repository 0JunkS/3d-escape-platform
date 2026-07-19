import { Router } from "express";
import { db, usersTable, friendsTable, metPlayersTable } from "@workspace/db";
import { eq, or, and, ne, desc } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { SendFriendRequestBody, AcceptFriendRequestBody, RejectFriendRequestBody } from "@workspace/api-zod";

const router = Router();

// GET /friends
router.get("/friends", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.userId!;
  const rows = await db
    .select()
    .from(friendsTable)
    .where(
      and(
        or(eq(friendsTable.requesterId, userId), eq(friendsTable.addresseeId, userId)),
        eq(friendsTable.status, "accepted")
      )
    );

  const friendIds = rows.map((r) => (r.requesterId === userId ? r.addresseeId : r.requesterId));
  if (friendIds.length === 0) { res.json([]); return; }

  const friends = await db.select().from(usersTable).where(
    // @ts-ignore
    friendIds.length === 1 ? eq(usersTable.id, friendIds[0]) : or(...friendIds.map((id) => eq(usersTable.id, id)))
  );

  const result = rows.map((row) => {
    const friendId = row.requesterId === userId ? row.addresseeId : row.requesterId;
    const friend = friends.find((f) => f.id === friendId);
    return {
      id: row.id,
      userId: friendId,
      nickname: friend?.nickname ?? "Unknown",
      rankTier: friend?.rankTier ?? "Bronze",
      rankPoints: friend?.rankPoints ?? 0,
      status: row.status,
      createdAt: row.createdAt,
    };
  });
  res.json(result);
});

// GET /friends/requests
router.get("/friends/requests", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.userId!;
  const rows = await db
    .select()
    .from(friendsTable)
    .where(and(eq(friendsTable.addresseeId, userId), eq(friendsTable.status, "pending")));

  if (rows.length === 0) { res.json([]); return; }

  const requesterIds = rows.map((r) => r.requesterId);
  const requesters = await db.select().from(usersTable).where(
    // @ts-ignore
    requesterIds.length === 1 ? eq(usersTable.id, requesterIds[0]) : or(...requesterIds.map((id) => eq(usersTable.id, id)))
  );

  const result = rows.map((row) => {
    const requester = requesters.find((u) => u.id === row.requesterId);
    return {
      id: row.id,
      userId: row.requesterId,
      nickname: requester?.nickname ?? "Unknown",
      rankTier: requester?.rankTier ?? "Bronze",
      rankPoints: requester?.rankPoints ?? 0,
      status: row.status,
      createdAt: row.createdAt,
    };
  });
  res.json(result);
});

// POST /friends/send
router.post("/friends/send", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = SendFriendRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const userId = req.userId!;
  const { nickname } = parsed.data;

  if (nickname === req.userNickname) {
    res.status(400).json({ error: "자기 자신에게 친구 요청을 보낼 수 없습니다" });
    return;
  }

  const [target] = await db.select().from(usersTable).where(eq(usersTable.nickname, nickname)).limit(1);
  if (!target) { res.status(404).json({ error: "사용자를 찾을 수 없습니다" }); return; }

  const existing = await db
    .select()
    .from(friendsTable)
    .where(
      or(
        and(eq(friendsTable.requesterId, userId), eq(friendsTable.addresseeId, target.id)),
        and(eq(friendsTable.requesterId, target.id), eq(friendsTable.addresseeId, userId))
      )
    )
    .limit(1);

  if (existing.length > 0) {
    res.status(409).json({ error: "이미 친구 요청이 존재합니다" });
    return;
  }

  await db.insert(friendsTable).values({ requesterId: userId, addresseeId: target.id, status: "pending" });
  res.status(201).json({ success: true, message: "친구 요청을 보냈습니다" });
});

// POST /friends/accept
router.post("/friends/accept", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = AcceptFriendRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { requestId } = parsed.data;
  await db.update(friendsTable).set({ status: "accepted" }).where(
    and(eq(friendsTable.id, requestId), eq(friendsTable.addresseeId, req.userId!))
  );
  res.json({ success: true, message: "친구 요청을 수락했습니다" });
});

// POST /friends/reject
router.post("/friends/reject", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = RejectFriendRequestBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { requestId } = parsed.data;
  await db.update(friendsTable).set({ status: "rejected" }).where(
    and(eq(friendsTable.id, requestId), eq(friendsTable.addresseeId, req.userId!))
  );
  res.json({ success: true, message: "친구 요청을 거절했습니다" });
});

// DELETE /friends/:friendId
router.delete("/friends/:friendId", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const friendId = parseInt(String(req.params.friendId));
  const userId = req.userId!;
  await db.delete(friendsTable).where(
    or(
      and(eq(friendsTable.requesterId, userId), eq(friendsTable.addresseeId, friendId)),
      and(eq(friendsTable.requesterId, friendId), eq(friendsTable.addresseeId, userId))
    )
  );
  res.json({ success: true, message: "친구를 삭제했습니다" });
});

// GET /friends/met
router.get("/friends/met", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const userId = req.userId!;
  const rows = await db
    .select()
    .from(metPlayersTable)
    .where(eq(metPlayersTable.userId, userId))
    .orderBy(desc(metPlayersTable.metAt))
    .limit(20);

  if (rows.length === 0) { res.json([]); return; }

  const metIds = [...new Set(rows.map((r) => r.metUserId))];
  const metUsers = await db.select().from(usersTable).where(
    // @ts-ignore
    metIds.length === 1 ? eq(usersTable.id, metIds[0]) : or(...metIds.map((id) => eq(usersTable.id, id)))
  );

  const friendRows = await db.select().from(friendsTable).where(
    and(
      or(eq(friendsTable.requesterId, userId), eq(friendsTable.addresseeId, userId)),
      eq(friendsTable.status, "accepted")
    )
  );
  const friendIdSet = new Set(friendRows.map((r) => r.requesterId === userId ? r.addresseeId : r.requesterId));

  const result = rows.map((row) => {
    const user = metUsers.find((u) => u.id === row.metUserId);
    return {
      userId: row.metUserId,
      nickname: user?.nickname ?? "Unknown",
      rankTier: user?.rankTier ?? "Bronze",
      metAt: row.metAt,
      isFriend: friendIdSet.has(row.metUserId),
    };
  });
  res.json(result);
});

export default router;
