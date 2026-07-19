export interface ShopItemDef {
  id: string;
  type: "skin" | "map";
  name: string;
  description: string;
  price: number;
  isPremiumOnly: boolean;
  emoji: string;
  rarity: "common" | "rare" | "epic" | "legendary";
}

export const SHOP_ITEMS: ShopItemDef[] = [
  // Skins
  { id: "default", type: "skin", name: "Classic Arrow", description: "The original escape arrow", price: 0, isPremiumOnly: false, emoji: "→", rarity: "common" },
  { id: "rocket", type: "skin", name: "Rocket", description: "Blast off at full speed", price: 800, isPremiumOnly: false, emoji: "🚀", rarity: "rare" },
  { id: "star", type: "skin", name: "Star Shooter", description: "Leave a trail of stars", price: 1200, isPremiumOnly: false, emoji: "★", rarity: "rare" },
  { id: "sword", type: "skin", name: "Phantom Blade", description: "Cut through any obstacle", price: 1800, isPremiumOnly: false, emoji: "⚔", rarity: "epic" },
  { id: "mushroom", type: "skin", name: "Mushroom", description: "Bounce with style", price: 1500, isPremiumOnly: false, emoji: "🍄", rarity: "epic" },
  { id: "crystal2", type: "skin", name: "Crystal Shard", description: "Refract light as you escape", price: 2500, isPremiumOnly: true, emoji: "💎", rarity: "legendary" },
  { id: "car", type: "skin", name: "Speedster", description: "Zero to escape in 3 seconds", price: 2200, isPremiumOnly: true, emoji: "🏎", rarity: "legendary" },
  // Maps
  { id: "default", type: "map", name: "Void", description: "The classic infinite darkness", price: 0, isPremiumOnly: false, emoji: "⬛", rarity: "common" },
  { id: "moon", type: "map", name: "Lunar Base", description: "Escape from the moon's surface", price: 1000, isPremiumOnly: false, emoji: "🌕", rarity: "rare" },
  { id: "stone", type: "map", name: "Ancient Ruins", description: "Navigate through crumbling stone", price: 1200, isPremiumOnly: false, emoji: "🪨", rarity: "rare" },
  { id: "mars", type: "map", name: "Mars Colony", description: "The red planet escape", price: 1600, isPremiumOnly: true, emoji: "🔴", rarity: "epic" },
  { id: "earth", type: "map", name: "Orbital View", description: "Escape from Earth's orbit", price: 2000, isPremiumOnly: true, emoji: "🌍", rarity: "legendary" },
];

export const BOX_POOL: string[] = [
  "rocket", "star", "mushroom", "moon", "stone",
];

export function getRandomBoxReward(): ShopItemDef {
  const idx = Math.floor(Math.random() * BOX_POOL.length);
  const item = SHOP_ITEMS.find((s) => s.id === BOX_POOL[idx] && s.type === "skin");
  return item || SHOP_ITEMS[1];
}
