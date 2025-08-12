
import { useCallback } from 'react';

export const useSoundEffects = () => {
  const playSound = useCallback((frequency: number, duration: number, type: OscillatorType = 'sine') => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
      oscillator.type = type;

      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);

      oscillator.start(audioContext.currentTime);
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      console.warn('Audio not supported');
    }
  }, []);

  const sounds = {
    eat: () => playSound(800, 0.1),
    specialFood: () => playSound(1200, 0.2),
    gameOver: () => playSound(200, 0.5, 'sawtooth'),
    speedBoost: () => playSound(1000, 0.3, 'square')
  };

  return sounds;
};
