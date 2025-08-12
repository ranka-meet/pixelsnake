
import React from 'react';
import { Direction } from '@/types/game';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface MobileControlsProps {
  gameOver: boolean;
  isPaused: boolean;
  onDirectionChange: (direction: Direction) => void;
  onPauseToggle: () => void;
  onRestart: () => void;
  currentDirection: Direction;
}

const MobileControls: React.FC<MobileControlsProps> = ({
  gameOver,
  isPaused,
  onDirectionChange,
  onPauseToggle,
  onRestart,
  currentDirection
}) => {
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  const canMove = (newDirection: Direction): boolean => {
    if (gameOver) return false;
    
    const opposites: Record<Direction, Direction> = {
      UP: "DOWN",
      DOWN: "UP",
      LEFT: "RIGHT",
      RIGHT: "LEFT"
    };
    
    return currentDirection !== opposites[newDirection];
  };

  const buttonSize = "w-12 h-12 sm:w-14 sm:h-14";
  const centerSize = "w-10 h-10 sm:w-12 sm:h-12";

  return (
    <div className="mt-6 px-4">
      {/* D-pad style controls */}
      <div className="relative w-40 h-40 sm:w-48 sm:h-48 mx-auto mb-6">
        {/* Center circle */}
        <div className={`absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 ${centerSize} bg-secondary/20 rounded-full border-2 border-secondary/30`} />
        
        {/* Up */}
        <button
          onClick={() => canMove("UP") && onDirectionChange("UP")}
          className={`absolute top-0 left-1/2 transform -translate-x-1/2 ${buttonSize} rounded-t-full transition-all duration-150 ${
            canMove("UP") 
              ? 'bg-secondary hover:bg-secondary/80 active:bg-secondary/60 active:scale-95 shadow-lg border-2 border-secondary/50' 
              : 'bg-secondary/20 cursor-not-allowed border-2 border-secondary/20'
          }`}
          disabled={!canMove("UP")}
          aria-label="Move Up"
        >
          <div className="flex items-center justify-center h-full text-lg font-bold">▲</div>
        </button>
        
        {/* Down */}
        <button
          onClick={() => canMove("DOWN") && onDirectionChange("DOWN")}
          className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 ${buttonSize} rounded-b-full transition-all duration-150 ${
            canMove("DOWN") 
              ? 'bg-secondary hover:bg-secondary/80 active:bg-secondary/60 active:scale-95 shadow-lg border-2 border-secondary/50' 
              : 'bg-secondary/20 cursor-not-allowed border-2 border-secondary/20'
          }`}
          disabled={!canMove("DOWN")}
          aria-label="Move Down"
        >
          <div className="flex items-center justify-center h-full text-lg font-bold">▼</div>
        </button>
        
        {/* Left */}
        <button
          onClick={() => canMove("LEFT") && onDirectionChange("LEFT")}
          className={`absolute left-0 top-1/2 transform -translate-y-1/2 h-12 w-16 sm:h-14 sm:w-20 rounded-l-full transition-all duration-150 ${
            canMove("LEFT") 
              ? 'bg-secondary hover:bg-secondary/80 active:bg-secondary/60 active:scale-95 shadow-lg border-2 border-secondary/50' 
              : 'bg-secondary/20 cursor-not-allowed border-2 border-secondary/20'
          }`}
          disabled={!canMove("LEFT")}
          aria-label="Move Left"
        >
          <div className="flex items-center justify-center h-full text-lg font-bold">◄</div>
        </button>
        
        {/* Right */}
        <button
          onClick={() => canMove("RIGHT") && onDirectionChange("RIGHT")}
          className={`absolute right-0 top-1/2 transform -translate-y-1/2 h-12 w-16 sm:h-14 sm:w-20 rounded-r-full transition-all duration-150 ${
            canMove("RIGHT") 
              ? 'bg-secondary hover:bg-secondary/80 active:bg-secondary/60 active:scale-95 shadow-lg border-2 border-secondary/50' 
              : 'bg-secondary/20 cursor-not-allowed border-2 border-secondary/20'
          }`}
          disabled={!canMove("RIGHT")}
          aria-label="Move Right"
        >
          <div className="flex items-center justify-center h-full text-lg font-bold">►</div>
        </button>
      </div>
      
      {/* Action button */}
      <div className="flex justify-center">
        <button
          onClick={gameOver ? onRestart : onPauseToggle}
          className="w-14 h-14 sm:w-16 sm:h-16 bg-primary hover:bg-primary/90 text-primary-foreground flex items-center justify-center rounded-full shadow-lg transition-all active:scale-95 border-2 border-primary-foreground/20"
          aria-label={gameOver ? "Restart" : isPaused ? "Resume" : "Pause"}
        >
          {gameOver ? (
            <RotateCcw className="h-5 w-5 sm:h-6 sm:w-6" />
          ) : isPaused ? (
            <Play className="h-5 w-5 sm:h-6 sm:w-6 ml-0.5" />
          ) : (
            <Pause className="h-5 w-5 sm:h-6 sm:w-6" />
          )}
        </button>
      </div>
    </div>
  );
};

export default MobileControls;
