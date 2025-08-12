
import { useState, useEffect } from 'react';

export interface LeaderboardEntry {
  score: number;
  date: string;
  difficulty: string;
}

export const useLeaderboard = () => {
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('snake-leaderboard');
    if (saved) {
      setLeaderboard(JSON.parse(saved));
    }
  }, []);

  const addScore = (score: number, difficulty: string) => {
    const newEntry: LeaderboardEntry = {
      score,
      date: new Date().toLocaleDateString(),
      difficulty
    };

    const updatedLeaderboard = [...leaderboard, newEntry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 10); // Keep only top 10

    setLeaderboard(updatedLeaderboard);
    localStorage.setItem('snake-leaderboard', JSON.stringify(updatedLeaderboard));
  };

  const isHighScore = (score: number) => {
    return leaderboard.length < 10 || score > leaderboard[leaderboard.length - 1]?.score;
  };

  const clearLeaderboard = () => {
    setLeaderboard([]);
    localStorage.removeItem('snake-leaderboard');
  };

  return {
    leaderboard,
    addScore,
    isHighScore,
    clearLeaderboard
  };
};
