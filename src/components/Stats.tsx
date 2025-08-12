
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Trash2, RotateCcw, Clock, Target } from "lucide-react";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useAchievements } from "@/hooks/useAchievements";
import { Achievement } from "@/types/achievements";

const Stats: React.FC = () => {
  const { leaderboard, clearLeaderboard } = useLeaderboard();
  const { 
    achievements, 
    gameStats, 
    getUnlockedCount, 
    getTotalCount, 
    getProgressPercentage,
    resetAchievements 
  } = useAchievements();

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy': return 'text-green-500';
      case 'medium': return 'text-yellow-500';
      case 'hard': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'score': return 'text-yellow-500';
      case 'gameplay': return 'text-blue-500';
      case 'special': return 'text-purple-500';
      default: return 'text-gray-500';
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    } else if (minutes > 0) {
      return `${minutes}m ${secs}s`;
    }
    return `${secs}s`;
  };

  const groupedAchievements = achievements.reduce((groups, achievement) => {
    const category = achievement.category;
    if (!groups[category]) {
      groups[category] = [];
    }
    groups[category].push(achievement);
    return groups;
  }, {} as Record<string, Achievement[]>);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon" className="relative">
          <Trophy className="h-4 w-4" />
          {getUnlockedCount() > 0 && (
            <span className="absolute -top-1 -right-1 bg-yellow-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              {getUnlockedCount()}
            </span>
          )}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-500" />
            Statistics & Achievements
          </DialogTitle>
          <DialogDescription>
            View your performance and unlock achievements
          </DialogDescription>
        </DialogHeader>
        
        <Tabs defaultValue="leaderboard" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
          </TabsList>
          
          <TabsContent value="leaderboard" className="space-y-4">
            <div className="space-y-4">
              {leaderboard.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No scores yet. Start playing to set your first record!
                </p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.map((entry, index) => (
                    <div
                      key={`${entry.score}-${entry.date}-${index}`}
                      className="flex items-center justify-between p-3 bg-muted rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-lg w-6">
                          {index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`}
                        </span>
                        <div>
                          <div className="font-semibold">{entry.score.toLocaleString()} pts</div>
                          <div className="text-sm text-muted-foreground">{entry.date}</div>
                        </div>
                      </div>
                      <span className={`text-sm font-medium capitalize ${getDifficultyColor(entry.difficulty)}`}>
                        {entry.difficulty}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              
              {leaderboard.length > 0 && (
                <div className="pt-4 border-t">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={clearLeaderboard}
                    className="w-full text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Clear Leaderboard
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>
          
          <TabsContent value="achievements" className="space-y-4">
            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{getUnlockedCount()} of {getTotalCount()} ({getProgressPercentage()}%)</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${getProgressPercentage()}%` }}
                />
              </div>
            </div>

            {/* Game Statistics */}
            <div className="grid grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
              <div className="text-center">
                <div className="text-xl font-bold">{gameStats.gamesPlayed}</div>
                <div className="text-xs text-muted-foreground">Games</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{gameStats.highScore.toLocaleString()}</div>
                <div className="text-xs text-muted-foreground">High Score</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{formatTime(gameStats.totalTimePlayed)}</div>
                <div className="text-xs text-muted-foreground">Time</div>
              </div>
              <div className="text-center">
                <div className="text-xl font-bold">{gameStats.totalFoodEaten}</div>
                <div className="text-xs text-muted-foreground">Food</div>
              </div>
            </div>

            {/* Achievement Categories */}
            <div className="space-y-4">
              {Object.entries(groupedAchievements).map(([category, categoryAchievements]) => (
                <div key={category}>
                  <h3 className={`font-semibold capitalize mb-2 text-sm ${getCategoryColor(category)}`}>
                    {category}
                  </h3>
                  <div className="grid gap-2">
                    {categoryAchievements.map((achievement) => (
                      <div
                        key={achievement.id}
                        className={`p-3 rounded-lg border transition-all ${
                          achievement.unlocked 
                            ? 'bg-muted border-yellow-500/50' 
                            : 'bg-background border-muted opacity-60'
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="text-lg">{achievement.icon}</div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="font-medium text-sm truncate">{achievement.name}</h4>
                              <span className={`text-xs px-1 py-0.5 rounded ${getDifficultyColor(achievement.difficulty)}`}>
                                {achievement.difficulty[0].toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {achievement.description}
                            </p>
                            {achievement.unlocked && achievement.unlockedAt && (
                              <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                                <Clock className="h-3 w-3" />
                                {new Date(achievement.unlockedAt).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                          {achievement.unlocked && (
                            <div className="text-green-500">
                              <Target className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Reset Button */}
            <div className="pt-4 border-t">
              <Button
                variant="outline"
                size="sm"
                onClick={resetAchievements}
                className="w-full text-red-600 hover:text-red-700"
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset All Stats
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
};

export default Stats;
