
import { Food, FoodType, Position, DifficultySettings } from "@/types/game";

export const generateFood = (
  snake: Position[],
  gridSize: number,
  settings: DifficultySettings
): Food => {
  const getRandomPosition = (): Position => ({
    x: Math.floor(Math.random() * gridSize),
    y: Math.floor(Math.random() * gridSize),
  });

  let newFood = getRandomPosition();
  
  // Make sure food doesn't spawn on snake
  while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
    newFood = getRandomPosition();
  }

  // Determine food type based on probability
  const rand = Math.random();
  let foodType: FoodType = "normal";
  
  if (rand < settings.goldenFoodChance) {
    foodType = "golden";
  } else if (rand < settings.goldenFoodChance + settings.specialFoodChance / 2) {
    foodType = "speed";
  } else if (rand < settings.goldenFoodChance + settings.specialFoodChance) {
    foodType = "bonus";
  }

  return {
    ...newFood,
    type: foodType,
    points: getFoodPoints(foodType),
    effect: getFoodEffect(foodType),
  };
};

export const getFoodPoints = (type: FoodType): number => {
  switch (type) {
    case "golden":
      return 25;
    case "speed":
      return 15;
    case "bonus":
      return 20;
    default:
      return 10;
  }
};

export const getFoodEffect = (type: FoodType): "speed" | "bonus" | undefined => {
  switch (type) {
    case "speed":
      return "speed";
    case "bonus":
      return "bonus";
    default:
      return undefined;
  }
};

export const getFoodColor = (type: FoodType): string => {
  switch (type) {
    case "golden":
      return "bg-yellow-500";
    case "speed":
      return "bg-blue-500";
    case "bonus":
      return "bg-purple-500";
    default:
      return "bg-food";
  }
};
