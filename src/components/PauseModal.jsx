import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';

export const PauseModal = () => {
  const { gameStatus, setGameStatus, resetGame } = useGameStore();

  if (gameStatus !== 'paused') return null;

  const handleResume = () => setGameStatus('playing');
  const handleRestart = () => {
    resetGame();
    setGameStatus('playing');
  };
  const handleHome = () => setGameStatus('menu');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md">
      <div className="glass-modal max-w-md w-11/12 p-8 rounded-3xl text-center">
        <h2 className="text-3xl font-black text-cyan-400 tracking-wider mb-6 glow-text">
          ⏸️ GAME PAUSED
        </h2>

        <div className="flex flex-col gap-4">
          <button
            onClick={handleResume}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-black text-lg py-3.5 rounded-xl shadow-[0_0_20px_rgba(0,234,255,0.4)] hover:scale-105 transition-all"
          >
            <Play className="fill-current w-5 h-5" /> RESUME RACE
          </button>

          <button
            onClick={handleRestart}
            className="flex items-center justify-center gap-2 bg-slate-800 border border-cyan-400/50 text-cyan-300 font-bold py-3 rounded-xl hover:text-white transition-all"
          >
            <RotateCcw className="w-5 h-5" /> RESTART RACE
          </button>

          <button
            onClick={handleHome}
            className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-700 text-slate-400 font-bold py-3 rounded-xl hover:text-white transition-all"
          >
            <Home className="w-5 h-5" /> MAIN MENU
          </button>
        </div>
      </div>
    </div>
  );
};
