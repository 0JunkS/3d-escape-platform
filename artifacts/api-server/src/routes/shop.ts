import { Router } from "express";
import { db, usersTable, inventoryTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { BuyShopItemBody, EquipItemBody } from "@workspace/api-zod";
import { SHOP_ITEMS, getRandomBoxReward } from "../lib/shop";

const router = Router();

router.get("/shop/items", requireAuth, async (_req, res): Promise<void> => {
  res.json(SHOP_ITEMS);
});

router.post("/shop/buy", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = BuyShopItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { itemId } = parsed.data;

  const item = SHOP_ITEMS.find((s) => s.id === itemId);
  if (!item) { res.status(404).json({ error: "아이템을 찾을 수 없습니다" }); return; }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  if (item.isPremiumOnly && !user.isPremium) {
    res.status(403).json({ error: "프리미엄 배틀패스가 필요한 아이템입니다" });
    return;
  }

  const existing = await db.select().from(inventoryTable).where(
    and(eq(inventoryTable.userId, req.userId!), eq(inventoryTable.itemId, itemId))
  ).limit(1);
  if (existing.length > 0) { res.status(409).json({ error: "이미 보유한 아이템입니다" }); return; }

  if (user.coins < item.price) {
    res.status(402).json({ error: "코인이 부족합니다" });
    return;
  }

  await db.update(usersTable).set({ coins: user.coins - item.price }).where(eq(usersTable.id, req.userId!));
  await db.insert(inventoryTable).values({ userId: req.userId!, itemId, itemType: item.type });

  res.json({ success: true, message: `${item.name}을(를) 구매했습니다` });
});

router.get("/shop/inventory", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const items = await db.select().from(inventoryTable).where(eq(inventoryTable.userId, req.userId!));

  const ownedSkins = ["default", ...items.filter((i) => i.itemType === "skin").map((i) => i.itemId)];
  const ownedMaps = ["default", ...items.filter((i) => i.itemType === "map").map((i) => i.itemId)];

  res.json({
    ownedSkins,
    ownedMaps,
    equippedSkin: user.equippedSkin,
    equippedMap: user.equippedMap,
    coins: user.coins,
    boxes: user.boxes,
  });
});

router.post("/shop/equip", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = EquipItemBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }
  const { itemId, itemType } = parsed.data;

  if (itemId !== "default") {
    const owned = await db.select().from(inventoryTable).where(
      and(eq(inventoryTable.userId, req.userId!), eq(inventoryTable.itemId, itemId))
    ).limit(1);
    if (owned.length === 0) { res.status(403).json({ error: "보유하지 않은 아이템입니다" }); return; }
  }

  const updateField = itemType === "skin" ? { equippedSkin: itemId } : { equippedMap: itemId };
  await db.update(usersTable).set(updateField).where(eq(usersTable.id, req.userId!));
  res.json({ success: true, message: "장착되었습니다" });
});

router.post("/shop/open-box", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.userId!)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }
  if (user.boxes <= 0) { res.status(400).json({ error: "보유한 상자가 없습니다" }); return; }

  const reward = getRandomBoxReward();
  await db.update(usersTable).set({ boxes: user.boxes - 1 }).where(eq(usersTable.id, req.userId!));

  // Add to inventory if not already owned
  const existing = await db.select().from(inventoryTable).where(
    and(eq(inventoryTable.userId, req.userId!), eq(inventoryTable.itemId, reward.id))
  ).limit(1);
  if (existing.length === 0) {
    await db.insert(inventoryTable).values({ userId: req.userId!, itemId: reward.id, itemType: reward.type });
  }

  res.json({ item: reward, newBoxes: user.boxes - 1 });
});

export default router;
