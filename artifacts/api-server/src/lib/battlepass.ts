interface TierReward {
  type: string;
  amount: number;
  itemId: string | null;
  itemName: string | null;
}

interface BattlePassTierDef {
  tier: number;
  xpRequired: number;
  freeReward: TierReward;
  premiumReward: TierReward;
}

// Season 1 battle pass definition
export const BATTLE_PASS_TIERS: BattlePassTierDef[] = Array.from({ length: 30 }, (_, i) => {
  const tier = i + 1;

  const freeReward: TierReward =
    tier % 5 === 0
      ? { type: "box", amount: 1, itemId: null, itemName: "Mystery Box" }
      : { type: "coins", amount: tier <= 10 ? 100 : tier <= 20 ? 150 : 200, itemId: null, itemName: null };

  let premiumReward: TierReward;
  if (tier === 5) {
    premiumReward = { type: "skin", amount: 1, itemId: "rocket", itemName: "Rocket Skin" };
  } else if (tier === 10) {
    premiumReward = { type: "map", amount: 1, itemId: "mars", itemName: "Mars Colony Map" };
  } else if (tier === 15) {
    premiumReward = { type: "skin", amount: 1, itemId: "sword", itemName: "Phantom Blade Skin" };
  } else if (tier === 20) {
    premiumReward = { type: "map", amount: 1, itemId: "earth", itemName: "Orbital View Map" };
  } else if (tier === 25) {
    premiumReward = { type: "skin", amount: 1, itemId: "crystal2", itemName: "Crystal Shard Skin" };
  } else if (tier === 30) {
    premiumReward = { type: "skin", amount: 1, itemId: "car", itemName: "Speedster Skin" };
  } else if (tier % 3 === 0) {
    premiumReward = { type: "box", amount: 2, itemId: null, itemName: "2x Mystery Box" };
  } else {
    premiumReward = { type: "coins", amount: tier <= 10 ? 250 : tier <= 20 ? 350 : 500, itemId: null, itemName: null };
  }

  return {
    tier,
    xpRequired: tier * 500,
    freeReward,
    premiumReward,
  };
});
