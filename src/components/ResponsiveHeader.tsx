
import React from 'react';
import { useIsMobile } from "@/hooks/use-mobile";
import GameInfo from "@/components/GameInfo";
import GameSettings from "@/components/GameSettings";
import Stats from "@/components/Stats";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Difficulty } from "@/types/game";
import { GameMode } from "@/types/gameModes";

interface ResponsiveHeaderProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  gameActive: boolean;
  isPaused: boolean;
}

const ResponsiveHeader: React.FC<ResponsiveHeaderProps> = ({
  difficulty,
  onDifficultyChange,
  gameMode,
  onGameModeChange,
  gameActive,
  isPaused,
}) => {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div className="fixed top-2 left-2 right-2 z-50">
        <div className="flex justify-between items-start">
          <div className="flex flex-col gap-1">
            <GameInfo />
            <GameSettings 
              difficulty={difficulty} 
              onDifficultyChange={onDifficultyChange}
              gameMode={gameMode}
              onGameModeChange={onGameModeChange}
              gameActive={gameActive}
              isPaused={isPaused}
            />
          </div>
          <div className="flex flex-col gap-1">
            <Stats />
            <ThemeToggle />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed top-4 right-4 flex gap-2">
      <GameInfo />
      <GameSettings 
        difficulty={difficulty} 
        onDifficultyChange={onDifficultyChange}
        gameMode={gameMode}
        onGameModeChange={onGameModeChange}
        gameActive={gameActive}
        isPaused={isPaused}
      />
      <Stats />
      <ThemeToggle />
    </div>
  );
};

export default ResponsiveHeader;
