
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Settings } from "lucide-react";
import { Difficulty } from "@/types/game";
import { GameMode, GAME_MODES } from "@/types/gameModes";
import { useIsMobile } from "@/hooks/use-mobile";

interface MobileGameSettingsProps {
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  gameMode: GameMode;
  onGameModeChange: (mode: GameMode) => void;
  gameActive: boolean;
  isPaused: boolean;
}

const MobileGameSettings: React.FC<MobileGameSettingsProps> = ({
  difficulty,
  onDifficultyChange,
  gameMode,
  onGameModeChange,
  gameActive,
  isPaused,
}) => {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const handleGameModeChange = (mode: GameMode) => {
    if (!gameActive || isPaused) {
      onGameModeChange(mode);
      console.log("Game mode changed to:", mode);
    }
  };

  const handleDifficultyChange = (newDifficulty: Difficulty) => {
    onDifficultyChange(newDifficulty);
    console.log("Difficulty changed to:", newDifficulty);
  };

  const isModeChangeDisabled = gameActive && !isPaused;

  const SettingsContent = () => (
    <div className="grid gap-6 py-4">
      {/* Game Mode Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Game Mode</label>
        {isModeChangeDisabled && (
          <p className="text-xs text-amber-600">
            Game mode cannot be changed while actively playing (pause to change)
          </p>
        )}
        {isPaused && (
          <p className="text-xs text-green-600">
            Game is paused - you can change the mode now
          </p>
        )}
        <div className="grid gap-2">
          {(Object.entries(GAME_MODES) as [GameMode, typeof GAME_MODES[GameMode]][]).map(([mode, config]) => (
            <Button
              key={mode}
              variant={gameMode === mode ? "default" : "outline"}
              onClick={() => handleGameModeChange(mode)}
              disabled={isModeChangeDisabled}
              className="flex items-start gap-3 p-4 h-auto text-left justify-start"
            >
              <span className="text-lg">{config.icon}</span>
              <div className="flex flex-col text-left">
                <span className="font-medium">{config.name}</span>
                <span className="text-xs text-muted-foreground">
                  {config.description}
                </span>
              </div>
            </Button>
          ))}
        </div>
      </div>

      {/* Difficulty Selection */}
      <div className="space-y-3">
        <label className="text-sm font-medium">Difficulty Level</label>
        <div className="grid grid-cols-3 gap-2">
          {(["easy", "medium", "hard"] as Difficulty[]).map((level) => (
            <Button
              key={level}
              variant={difficulty === level ? "default" : "outline"}
              onClick={() => handleDifficultyChange(level)}
              className="capitalize"
            >
              {level}
            </Button>
          ))}
        </div>
        <div className="text-xs text-muted-foreground mt-2 space-y-1">
          <p><strong>Easy:</strong> Slower speed, more special food</p>
          <p><strong>Medium:</strong> Balanced gameplay</p>
          <p><strong>Hard:</strong> Fast speed, rare special food</p>
        </div>
      </div>

      {/* Current Mode Info */}
      {gameMode && GAME_MODES[gameMode] && (
        <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2">
            <span className="text-lg">{GAME_MODES[gameMode].icon}</span>
            <span className="font-medium">Current: {GAME_MODES[gameMode].name}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {GAME_MODES[gameMode].description}
          </p>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>
          <Button variant="outline" size="icon" className="h-10 w-10">
            <Settings className="h-4 w-4" />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle>Game Settings</DrawerTitle>
            <DrawerDescription>
              Customize your Snake game experience
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-6 overflow-y-auto">
            <SettingsContent />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px] bg-background border">
        <DialogHeader>
          <DialogTitle>Game Settings</DialogTitle>
          <DialogDescription>
            Customize your Snake game experience
          </DialogDescription>
        </DialogHeader>
        <SettingsContent />
      </DialogContent>
    </Dialog>
  );
};

export default MobileGameSettings;
