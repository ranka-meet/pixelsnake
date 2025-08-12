
export type Direction = "UP" | "DOWN" | "LEFT" | "RIGHT";
export type Position = { x: number; y: number };

export type FoodType = "normal" | "golden" | "speed" | "bonus";

export interface Food extends Position {
  type: FoodType;
  points: number;
  effect?: "speed" | "bonus";
}

export type Difficulty = "easy" | "medium" | "hard";

export interface DifficultySettings {
  baseSpeed: number;
  speedIncrease: number;
  goldenFoodChance: number;
  specialFoodChance: number;
}

export const DIFFICULTY_SETTINGS: Record<Difficulty, DifficultySettings> = {
  easy: {
    baseSpeed: 200,
    speedIncrease: 5,
    goldenFoodChance: 0.1,
    specialFoodChance: 0.15,
  },
  medium: {
    baseSpeed: 150,
    speedIncrease: 8,
    goldenFoodChance: 0.08,
    specialFoodChance: 0.12,
  },
  hard: {
    baseSpeed: 100,
    speedIncrease: 12,
    goldenFoodChance: 0.05,
    specialFoodChance: 0.08,
  },
};
