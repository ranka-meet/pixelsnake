
import { useState, useCallback } from 'react';
import { PowerUp, ActivePowerUp, PowerUpType, POWER_UP_CONFIGS } from '@/types/powerUps';
import { Position } from '@/types/game';

export const usePowerUps = () => {
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  const [activePowerUps, setActivePowerUps] = useState<ActivePowerUp[]>([]);

  const generatePowerUp = useCallback((snake: Position[], gridSize: number): PowerUp | null => {
    // Random chance to spawn power-up
    const shouldSpawn = Math.random() < 0.08; // 8% chance per food spawn
    if (!shouldSpawn) return null;

    // Choose random power-up type
    const types = Object.keys(POWER_UP_CONFIGS) as PowerUpType[];
    const randomType = types[Math.floor(Math.random() * types.length)];
    const config = POWER_UP_CONFIGS[randomType];

    // Find empty position
    let position: Position;
    do {
      position = {
        x: Math.floor(Math.random() * gridSize),
        y: Math.floor(Math.random() * gridSize)
      };
    } while (
      snake.some(segment => segment.x === position.x && segment.y === position.y) ||
      powerUps.some(powerUp => powerUp.x === position.x && powerUp.y === position.y)
    );

    return {
      id: Date.now().toString(),
      type: randomType,
      x: position.x,
      y: position.y,
      duration: config.duration,
      points: config.points,
      icon: config.icon,
      color: config.color
    };
  }, [powerUps]);

  const activatePowerUp = useCallback((powerUp: PowerUp) => {
    const config = POWER_UP_CONFIGS[powerUp.type];
    
    // Remove existing power-up of same type
    setActivePowerUps(prev => prev.filter(active => active.type !== powerUp.type));
    
    // Add new active power-up
    const newActivePowerUp: ActivePowerUp = {
      type: powerUp.type,
      timeRemaining: config.duration,
      multiplier: powerUp.type === 'scoreMultiplier' ? 2 : 1
    };
    
    setActivePowerUps(prev => [...prev, newActivePowerUp]);
    
    // Remove power-up from board
    setPowerUps(prev => prev.filter(p => p.id !== powerUp.id));
  }, []);

  const updatePowerUpTimers = useCallback(() => {
    setActivePowerUps(prev => 
      prev.map(powerUp => ({
        ...powerUp,
        timeRemaining: powerUp.timeRemaining - 1
      })).filter(powerUp => powerUp.timeRemaining > 0)
    );
  }, []);

  const addPowerUp = useCallback((powerUp: PowerUp) => {
    setPowerUps(prev => [...prev, powerUp]);
  }, []);

  const removePowerUp = useCallback((id: string) => {
    setPowerUps(prev => prev.filter(p => p.id !== id));
  }, []);

  const clearPowerUps = useCallback(() => {
    setPowerUps([]);
    setActivePowerUps([]);
  }, []);

  const isInvincible = activePowerUps.some(p => p.type === 'invincibility');
  const isGhostMode = activePowerUps.some(p => p.type === 'ghostMode');
  const scoreMultiplier = activePowerUps.find(p => p.type === 'scoreMultiplier')?.multiplier || 1;
  const isSlowMotion = activePowerUps.some(p => p.type === 'slowMotion');

  return {
    powerUps,
    activePowerUps,
    generatePowerUp,
    activatePowerUp,
    updatePowerUpTimers,
    addPowerUp,
    removePowerUp,
    clearPowerUps,
    isInvincible,
    isGhostMode,
    scoreMultiplier,
    isSlowMotion
  };
};
