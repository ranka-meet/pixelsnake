import React, { useState, useEffect, useRef, useCallback } from "react";
import { useToast } from "@/components/ui/use-toast";
import GameSettings from "./GameSettings";
import ParticleEffect from "./ParticleEffect";
import { Direction, Position, Food, Difficulty, DIFFICULTY_SETTINGS } from "@/types/game";
import { GameMode, GAME_MODES } from "@/types/gameModes";
import { generateFood, getFoodColor } from "@/utils/foodUtils";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { useSoundEffects } from "@/hooks/useSoundEffects";
import { useAchievements } from "@/hooks/useAchievements";
import { Pause, Play, RotateCcw } from "lucide-react";
import MobileControls from "./MobileControls";
import { ScreenShake, SnakeTrail, PowerUpGlow } from "./VisualEffects";
import { usePowerUps } from "@/hooks/usePowerUps";
import { POWER_UP_CONFIGS } from "@/types/powerUps";

interface GameBoardProps {
  gridSize?: number;
  cellSize?: number;
  difficulty: Difficulty;
  gameMode: GameMode;
  onGameStart: () => void;
  onGameEnd: () => void;
  isTimeUp: boolean;
  timeRemaining: number | null;
  onPauseChange?: (paused: boolean) => void;
}

interface ParticleProps {
  id: number;
  x: number;
  y: number;
  color: string;
}

const GameBoard: React.FC<GameBoardProps> = ({
  gridSize = 15,
  cellSize = 20,
  difficulty,
  gameMode,
  onGameStart,
  onGameEnd,
  isTimeUp,
  timeRemaining,
  onPauseChange,
}) => {
  const [snake, setSnake] = useState<Position[]>([{ x: 7, y: 7 }]);
  const [food, setFood] = useState<Food>({ x: 5, y: 5, type: "normal", points: 10 });
  const [direction, setDirection] = useState<Direction>("RIGHT");
  const [gameOver, setGameOver] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [touchStart, setTouchStart] = useState<Position | null>(null);
  const [currentSpeed, setCurrentSpeed] = useState<number>(DIFFICULTY_SETTINGS.medium.baseSpeed);
  const [speedBoostActive, setSpeedBoostActive] = useState<boolean>(false);
  const [speedBoostTimer, setSpeedBoostTimer] = useState<number>(0);
  const [autoRestartTimer, setAutoRestartTimer] = useState<number>(0);
  const [particles, setParticles] = useState<ParticleProps[]>([]);
  const [gameOverProcessed, setGameOverProcessed] = useState<boolean>(false);
  
  // Game tracking for achievements
  const [gameStartTime, setGameStartTime] = useState<number>(0);
  const [foodEaten, setFoodEaten] = useState<number>(0);
  const [goldenFoodEaten, setGoldenFoodEaten] = useState<number>(0);
  const [speedBoostsUsed, setSpeedBoostsUsed] = useState<number>(0);
  const [hitWall, setHitWall] = useState<boolean>(false);
  
  const [shake, setShake] = useState<{ intensity: number; duration: number } | null>(null);
  const [trailPositions, setTrailPositions] = useState<Position[]>([]);
  
  const { toast } = useToast();
  const { addScore, isHighScore } = useLeaderboard();
  const { recordGameEnd } = useAchievements();
  const sounds = useSoundEffects();
  const gameLoopRef = useRef<number | null>(null);
  const directionRef = useRef<Direction>(direction);
  const speedBoostRef = useRef<number | null>(null);
  const autoRestartRef = useRef<number | null>(null);
  
  const powerUps = usePowerUps();
  
  // Get current game mode configuration
  const modeConfig = GAME_MODES[gameMode];
  
  console.log(`GameBoard: Current mode is ${gameMode}`, modeConfig);
  
  // Update the direction ref whenever direction changes
  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  // Initialize game on mount and mode changes
  useEffect(() => {
    console.log(`GameBoard: Initializing game for mode: ${gameMode}`);
    restartGame();
  }, [gameMode]); // Restart when game mode changes

  // Update speed when difficulty or game mode changes
  useEffect(() => {
    const baseSpeed = DIFFICULTY_SETTINGS[difficulty].baseSpeed;
    const newSpeed = Math.max(30, Math.floor(baseSpeed / modeConfig.speedMultiplier));
    setCurrentSpeed(newSpeed);
    console.log(`GameBoard: Speed updated for ${gameMode} mode: ${newSpeed} (base: ${baseSpeed}, multiplier: ${modeConfig.speedMultiplier})`);
  }, [difficulty, gameMode, modeConfig.speedMultiplier]);

  // Handle time up for time attack mode
  useEffect(() => {
    if (isTimeUp && !gameOver) {
      console.log("GameBoard: Time's up! Ending game");
      setGameOver(true);
      onGameEnd();
    }
  }, [isTimeUp, gameOver, onGameEnd]);

  // Generate initial food with mode-specific settings
  const generateInitialFood = useCallback((): Food => {
    const difficultyConfig = {
      ...DIFFICULTY_SETTINGS[difficulty],
      goldenFoodChance: modeConfig.goldenFoodChance,
    };
    console.log(`GameBoard: Generating food with golden chance: ${modeConfig.goldenFoodChance}`);
    return generateFood(snake, gridSize, difficultyConfig);
  }, [snake, gridSize, difficulty, modeConfig.goldenFoodChance]);

  // Game restart function
  const restartGame = () => {
    const initialSnake = [{ x: Math.floor(gridSize / 2), y: Math.floor(gridSize / 2) }];
    setSnake(initialSnake);
    const difficultyConfig = {
      ...DIFFICULTY_SETTINGS[difficulty],
      goldenFoodChance: modeConfig.goldenFoodChance,
    };
    setFood(generateFood(initialSnake, gridSize, difficultyConfig));
    setDirection("RIGHT");
    setGameOver(false);
    setScore(0);
    setIsPaused(false);
    const baseSpeed = DIFFICULTY_SETTINGS[difficulty].baseSpeed;
    setCurrentSpeed(Math.max(30, Math.floor(baseSpeed / modeConfig.speedMultiplier)));
    setSpeedBoostActive(false);
    setSpeedBoostTimer(0);
    setAutoRestartTimer(0);
    setParticles([]);
    setGameOverProcessed(false);
    
    // Reset game tracking
    setGameStartTime(Date.now());
    setFoodEaten(0);
    setGoldenFoodEaten(0);
    setSpeedBoostsUsed(0);
    setHitWall(false);
    
    setShake(null);
    setTrailPositions([{ x: initialSnake[0].x - 1, y: initialSnake[0].y }, { x: initialSnake[0].x - 2, y: initialSnake[0].y }]);
    
    powerUps.clearPowerUps();
    
    if (speedBoostRef.current) {
      clearTimeout(speedBoostRef.current);
    }
    if (autoRestartRef.current) {
      clearTimeout(autoRestartRef.current);
    }
    if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
      gameLoopRef.current = null;
    }

    console.log(`GameBoard: Game restarted in ${gameMode} mode`);
    onGameStart();
  };

  // Handle game over processing
  useEffect(() => {
    if (gameOver && !gameOverProcessed) {
      setGameOverProcessed(true);
      sounds.gameOver();
      
      // Record game statistics for achievements
      const gameTime = Math.floor((Date.now() - gameStartTime) / 1000);
      recordGameEnd(score, gameTime, difficulty, foodEaten, goldenFoodEaten, speedBoostsUsed, hitWall);
      
      if (isHighScore(score)) {
        addScore(score, difficulty);
        toast({
          title: "🎉 New High Score!",
          description: `Amazing! You scored ${score} points!`,
        });
      } else {
        toast({
          title: "Game Over!",
          description: `Your score: ${score}`,
          variant: "destructive",
        });
      }
    }
  }, [gameOver, gameOverProcessed, score, difficulty, isHighScore, addScore, sounds, toast, gameStartTime, recordGameEnd, foodEaten, goldenFoodEaten, speedBoostsUsed, hitWall]);

  // Create particle effect
  const createParticleEffect = (x: number, y: number, color: string) => {
    const newParticle: ParticleProps = {
      id: Date.now() + Math.random(),
      x: x * cellSize + cellSize / 2,
      y: y * cellSize + cellSize / 2,
      color
    };
    setParticles(prev => [...prev, newParticle]);
  };

  // Remove particle effect
  const removeParticle = (id: number) => {
    setParticles(prev => prev.filter(p => p.id !== id));
  };

  // Auto-restart timer effect
  useEffect(() => {
    if (gameOver) {
      setAutoRestartTimer(3);
      
      const countdown = setInterval(() => {
        setAutoRestartTimer(prev => {
          if (prev <= 1) {
            clearInterval(countdown);
            restartGame();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(countdown);
    }
  }, [gameOver, gridSize, difficulty]);

  // Handle speed boost effect
  const activateSpeedBoost = () => {
    setSpeedBoostActive(true);
    setSpeedBoostTimer(5);
    setSpeedBoostsUsed(prev => prev + 1);
    
    if (speedBoostRef.current) {
      clearTimeout(speedBoostRef.current);
    }
    
    speedBoostRef.current = window.setTimeout(() => {
      setSpeedBoostActive(false);
      setSpeedBoostTimer(0);
    }, 5000);
  };

  // Update speed boost timer
  useEffect(() => {
    if (speedBoostActive && speedBoostTimer > 0) {
      const timer = setTimeout(() => {
        setSpeedBoostTimer(prev => prev - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [speedBoostActive, speedBoostTimer]);

  // Handle key presses for direction change and restart
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();

      // Handle space key for pause/restart
      if (key === " ") {
        e.preventDefault();
        if (gameOver) {
          restartGame();
        } else {
          setIsPaused(prev => !prev);
        }
        return;
      }

      if (gameOver) return;

      switch (key) {
        case "arrowup":
        case "w":
          if (directionRef.current !== "DOWN") {
            setDirection("UP");
          }
          break;
        case "arrowdown":
        case "s":
          if (directionRef.current !== "UP") {
            setDirection("DOWN");
          }
          break;
        case "arrowleft":
        case "a":
          if (directionRef.current !== "RIGHT") {
            setDirection("LEFT");
          }
          break;
        case "arrowright":
        case "d":
          if (directionRef.current !== "LEFT") {
            setDirection("RIGHT");
          }
          break;
        default:
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [gameOver, gridSize, difficulty]);

  // Handle touch events for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    if (gameOver) return;
    const touchObj = e.touches[0];
    setTouchStart({
      x: touchObj.clientX,
      y: touchObj.clientY,
    });
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart || gameOver) return;
    
    const touchObj = e.changedTouches[0];
    const deltaX = touchObj.clientX - touchStart.x;
    const deltaY = touchObj.clientY - touchStart.y;
    
    // Determine if the swipe is horizontal or vertical
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (deltaX > 50 && directionRef.current !== "LEFT") {
        setDirection("RIGHT");
      } else if (deltaX < -50 && directionRef.current !== "RIGHT") {
        setDirection("LEFT");
      }
    } else {
      // Vertical swipe
      if (deltaY > 50 && directionRef.current !== "UP") {
        setDirection("DOWN");
      } else if (deltaY < -50 && directionRef.current !== "DOWN") {
        setDirection("UP");
      }
    }
    
    setTouchStart(null);
  };

  // Main game loop
  useEffect(() => {
    if (gameOver || isPaused) {
      if (gameLoopRef.current) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
      return;
    }
    
    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = { ...prevSnake[0] };
        
        // Move head based on direction
        switch (directionRef.current) {
          case "UP":
            head.y -= 1;
            break;
          case "DOWN":
            head.y += 1;
            break;
          case "LEFT":
            head.x -= 1;
            break;
          case "RIGHT":
            head.x += 1;
            break;
        }
        
        // Update trail positions
        setTrailPositions(prev => {
          const newTrail = [head, ...prev.slice(0, 3)];
          return newTrail;
        });
        
        // Handle wall behavior based on game mode and power-ups
        console.log(`GameBoard: Wall wrapping enabled: ${modeConfig.wallWrapping} for mode: ${gameMode}`);
        
        if (modeConfig.wallWrapping) {
          // Wall wrapping for classic, time attack, speed run, zen modes
          if (head.x >= gridSize) head.x = 0;
          if (head.x < 0) head.x = gridSize - 1;
          if (head.y >= gridSize) head.y = 0;
          if (head.y < 0) head.y = gridSize - 1;
        } else {
          // Wall collision for survival mode (unless invincible)
          if (head.x >= gridSize || head.x < 0 || head.y >= gridSize || head.y < 0) {
            if (!powerUps.isInvincible) {
              console.log(`GameBoard: Wall collision in ${gameMode} mode!`);
              setHitWall(true);
              setShake({ intensity: 8, duration: 300 });
              setGameOver(true);
              onGameEnd();
              return prevSnake;
            } else {
              // Wrap around when invincible
              if (head.x >= gridSize) head.x = 0;
              if (head.x < 0) head.x = gridSize - 1;
              if (head.y >= gridSize) head.y = 0;
              if (head.y < 0) head.y = gridSize - 1;
            }
          }
        }
        
        // Check collision with self (unless ghost mode is active)
        const selfCollision = !powerUps.isGhostMode && prevSnake.some(
          (segment, index) => index !== 0 && segment.x === head.x && segment.y === head.y
        );
        
        if (selfCollision) {
          console.log(`GameBoard: Self collision in ${gameMode} mode!`);
          setShake({ intensity: 6, duration: 250 });
          setGameOver(true);
          onGameEnd();
          return prevSnake;
        }
        
        // Check if food is eaten
        const newSnake = [head, ...prevSnake];
        if (head.x === food.x && head.y === food.y) {
          const basePoints = food.points;
          const finalPoints = Math.floor(basePoints * powerUps.scoreMultiplier);
          const newScore = score + finalPoints;
          setScore(newScore);
          setFoodEaten(prev => prev + 1);
          
          if (food.type === 'golden') {
            setGoldenFoodEaten(prev => prev + 1);
          }
          
          // Create particle effect
          createParticleEffect(food.x, food.y, food.type === 'golden' ? '#fbbf24' : 
            food.type === 'speed' ? '#3b82f6' : 
            food.type === 'bonus' ? '#8b5cf6' : '#ef4444');

          // Generate power-up chance
          const newPowerUp = powerUps.generatePowerUp(newSnake, gridSize);
          if (newPowerUp) {
            powerUps.addPowerUp(newPowerUp);
          }
          
          // Handle special food effects and sounds
          if (food.effect === "speed") {
            activateSpeedBoost();
            sounds.speedBoost();
            toast({
              title: "⚡ Speed Boost!",
              description: "Snake moves faster for 5 seconds!",
            });
          } else if (food.type === "golden") {
            sounds.specialFood();
            toast({
              title: "🟡 Golden Apple!",
              description: `+${finalPoints} points! ${powerUps.scoreMultiplier > 1 ? `(${powerUps.scoreMultiplier}x multiplier)` : ''}`,
            });
          } else if (food.type === "bonus") {
            sounds.specialFood();
            toast({
              title: "🟣 Bonus Food!",
              description: `+${finalPoints} points! ${powerUps.scoreMultiplier > 1 ? `(${powerUps.scoreMultiplier}x multiplier)` : ''}`,
            });
          } else {
            sounds.eat();
            if (powerUps.scoreMultiplier > 1) {
              toast({
                title: "🍎 Food Eaten!",
                description: `+${finalPoints} points! (${powerUps.scoreMultiplier}x multiplier)`,
              });
            }
          }
          
          // Generate new food with mode-specific config
          const difficultyConfig = {
            ...DIFFICULTY_SETTINGS[difficulty],
            goldenFoodChance: modeConfig.goldenFoodChance,
          };
          setFood(generateFood(newSnake, gridSize, difficultyConfig));
          
          // Increase speed based on score, difficulty, and mode
          const settings = DIFFICULTY_SETTINGS[difficulty];
          const speedIncrease = settings.speedIncrease * modeConfig.speedIncreaseRate;
          const baseSpeed = Math.max(30, Math.floor(settings.baseSpeed / modeConfig.speedMultiplier));
          const newSpeed = Math.max(20, baseSpeed - Math.floor(newScore / 50) * speedIncrease);
          setCurrentSpeed(newSpeed);
          console.log(`GameBoard: Speed increased to ${newSpeed} (base: ${baseSpeed}, increase rate: ${modeConfig.speedIncreaseRate})`);
        } else {
          // Remove tail if no food eaten
          newSnake.pop();
        }

        // Check power-up collection
        const collectedPowerUp = powerUps.powerUps.find(
          p => p.x === head.x && p.y === head.y
        );
        
        if (collectedPowerUp) {
          powerUps.activatePowerUp(collectedPowerUp);
          const config = POWER_UP_CONFIGS[collectedPowerUp.type];
          sounds.specialFood();
          toast({
            title: `${config.icon} ${config.name}!`,
            description: config.description,
          });
          createParticleEffect(collectedPowerUp.x, collectedPowerUp.y, '#ff00ff');
        }
        
        return newSnake;
      });
    };
    
    // Calculate game speed with mode-specific multipliers and power-ups
    let gameSpeed = currentSpeed;
    if (speedBoostActive) {
      gameSpeed = Math.max(20, currentSpeed * 0.5);
    }
    if (powerUps.isSlowMotion) {
      gameSpeed = Math.max(30, currentSpeed * 1.8);
    }
    
    // Speed Run mode gets progressively faster
    if (gameMode === "speedRun") {
      const speedBoost = Math.floor(score / 30) * 5;
      gameSpeed = Math.max(15, gameSpeed - speedBoost);
    }
    
    console.log(`GameBoard: Game loop speed: ${gameSpeed} (boost active: ${speedBoostActive}, mode: ${gameMode})`);
    gameLoopRef.current = window.setInterval(moveSnake, gameSpeed);
    
    return () => {
      if (gameLoopRef.current !== null) {
        clearInterval(gameLoopRef.current);
        gameLoopRef.current = null;
      }
    };
  }, [gameOver, isPaused, food, currentSpeed, speedBoostActive, gridSize, difficulty, score, toast, sounds, modeConfig, onGameEnd, gameMode, powerUps]);

  // Power-up timer update
  useEffect(() => {
    if (!gameOver && !isPaused) {
      const timer = setInterval(() => {
        powerUps.updatePowerUpTimers();
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [gameOver, isPaused, powerUps]);

  // Update pause state change notification
  useEffect(() => {
    if (onPauseChange) {
      onPauseChange(isPaused);
    }
  }, [isPaused, onPauseChange]);

  // Enhanced direction change handler for mobile controls
  const handleDirectionChange = (newDirection: Direction) => {
    if (gameOver) return;
    setDirection(newDirection);
  };

  return (
    <div 
      className="flex flex-col items-center justify-center"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="mb-4 flex items-center justify-between w-full max-w-[320px]">
        <div className="text-xl">
          Score: {score}
          {speedBoostActive && (
            <span className="ml-2 text-sm text-blue-500 animate-pulse">
              ⚡ {speedBoostTimer}s
            </span>
          )}
          {gameOver && autoRestartTimer > 0 && (
            <div className="text-sm text-muted-foreground mt-1 animate-pulse">
              Auto-restart in {autoRestartTimer}s
            </div>
          )}
        </div>
        <div className="flex gap-2">
          {gameOver && (
            <button
              onClick={restartGame}
              className="bg-primary text-primary-foreground px-4 py-2 rounded hover:opacity-90 transition-opacity"
            >
              Restart
            </button>
          )}
          {!gameOver && (
            <button
              onClick={() => {
                if (gameOver) {
                  restartGame();
                } else {
                  setIsPaused(!isPaused);
                }
              }}
              className="bg-secondary text-secondary-foreground px-4 py-2 rounded hover:opacity-90 transition-opacity"
            >
              {gameOver ? "↻" : isPaused ? "▶" : "⏸"}
            </button>
          )}
        </div>
      </div>
      
      {/* Active Power-ups Display */}
      {powerUps.activePowerUps.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-2 justify-center max-w-[320px]">
          {powerUps.activePowerUps.map((activePowerUp, index) => {
            const config = POWER_UP_CONFIGS[activePowerUp.type];
            return (
              <div
                key={index}
                className={`px-2 py-1 rounded-lg text-xs flex items-center gap-1 ${config.color} text-white animate-pulse`}
              >
                <span>{config.icon}</span>
                <span>{activePowerUp.timeRemaining}s</span>
              </div>
            );
          })}
        </div>
      )}
      
      <div 
        data-game-board
        className={`
          rounded-lg overflow-hidden bg-secondary/10 relative shadow-lg
          ${gameMode === 'survival' 
            ? 'border-4 border-stone-600 bg-gradient-to-br from-stone-700 via-stone-600 to-stone-500' 
            : 'border-2 border-primary/20'
          }
        `}
        style={{
          width: `${gridSize * cellSize}px`,
          height: `${gridSize * cellSize}px`,
          display: "grid",
          gridTemplateColumns: `repeat(${gridSize}, 1fr)`,
          ...(gameMode === 'survival' && {
            backgroundImage: `
              radial-gradient(circle at 25% 25%, rgba(120, 113, 108, 0.3) 2px, transparent 2px),
              radial-gradient(circle at 75% 75%, rgba(87, 83, 78, 0.3) 1px, transparent 1px),
              radial-gradient(circle at 50% 10%, rgba(68, 64, 60, 0.2) 1.5px, transparent 1.5px)
            `,
            backgroundSize: '20px 20px, 15px 15px, 25px 25px'
          })
        }}
      >
        {/* Snake Trail Effect */}
        <SnakeTrail positions={trailPositions} cellSize={cellSize} />
        
        {/* Power-up Glow Effects */}
        {powerUps.powerUps.map(powerUp => (
          <PowerUpGlow
            key={powerUp.id}
            x={powerUp.x}
            y={powerUp.y}
            cellSize={cellSize}
            color={powerUp.color}
          />
        ))}
        
        {[...Array(gridSize * gridSize)].map((_, index) => {
          const x = index % gridSize;
          const y = Math.floor(index / gridSize);
          
          // Check if cell is part of the snake
          const snakeSegmentIndex = snake.findIndex(segment => segment.x === x && segment.y === y);
          const isSnakeHead = snakeSegmentIndex === 0;
          const isSnakeBody = snakeSegmentIndex > 0;
          
          // Check if cell is food
          const isFood = food.x === x && food.y === y;
          
          // Check for power-ups
          const powerUp = powerUps.powerUps.find(p => p.x === x && p.y === y);
          
          // Check if cell is on the border for survival mode
          const isBorder = gameMode === 'survival' && (x === 0 || x === gridSize - 1 || y === 0 || y === gridSize - 1);
          
          return (
            <div
              key={index}
              className={`
                ${isSnakeHead ? `bg-snake border-2 border-snake/70 rounded-sm shadow-sm z-10 relative ${powerUps.isInvincible ? 'animate-pulse border-cyan-400' : ''} ${powerUps.isGhostMode ? 'opacity-70' : ''}` : ""}
                ${isSnakeBody ? `bg-snake/90 z-10 relative ${powerUps.isGhostMode ? 'opacity-50' : ''}` : ""}
                ${isFood ? `${getFoodColor(food.type)} animate-pulse shadow-lg rounded-sm z-10 relative` : ""}
                ${powerUp ? `${powerUp.color} animate-bounce shadow-lg rounded-sm z-10 relative` : ""}
                ${isBorder ? "bg-stone-800 border border-stone-900" : ""}
                ${!isSnakeHead && !isSnakeBody && !isFood && !powerUp && !isBorder ? "border-grid/5 border" : ""}
              `}
              style={{
                width: `${cellSize}px`,
                height: `${cellSize}px`,
                ...(isBorder && {
                  backgroundImage: `
                    radial-gradient(circle at 30% 30%, #44403c 2px, transparent 2px),
                    radial-gradient(circle at 70% 70%, #57534e 1px, transparent 1px)
                  `,
                  backgroundSize: '8px 8px, 6px 6px'
                })
              }}
            >
              {powerUp && (
                <div className="flex items-center justify-center h-full text-lg">
                  {powerUp.icon}
                </div>
              )}
            </div>
          );
        })}
        
        {/* Particle Effects */}
        {particles.map(particle => (
          <ParticleEffect
            key={particle.id}
            x={particle.x}
            y={particle.y}
            color={particle.color}
            onComplete={() => removeParticle(particle.id)}
          />
        ))}
        
        {/* Game Over Overlay */}
        {gameOver && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center backdrop-blur-sm">
            <div className="text-center text-white p-6 bg-black/70 rounded-lg shadow-xl">
              <h2 className="text-2xl font-bold mb-2">Game Over!</h2>
              <p className="text-lg mb-4">Score: {score}</p>
              <button
                onClick={restartGame}
                className="bg-primary text-primary-foreground px-6 py-3 rounded-lg hover:bg-primary/90 transition-colors font-bold"
              >
                Play Again
              </button>
            </div>
          </div>
        )}
        
        {/* Pause Overlay */}
        {isPaused && !gameOver && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center backdrop-blur-sm">
            <div className="text-center text-white p-4 bg-black/70 rounded-lg shadow-xl">
              <h2 className="text-xl font-bold mb-2">Paused</h2>
              <p className="text-sm">Press Space or Resume to continue</p>
            </div>
          </div>
        )}
      </div>
      
      {/* Enhanced Mobile Controls */}
      <MobileControls
        gameOver={gameOver}
        isPaused={isPaused}
        onDirectionChange={handleDirectionChange}
        onPauseToggle={() => setIsPaused(!isPaused)}
        onRestart={restartGame}
        currentDirection={direction}
      />
      
      <div className="mt-6 text-center text-muted-foreground space-y-3">
        <div className="text-sm">
          <p className="hidden md:block font-medium">🎮 Controls</p>
          <p className="hidden md:block">Use Arrow Keys or WASD to move your snake</p>
          <p className="md:hidden font-medium">Touch Controls</p>
          <p className="md:hidden">Swipe or use the buttons below to move</p>
        </div>
        
        <div className="text-sm">
          <p className="font-medium">Press Space to {gameOver ? "restart the game" : "pause/resume"}</p>
        </div>
        
        <div className="text-xs border-t pt-3">
          <p className="font-medium mb-2">🍎 Food Types & Points:</p>
          <div className="grid grid-cols-2 gap-2 max-w-sm mx-auto">
            <div className="flex items-center justify-between">
              <span>🍎 Normal</span>
              <span className="font-mono">+10</span>
            </div>
            <div className="flex items-center justify-between">
              <span>🟡 Golden</span>
              <span className="font-mono">+25</span>
            </div>
            <div className="flex items-center justify-between">
              <span>🔵 Speed Boost</span>
              <span className="font-mono">+15</span>
            </div>
            <div className="flex items-center justify-between">
              <span>🟣 Bonus</span>
              <span className="font-mono">+20</span>
            </div>
          </div>
        </div>
        
        {/* Mode-specific tips */}
        <div className="text-xs border-t pt-2">
          <p className="font-medium mb-1">🎯 {modeConfig.name} Tips:</p>
          {gameMode === "speedRun" && <p>Speed increases every 30 points! Stay focused!</p>}
          {gameMode === "timeAttack" && <p>You have 60 seconds! Go for golden food for bonus points!</p>}
          {gameMode === "survival" && <p>💀 Walls are deadly rocks - no wrapping! Play carefully!</p>}
          {gameMode === "zen" && <p>Relax and enjoy! Plenty of golden food to find!</p>}
          {gameMode === "classic" && <p>Traditional Snake - walls wrap around!</p>}
        </div>
      </div>
      
      {/* Screen Shake Effect */}
      {shake && (
        <ScreenShake
          intensity={shake.intensity}
          duration={shake.duration}
          onComplete={() => setShake(null)}
        />
      )}
    </div>
  );
};

export default GameBoard;
