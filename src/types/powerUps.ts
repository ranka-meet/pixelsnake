
export type PowerUpType = "invincibility" | "scoreMultiplier" | "slowMotion" | "ghostMode";

export interface PowerUp {
  id: string;
  type: PowerUpType;
  x: number;
  y: number;
  duration: number; // in seconds
  points: number;
  icon: string;
  color: string;
}

export interface ActivePowerUp {
  type: PowerUpType;
  timeRemaining: number;
  multiplier?: number;
}

export const POWER_UP_CONFIGS: Record<PowerUpType, {
  name: string;
  description: string;
  icon: string;
  color: string;
  duration: number;
  points: number;
  spawnChance: number;
}> = {
  invincibility: {
    name: "Invincibility",
    description: "Pass through walls and yourself!",
    icon: "🛡️",
    color: "bg-cyan-500",
    duration: 5,
    points: 30,
    spawnChance: 0.03
  },
  scoreMultiplier: {
    name: "Score Multiplier",
    description: "Double your points for a short time!",
    icon: "✨",
    color: "bg-pink-500",
    duration: 8,
    points: 25,
    spawnChance: 0.04
  },
  slowMotion: {
    name: "Slow Motion",
    description: "Time moves slower, easier control!",
    icon: "🐌",
    color: "bg-orange-500",
    duration: 6,
    points: 20,
    spawnChance: 0.05
  },
  ghostMode: {
    name: "Ghost Mode",
    description: "Phase through your own body!",
    icon: "👻",
    color: "bg-purple-500",
    duration: 4,
    points: 35,
    spawnChance: 0.025
  }
};
