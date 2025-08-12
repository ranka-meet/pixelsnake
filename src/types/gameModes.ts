
export type GameMode = "classic" | "timeAttack" | "survival" | "speedRun" | "zen";

export interface GameModeConfig {
  name: string;
  description: string;
  icon: string;
  timeLimit?: number; // seconds for time attack
  wallWrapping: boolean;
  speedMultiplier: number;
  goldenFoodChance: number; // 0-1 probability
  speedIncreaseRate: number; // how fast speed increases
}

export const GAME_MODES: Record<GameMode, GameModeConfig> = {
  classic: {
    name: "Classic",
    description: "Traditional snake game with wall wrapping",
    icon: "🐍",
    wallWrapping: true,
    speedMultiplier: 1,
    goldenFoodChance: 0.15,
    speedIncreaseRate: 1
  },
  timeAttack: {
    name: "Time Attack",
    description: "Score as many points as possible within the time limit",
    icon: "⏱️",
    timeLimit: 60,
    wallWrapping: true,
    speedMultiplier: 1.3,
    goldenFoodChance: 0.3,
    speedIncreaseRate: 1.8
  },
  survival: {
    name: "Survival",
    description: "Walls are deadly - no wrapping, survive as long as possible",
    icon: "💀",
    wallWrapping: false,
    speedMultiplier: 0.9,
    goldenFoodChance: 0.2,
    speedIncreaseRate: 0.8
  },
  speedRun: {
    name: "Speed Run",
    description: "Speed increases gradually - test your reflexes",
    icon: "⚡",
    wallWrapping: true,
    speedMultiplier: 1.2,
    goldenFoodChance: 0.1,
    speedIncreaseRate: 1.5
  },
  zen: {
    name: "Zen Mode",
    description: "Relaxing gameplay with slower pace and more golden food",
    icon: "🧘",
    wallWrapping: true,
    speedMultiplier: 0.6,
    goldenFoodChance: 0.5,
    speedIncreaseRate: 0.3
  }
};
