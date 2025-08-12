
import React, { useEffect, useState } from 'react';

interface ScreenShakeProps {
  intensity: number;
  duration: number;
  onComplete: () => void;
}

export const ScreenShake: React.FC<ScreenShakeProps> = ({ intensity, duration, onComplete }) => {
  useEffect(() => {
    const gameBoard = document.querySelector('[data-game-board]') as HTMLElement;
    if (!gameBoard) return;

    let startTime = Date.now();
    const shake = () => {
      const elapsed = Date.now() - startTime;
      const progress = elapsed / duration;
      
      if (progress >= 1) {
        gameBoard.style.transform = '';
        onComplete();
        return;
      }
      
      const currentIntensity = intensity * (1 - progress);
      const x = (Math.random() - 0.5) * currentIntensity;
      const y = (Math.random() - 0.5) * currentIntensity;
      
      gameBoard.style.transform = `translate(${x}px, ${y}px)`;
      requestAnimationFrame(shake);
    };

    shake();
  }, [intensity, duration, onComplete]);

  return null;
};

interface TrailEffectProps {
  positions: Array<{ x: number; y: number }>;
  cellSize: number;
}

export const SnakeTrail: React.FC<TrailEffectProps> = ({ positions, cellSize }) => {
  return (
    <>
      {positions.map((pos, index) => (
        <div
          key={index}
          className="absolute pointer-events-none"
          style={{
            left: pos.x * cellSize,
            top: pos.y * cellSize,
            width: cellSize,
            height: cellSize,
            background: `radial-gradient(circle, rgba(34, 197, 94, ${0.3 - index * 0.1}) 0%, transparent 70%)`,
            borderRadius: '2px',
            zIndex: 1
          }}
        />
      ))}
    </>
  );
};

interface PowerUpGlowProps {
  x: number;
  y: number;
  cellSize: number;
  color: string;
}

export const PowerUpGlow: React.FC<PowerUpGlowProps> = ({ x, y, cellSize, color }) => {
  return (
    <div
      className="absolute pointer-events-none animate-pulse"
      style={{
        left: x * cellSize - 4,
        top: y * cellSize - 4,
        width: cellSize + 8,
        height: cellSize + 8,
        background: `radial-gradient(circle, ${color.replace('bg-', '').replace('-500', '')} 0%, transparent 70%)`,
        borderRadius: '50%',
        zIndex: 0,
        animation: 'pulse 1.5s infinite, glow 2s infinite alternate'
      }}
    />
  );
};
