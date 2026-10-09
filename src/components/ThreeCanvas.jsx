import React, { useEffect, useRef } from 'react';
import { GameEngine } from '../engine/GameEngine';
import { useGameStore } from '../state/useGameStore';

export const ThreeCanvas = () => {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const { trackTheme, selectedCar, paintColor, gameStatus } = useGameStore();

  useEffect(() => {
    if (containerRef.current && !engineRef.current) {
      engineRef.current = new GameEngine(containerRef.current);
      engineRef.current.startLoop();
    }

    return () => {
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }
    };
  }, []);

  // Trigger engine entity reset whenever game enters 'playing' status (e.g. Race Again / Restart)
  useEffect(() => {
    if (gameStatus === 'playing' && engineRef.current) {
      engineRef.current.resetEngine();
    }
  }, [gameStatus]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.buildWorldEnvironment(trackTheme);
    }
  }, [trackTheme]);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.createPlayerCar(selectedCar, paintColor);
    }
  }, [selectedCar, paintColor]);

  return <div ref={containerRef} className="absolute inset-0 z-0 pointer-events-none" />;
};
