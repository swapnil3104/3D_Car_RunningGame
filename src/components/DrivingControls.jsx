import React from 'react';
import { useGameStore } from '../state/useGameStore';

export const DrivingControls = () => {
  const { gameStatus } = useGameStore();

  if (gameStatus !== 'playing') return null;

  return (
    <div className="absolute bottom-6 right-6 z-30 pointer-events-none glass-panel p-3 rounded-xl flex flex-col gap-1 text-xs text-slate-300">
      <div><span className="text-cyan-400 font-bold bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/30 mr-2">W / ↑</span> Accelerate</div>
      <div><span className="text-cyan-400 font-bold bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/30 mr-2">A / D</span> Steer Left / Right</div>
      <div><span className="text-cyan-400 font-bold bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/30 mr-2">SPACE / S</span> Brake / <strong className="text-pink-500">DRIFT</strong></div>
      <div><span className="text-cyan-400 font-bold bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/30 mr-2">SHIFT</span> 🔥 Nitro Boost</div>
    </div>
  );
};
