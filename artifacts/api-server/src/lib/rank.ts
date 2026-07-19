export const RANK_TIERS = [
  { tier: "Bronze", min: 0, max: 1199 },
  { tier: "Silver", min: 1200, max: 1499 },
  { tier: "Gold", min: 1500, max: 1799 },
  { tier: "Platinum", min: 1800, max: 2099 },
  { tier: "Diamond", min: 2100, max: 2399 },
  { tier: "Master", min: 2400, max: 2699 },
  { tier: "Grandmaster", min: 2700, max: Infinity },
];

export function getRankTier(points: number): string {
  const tier = RANK_TIERS.find((t) => points >= t.min && points <= t.max);
  return tier?.tier ?? "Bronze";
}

export function calcPointsChange(won: boolean, opponentType: "ai" | "human"): number {
  const base = won ? (opponentType === "ai" ? 18 : 25) : (opponentType === "ai" ? -10 : -15);
  return base;
}

export function calcXpGain(won: boolean): number {
  return won ? 400 : 150;
}

export const BATTLE_PASS_XP_PER_TIER = 500;
export const BATTLE_PASS_MAX_TIER = 30;
export const CURRENT_SEASON = 1;
export const SEASON_NAME = "Season 1: Neon Eclipse";
export const SEASON_ENDS = "2025-10-01T00:00:00Z";
export const PREMIUM_COST = 2000;
