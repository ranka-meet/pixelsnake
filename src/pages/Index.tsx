
import GameBoard from "@/components/GameBoard";
import GameModeSelector from "@/components/GameModeSelector";
import ResponsiveHeader from "@/components/ResponsiveHeader";
import { useIsMobile } from "@/hooks/use-mobile";
import { useGameModes } from "@/hooks/useGameModes";
import { useState, useEffect } from "react";
import { Difficulty } from "@/types/game";

const Index = () => {
  const isMobile = useIsMobile();
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const gameModes = useGameModes();
  const [restartGameTrigger, setRestartGameTrigger] = useState(0);
  
  // Adjust grid and cell size based on device
  const gridSize = isMobile ? 12 : 15;
  const cellSize = isMobile ? 20 : 25;

  const handleGameModeChange = (mode: any) => {
    console.log("Index: Changing game mode to:", mode);
    gameModes.setCurrentMode(mode);
    // Trigger game restart when mode changes
    setRestartGameTrigger(prev => prev + 1);
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    console.log("Index: Changing difficulty to:", newDifficulty);
    setDifficulty(newDifficulty);
  };

  const handlePauseChange = (paused: boolean) => {
    console.log("Index: Pause state changed to:", paused);
    gameModes.pauseGame(paused);
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center bg-background transition-colors duration-300 ${
      isMobile ? 'pt-20 pb-4' : 'pt-8 pb-8'
    }`}>
      <ResponsiveHeader
        difficulty={difficulty}
        onDifficultyChange={handleDifficultyChange}
        gameMode={gameModes.currentMode}
        onGameModeChange={handleGameModeChange}
        gameActive={gameModes.gameActive}
        isPaused={gameModes.isPaused}
      />

      <div className={`text-center ${isMobile ? 'mb-3' : 'mb-4'}`}>
        <h1 className={`font-bold text-foreground ${isMobile ? 'text-2xl' : 'text-4xl'}`}>
          Pixel Snake
        </h1>
      </div>
      
      {/* Game Mode Display */}
      <div className={`flex items-center gap-2 sm:gap-4 ${isMobile ? 'mb-3 px-4' : 'mb-4'}`}>
        <GameModeSelector
          currentMode={gameModes.currentMode}
          onModeChange={handleGameModeChange}
          gameActive={gameModes.gameActive}
          isPaused={gameModes.isPaused}
        />
        {gameModes.currentMode === "timeAttack" && gameModes.timeRemaining !== null && (
          <div className={`flex items-center gap-1 sm:gap-2 font-bold px-2 sm:px-3 py-1 rounded-lg ${
            isMobile ? 'text-sm' : 'text-lg'
          } ${
            gameModes.timeRemaining <= 10 ? 'bg-red-500/20 text-red-500 animate-pulse' : 
            gameModes.timeRemaining <= 30 ? 'bg-yellow-500/20 text-yellow-500' : 
            'bg-blue-500/20 text-blue-500'
          }`}>
            <span className={isMobile ? 'text-xs' : 'text-base'}>⏱️</span>
            <span>{formatTime(gameModes.timeRemaining)}</span>
          </div>
        )}
      </div>
      
      <div className={`w-full max-w-md ${isMobile ? 'px-2' : 'px-4'}`}>
        <GameBoard 
          key={restartGameTrigger}
          gridSize={gridSize} 
          cellSize={cellSize}
          difficulty={difficulty}
          gameMode={gameModes.currentMode}
          onGameStart={gameModes.startGame}
          onGameEnd={gameModes.endGame}
          isTimeUp={gameModes.isTimeUp}
          timeRemaining={gameModes.timeRemaining}
          onPauseChange={handlePauseChange}
        />

        {!isMobile && (
          <div className="mt-8 text-center text-sm text-muted-foreground">
            <p>&copy; {new Date().getFullYear()} Pixel Snake</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Index;
