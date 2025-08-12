
import React from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { GameMode, GAME_MODES } from '@/types/gameModes';

interface GameModeSelectorProps {
  currentMode: GameMode;
  onModeChange: (mode: GameMode) => void;
  gameActive: boolean;
  isPaused: boolean;
}

const GameModeSelector: React.FC<GameModeSelectorProps> = ({
  currentMode,
  onModeChange,
  gameActive,
  isPaused
}) => {
  const handleModeChange = (mode: GameMode) => {
    // Allow mode change if game is not active OR if game is paused
    if (!gameActive || isPaused) {
      console.log("GameModeSelector: Changing mode to:", mode);
      onModeChange(mode);
    }
  };

  const isDisabled = gameActive && !isPaused;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" disabled={isDisabled}>
          {GAME_MODES[currentMode].icon} {GAME_MODES[currentMode].name}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] bg-background border">
        <DialogHeader>
          <DialogTitle>Choose Game Mode</DialogTitle>
          <DialogDescription>
            Select your preferred game mode
            {isDisabled && (
              <span className="block text-amber-600 mt-1">
                Game mode cannot be changed while actively playing
              </span>
            )}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 py-4">
          {(Object.entries(GAME_MODES) as [GameMode, typeof GAME_MODES[GameMode]][]).map(([mode, config]) => (
            <Button
              key={mode}
              variant={currentMode === mode ? "default" : "outline"}
              onClick={() => handleModeChange(mode)}
              disabled={isDisabled}
              className="flex flex-col items-start gap-1 p-4 h-auto text-left"
            >
              <div className="flex items-center gap-2 font-medium">
                <span className="text-lg">{config.icon}</span>
                {config.name}
              </div>
              <p className="text-xs text-muted-foreground">
                {config.description}
              </p>
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GameModeSelector;
