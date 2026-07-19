import { Router } from "express";
import { db, usersTable, inventoryTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, type AuthenticatedRequest } from "../middlewares/auth";
import { SyncGameSessionBody } from "@workspace/api-zod";
import { toProfile } from "./auth";

const router = Router();

router.post("/sessions/sync", requireAuth, async (req: AuthenticatedRequest, res): Promise<void> => {
  const parsed = SyncGameSessionBody.safeParse(req.body);
  if (!parsed.success) { res.status(400).json({ error: parsed.error.message }); return; }

  const { coins, completedLevels, ownedSkins, ownedMaps, equippedSkin, equippedMap } = parsed.data;
  const userId = req.userId!;

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId)).limit(1);
  if (!user) { res.status(404).json({ error: "Not found" }); return; }

  const updateData: any = {
    coins: Math.max(user.coins, coins),
    completedLevels: completedLevels ?? user.completedLevels,
  };
  if (equippedSkin) updateData.equippedSkin = equippedSkin;
  if (equippedMap) updateData.equippedMap = equippedMap;

  // Sync any newly owned items from the game client
  if (ownedSkins) {
    for (const skinId of ownedSkins) {
      if (skinId === "default") continue;
      const exists = await db.select().from(inventoryTable).where(
        and(eq(inventoryTable.userId, userId), eq(inventoryTable.itemId, skinId))
      ).limit(1);
      if (exists.length === 0) {
        await db.insert(inventoryTable).values({ userId, itemId: skinId, itemType: "skin" });
      }
    }
  }
  if (ownedMaps) {
    for (const mapId of ownedMaps) {
      if (mapId === "default") continue;
      const exists = await db.select().from(inventoryTable).where(
        and(eq(inventoryTable.userId, userId), eq(inventoryTable.itemId, mapId))
      ).limit(1);
      if (exists.length === 0) {
        await db.insert(inventoryTable).values({ userId, itemId: mapId, itemType: "map" });
      }
    }
  }

  const [updated] = await db.update(usersTable).set(updateData).where(eq(usersTable.id, userId)).returning();
  res.json(toProfile(updated));
});

export default router;
