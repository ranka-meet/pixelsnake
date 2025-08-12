
export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  condition: (stats: GameStats) => boolean;
  unlocked: boolean;
  unlockedAt?: string;
  category: 'score' | 'gameplay' | 'special';
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface GameStats {
  totalScore: number;
  gamesPlayed: number;
  highScore: number;
  totalFoodEaten: number;
  goldenFoodEaten: number;
  speedBoostsUsed: number;
  totalTimePlayed: number; // in seconds
  longestGame: number; // in seconds
  perfectGames: number; // games without hitting walls
  difficulty: string;
}

export const ACHIEVEMENTS: Achievement[] = [
  // Score Achievements
  {
    id: 'first_score',
    name: 'First Bite',
    description: 'Score your first 10 points',
    icon: '🍎',
    condition: (stats) => stats.totalScore >= 10,
    unlocked: false,
    category: 'score',
    difficulty: 'easy'
  },
  {
    id: 'century',
    name: 'Century',
    description: 'Score 100 points in a single game',
    icon: '💯',
    condition: (stats) => stats.highScore >= 100,
    unlocked: false,
    category: 'score',
    difficulty: 'easy'
  },
  {
    id: 'half_thousand',
    name: 'Big Snake',
    description: 'Score 500 points in a single game',
    icon: '🐍',
    condition: (stats) => stats.highScore >= 500,
    unlocked: false,
    category: 'score',
    difficulty: 'medium'
  },
  {
    id: 'thousand',
    name: 'Snake Master',
    description: 'Score 1000 points in a single game',
    icon: '👑',
    condition: (stats) => stats.highScore >= 1000,
    unlocked: false,
    category: 'score',
    difficulty: 'hard'
  },
  
  // Gameplay Achievements
  {
    id: 'dedicated_player',
    name: 'Dedicated Player',
    description: 'Play 10 games',
    icon: '🎮',
    condition: (stats) => stats.gamesPlayed >= 10,
    unlocked: false,
    category: 'gameplay',
    difficulty: 'easy'
  },
  {
    id: 'golden_hunter',
    name: 'Golden Hunter',
    description: 'Eat 5 golden apples',
    icon: '🟡',
    condition: (stats) => stats.goldenFoodEaten >= 5,
    unlocked: false,
    category: 'gameplay',
    difficulty: 'medium'
  },
  {
    id: 'speed_demon',
    name: 'Speed Demon',
    description: 'Use 10 speed boosts',
    icon: '⚡',
    condition: (stats) => stats.speedBoostsUsed >= 10,
    unlocked: false,
    category: 'gameplay',
    difficulty: 'medium'
  },
  
  // Special Achievements
  {
    id: 'marathon',
    name: 'Marathon Runner',
    description: 'Play for 5 minutes in a single game',
    icon: '🏃',
    condition: (stats) => stats.longestGame >= 300,
    unlocked: false,
    category: 'special',
    difficulty: 'hard'
  },
  {
    id: 'perfectionist',
    name: 'Perfectionist',
    description: 'Complete 3 perfect games (no wall hits)',
    icon: '✨',
    condition: (stats) => stats.perfectGames >= 3,
    unlocked: false,
    category: 'special',
    difficulty: 'hard'
  }
];
