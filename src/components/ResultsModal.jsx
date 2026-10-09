import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { RotateCcw, Home, Award } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';

export const ResultsModal = () => {
  const { gameStatus, setGameStatus, score, driftScore, highScore, coinCount, resetGame } = useGameStore();

  const totalScore = Math.floor(score + driftScore);

  useEffect(() => {
    if (gameStatus === 'gameover') {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  }, [gameStatus]);

  if (gameStatus !== 'gameover') return null;

  let rank = 'RANK B';
  if (totalScore > 15000) rank = 'RANK S+';
  else if (totalScore > 8000) rank = 'RANK S';
  else if (totalScore > 4000) rank = 'RANK A';

  const handleRestart = () => {
    resetGame();
    setGameStatus('playing');
  };

  const handleHome = () => setGameStatus('menu');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md">
      <div className="glass-modal max-w-lg w-11/12 p-8 rounded-3xl text-center border-pink-500 shadow-[0_0_50px_rgba(255,0,85,0.4)]">
        <div className="inline-block px-6 py-2 rounded-xl border-2 border-yellow-400 bg-yellow-400/15 text-yellow-400 font-black text-2xl mb-4 shadow-[0_0_20px_rgba(255,234,0,0.4)]">
          <Award className="inline-block w-6 h-6 mr-2 mb-1" /> {rank}
        </div>

        <h2 className="text-3xl font-black text-pink-500 tracking-wider mb-6 glow-red-text">
          RACE COMPLETED!
        </h2>

        <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-900/60 border border-slate-800 text-left mb-6">
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">TOTAL SCORE</span>
            <strong className="text-xl text-cyan-400">{totalScore}</strong>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">BEST SCORE</span>
            <strong className="text-xl text-yellow-400">{highScore}</strong>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">DRIFT POINTS</span>
            <strong className="text-xl text-pink-500">{Math.floor(driftScore)}</strong>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-slate-400">COINS GAINED</span>
            <strong className="text-xl text-amber-400">💎 {coinCount}</strong>
          </div>
        </div>

        <div className="flex gap-4">
          <button
            onClick={handleRestart}
            className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 to-orange-500 text-white font-black text-lg py-3.5 rounded-xl shadow-[0_0_20px_rgba(255,0,85,0.4)] hover:scale-105 transition-all"
          >
            <RotateCcw className="w-5 h-5" /> RACE AGAIN
          </button>

          <button
            onClick={handleHome}
            className="flex-1 flex items-center justify-center gap-2 bg-slate-800 border border-slate-700 text-slate-300 font-bold py-3.5 rounded-xl hover:text-white transition-all"
          >
            <Home className="w-5 h-5" /> MENU
          </button>
        </div>
      </div>
    </div>
  );
};
