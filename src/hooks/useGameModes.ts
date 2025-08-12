
import { useState, useEffect, useCallback } from 'react';
import { GameMode, GAME_MODES } from '@/types/gameModes';

export const useGameModes = () => {
  const [currentMode, setCurrentMode] = useState<GameMode>("classic");
  const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  
  // Initialize time for time attack mode
  const initializeMode = useCallback((mode: GameMode) => {
    console.log("useGameModes: Changing mode to:", mode);
    setCurrentMode(mode);
    setGameActive(false);
    setIsPaused(false);
    if (mode === "timeAttack") {
      setTimeRemaining(GAME_MODES.timeAttack.timeLimit!);
      console.log("useGameModes: Setting time remaining to:", GAME_MODES.timeAttack.timeLimit);
    } else {
      setTimeRemaining(null);
    }
  }, []);

  // Timer for time attack mode - simplified and fixed
  useEffect(() => {
    let timer: NodeJS.Timeout | null = null;
    
    if (currentMode === "timeAttack" && gameActive && !isPaused && timeRemaining !== null && timeRemaining > 0) {
      console.log("useGameModes: Starting timer with", timeRemaining, "seconds remaining");
      timer = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev === null || prev <= 1) {
            console.log("useGameModes: Time's up! Ending game");
            setGameActive(false);
            return 0;
          }
          const newTime = prev - 1;
          console.log("useGameModes: Time remaining:", newTime);
          return newTime;
        });
      }, 1000);
    }

    return () => {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  }, [currentMode, gameActive, isPaused, timeRemaining]);

  const startGame = () => {
    console.log("useGameModes: Starting game in mode:", currentMode);
    setGameActive(true);
    setIsPaused(false);
    if (currentMode === "timeAttack") {
      const timeLimit = GAME_MODES.timeAttack.timeLimit!;
      setTimeRemaining(timeLimit);
      console.log("useGameModes: Reset timer to:", timeLimit);
    }
  };

  const endGame = () => {
    console.log("useGameModes: Ending game");
    setGameActive(false);
    setIsPaused(false);
  };

  const pauseGame = (paused: boolean) => {
    console.log("useGameModes: Setting pause to:", paused);
    setIsPaused(paused);
  };

  const isTimeUp = currentMode === "timeAttack" && timeRemaining === 0;

  return {
    currentMode,
    setCurrentMode: initializeMode,
    timeRemaining,
    gameActive,
    isPaused,
    startGame,
    endGame,
    pauseGame,
    isTimeUp,
    modeConfig: GAME_MODES[currentMode]
  };
};
