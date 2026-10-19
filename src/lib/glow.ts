export type GlowLevelName = "Ember" | "Spark" | "Glow" | "Radiant" | "Luminous";

export interface GlowLevel {
  name: GlowLevelName;
  minScore: number;
  maxScore: number;
  badgeVariant: "default" | "eco" | "glow" | "warning";
  primaryColor: string;
  glowColor: string;
  description: string;
  nextLevelName?: GlowLevelName;
}

export const GLOW_LEVELS: GlowLevel[] = [
  {
    name: "Ember",
    minScore: 0,
    maxScore: 24,
    badgeVariant: "warning",
    primaryColor: "#f59e0b", // Amber
    glowColor: "rgba(245, 158, 11, 0.4)",
    description: "Your eco-journey begins. A faint warmth of awareness is kindled.",
    nextLevelName: "Spark",
  },
  {
    name: "Spark",
    minScore: 25,
    maxScore: 49,
    badgeVariant: "default",
    primaryColor: "#eab308", // Yellow
    glowColor: "rgba(234, 179, 8, 0.5)",
    description: "New habits taking hold. Visible bursts of sustainable action.",
    nextLevelName: "Glow",
  },
  {
    name: "Glow",
    minScore: 50,
    maxScore: 74,
    badgeVariant: "eco",
    primaryColor: "#84cc16", // Lime
    glowColor: "rgba(132, 204, 22, 0.6)",
    description: "Consistently low-carbon living. Emitting a clear, steady environmental aura.",
    nextLevelName: "Radiant",
  },
  {
    name: "Radiant",
    minScore: 75,
    maxScore: 89,
    badgeVariant: "glow",
    primaryColor: "#10b981", // Emerald
    glowColor: "rgba(16, 185, 129, 0.75)",
    description: "High-impact lifestyle champion. Significantly below national averages.",
    nextLevelName: "Luminous",
  },
  {
    name: "Luminous",
    minScore: 90,
    maxScore: 100,
    badgeVariant: "glow",
    primaryColor: "#a3e635", // Luminous lime-gold
    glowColor: "rgba(163, 230, 53, 0.9)",
    description: "Planetary Guardian. Maximum climate alignment matching global 1.5°C goals.",
  },
];

export interface GlowState {
  score: number; // 0 to 100
  level: GlowLevel;
  progressToNext: number; // 0 to 100 within current level
  intensity: number; // 0.1 to 1.0 (for SVG/filter blur scaling)
  pointsFromSavings: number;
  pointsFromFootprint: number;
  pointsFromStreak: number;
}

/**
 * Calculates current Glow score and level based on real CO2 saved, current streak,
 * and footprint proximity to the Paris 1.5°C benchmark (2,000 kg).
 */
export function calculateGlow(
  totalKgSaved: number,
  streakDays: number,
  userFootprintKg?: number
): GlowState {
  // 1. Points from CO2 saved via completed quests & simulation (max 50 pts)
  // Reaching 250 kg saved = 50 pts
  const pointsFromSavings = Math.min(50, Number(((totalKgSaved / 250) * 50).toFixed(1)));

  // 2. Points from Footprint proximity to Paris 2.0 t target (max 40 pts)
  let pointsFromFootprint = 20;
  if (userFootprintKg !== undefined) {
    if (userFootprintKg <= 2000) {
      pointsFromFootprint = 40; // Compatible with Paris 1.5C
    } else if (userFootprintKg <= 2500) {
      pointsFromFootprint = 30;
    } else if (userFootprintKg <= 3500) {
      pointsFromFootprint = 20;
    } else if (userFootprintKg <= 5000) {
      pointsFromFootprint = 10;
    } else {
      pointsFromFootprint = 5;
    }
  }

  // 3. Points from Streak consistency (max 10 pts)
  let pointsFromStreak = 0;
  if (streakDays >= 7) {
    pointsFromStreak = 10;
  } else if (streakDays >= 3) {
    pointsFromStreak = 6;
  } else if (streakDays >= 1) {
    pointsFromStreak = 3;
  }

  // Calculate total score (clamped between 10 and 100)
  const rawScore = pointsFromSavings + pointsFromFootprint + pointsFromStreak;
  const score = Math.max(10, Math.min(100, Math.round(rawScore)));

  // Determine current level
  const currentLevel =
    GLOW_LEVELS.find((l) => score >= l.minScore && score <= l.maxScore) ??
    GLOW_LEVELS[GLOW_LEVELS.length - 1];

  // Calculate progress within level
  const range = currentLevel.maxScore - currentLevel.minScore;
  const progressToNext =
    range > 0
      ? Math.min(100, Math.round(((score - currentLevel.minScore) / range) * 100))
      : 100;

  // Intensity factor for SVG blur and pulse animation
  const intensity = Number((0.2 + (score / 100) * 0.8).toFixed(2));

  return {
    score,
    level: currentLevel,
    progressToNext,
    intensity,
    pointsFromSavings,
    pointsFromFootprint,
    pointsFromStreak,
  };
}
