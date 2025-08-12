
import React from "react";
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
import { Info } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

const MobileGameInfo: React.FC = () => {
  const isMobile = useIsMobile();

  const InfoContent = () => (
    <div className="grid gap-4 py-4">
      <div className="space-y-2">
        <h4 className="font-medium flex items-center gap-2">
          🎮 Controls
        </h4>
        <div className="text-sm text-muted-foreground space-y-1">
          <p><strong>Desktop:</strong> Use Arrow Keys or WASD to move your snake</p>
          <p><strong>Mobile:</strong> Use the directional buttons below the game</p>
          <p><strong>Space:</strong> Pause/Resume game (or restart when game over)</p>
        </div>
      </div>
      
      <div className="space-y-2">
        <h4 className="font-medium flex items-center gap-2">
          🍎 Food Types & Points
        </h4>
        <div className="grid grid-cols-1 gap-2 text-sm">
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <span className="flex items-center gap-2">🍎 Normal Apple</span>
            <span className="font-mono text-green-600">+10 points</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <span className="flex items-center gap-2">🟡 Golden Apple</span>
            <span className="font-mono text-yellow-600">+25 points</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <span className="flex items-center gap-2">🔵 Speed Boost</span>
            <span className="font-mono text-blue-600">+15 points</span>
          </div>
          <div className="flex items-center justify-between p-2 bg-muted rounded">
            <span className="flex items-center gap-2">🟣 Bonus Food</span>
            <span className="font-mono text-purple-600">+20 points</span>
          </div>
        </div>
      </div>
      
      <div className="space-y-2">
        <h4 className="font-medium flex items-center gap-2">
          🎯 Game Rules
        </h4>
        <div className="text-sm text-muted-foreground space-y-1">
          <p>• Eat food to grow longer and increase your score</p>
          <p>• The snake can pass through walls (wraps around)</p>
          <p>• Don't crash into yourself!</p>
          <p>• Speed increases as your score gets higher</p>
          <p>• Try different difficulty levels for more challenge</p>
        </div>
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <Drawer>
        <DrawerTrigger asChild>
          <Button variant="outline" size="icon" className="h-10 w-10">
            <Info className="h-4 w-4" />
          </Button>
        </DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader>
            <DrawerTitle>How to Play</DrawerTitle>
            <DrawerDescription>
              Learn the controls and food types in Pixel Snake
            </DrawerDescription>
          </DrawerHeader>
          <div className="px-4 pb-6 overflow-y-auto">
            <InfoContent />
          </div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="icon">
          <Info className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>How to Play</DialogTitle>
          <DialogDescription>
            Learn the controls and food types in Pixel Snake
          </DialogDescription>
        </DialogHeader>
        <InfoContent />
      </DialogContent>
    </Dialog>
  );
};

export default MobileGameInfo;
