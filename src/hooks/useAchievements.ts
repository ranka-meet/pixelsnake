
import { useState, useEffect, useCallback } from 'react';
import { Achievement, GameStats, ACHIEVEMENTS } from '@/types/achievements';
import { useToast } from '@/hooks/use-toast';

export const useAchievements = () => {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [gameStats, setGameStats] = useState<GameStats>({
    totalScore: 0,
    gamesPlayed: 0,
    highScore: 0,
    totalFoodEaten: 0,
    goldenFoodEaten: 0,
    speedBoostsUsed: 0,
    totalTimePlayed: 0,
    longestGame: 0,
    perfectGames: 0,
    difficulty: 'medium'
  });
  
  const { toast } = useToast();

  // Load achievements and stats from localStorage
  useEffect(() => {
    const savedAchievements = localStorage.getItem('snake-achievements');
    const savedStats = localStorage.getItem('snake-game-stats');
    
    if (savedAchievements) {
      setAchievements(JSON.parse(savedAchievements));
    } else {
      setAchievements([...ACHIEVEMENTS]);
    }
    
    if (savedStats) {
      setGameStats(JSON.parse(savedStats));
    }
  }, []);

  // Save to localStorage whenever achievements or stats change
  useEffect(() => {
    localStorage.setItem('snake-achievements', JSON.stringify(achievements));
  }, [achievements]);

  useEffect(() => {
    localStorage.setItem('snake-game-stats', JSON.stringify(gameStats));
  }, [gameStats]);

  // Check for newly unlocked achievements
  const checkAchievements = useCallback(() => {
    const newlyUnlocked: Achievement[] = [];
    
    setAchievements(prev => {
      const updated = prev.map(achievement => {
        if (!achievement.unlocked && achievement.condition(gameStats)) {
          const unlockedAchievement = {
            ...achievement,
            unlocked: true,
            unlockedAt: new Date().toISOString()
          };
          newlyUnlocked.push(unlockedAchievement);
          return unlockedAchievement;
        }
        return achievement;
      });
      
      return updated;
    });

    // Show toast notifications for new achievements
    newlyUnlocked.forEach(achievement => {
      toast({
        title: `🏆 Achievement Unlocked!`,
        description: `${achievement.icon} ${achievement.name}: ${achievement.description}`,
      });
    });
  }, [gameStats, toast]);

  // Update game stats
  const updateStats = useCallback((updates: Partial<GameStats>) => {
    setGameStats(prev => ({ ...prev, ...updates }));
  }, []);

  // Track game completion
  const recordGameEnd = useCallback((score: number, gameTime: number, difficulty: string, foodEaten: number, goldenFood: number, speedBoosts: number, hitWall: boolean) => {
    updateStats({
      gamesPlayed: gameStats.gamesPlayed + 1,
      totalScore: gameStats.totalScore + score,
      highScore: Math.max(gameStats.highScore, score),
      totalFoodEaten: gameStats.totalFoodEaten + foodEaten,
      goldenFoodEaten: gameStats.goldenFoodEaten + goldenFood,
      speedBoostsUsed: gameStats.speedBoostsUsed + speedBoosts,
      totalTimePlayed: gameStats.totalTimePlayed + gameTime,
      longestGame: Math.max(gameStats.longestGame, gameTime),
      perfectGames: gameStats.perfectGames + (hitWall ? 0 : 1),
      difficulty
    });
  }, [gameStats, updateStats]);

  // Check achievements whenever stats change
  useEffect(() => {
    checkAchievements();
  }, [checkAchievements]);

  const getUnlockedCount = () => achievements.filter(a => a.unlocked).length;
  const getTotalCount = () => achievements.length;
  const getProgressPercentage = () => Math.round((getUnlockedCount() / getTotalCount()) * 100);

  const resetAchievements = () => {
    setAchievements([...ACHIEVEMENTS]);
    setGameStats({
      totalScore: 0,
      gamesPlayed: 0,
      highScore: 0,
      totalFoodEaten: 0,
      goldenFoodEaten: 0,
      speedBoostsUsed: 0,
      totalTimePlayed: 0,
      longestGame: 0,
      perfectGames: 0,
      difficulty: 'medium'
    });
    localStorage.removeItem('snake-achievements');
    localStorage.removeItem('snake-game-stats');
  };

  return {
    achievements,
    gameStats,
    recordGameEnd,
    updateStats,
    getUnlockedCount,
    getTotalCount,
    getProgressPercentage,
    resetAchievements
  };
};
