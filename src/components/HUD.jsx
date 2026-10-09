import React from 'react';
import { Pause, RotateCcw, Volume2, VolumeX, Flame } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';
import { Tachometer } from './Tachometer';

export const HUD = () => {
  const {
    gameStatus,
    setGameStatus,
    score,
    driftScore,
    coinCount,
    gameMode,
    timeAttackRemaining,
    isDrifting,
    shieldActive,
    magnetTimer,
    isMuted,
    toggleMute,
    resetGame,
    floatingTexts
  } = useGameStore();

  if (gameStatus !== 'playing') return null;

  const handleRestart = () => {
    resetGame();
    setGameStatus('playing');
  };

  return (
    <div className="absolute inset-0 z-30 pointer-events-none p-6 flex flex-col justify-between">
      {/* Floating Notifications */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2">
        {floatingTexts.map((ft) => (
          <div
            key={ft.id}
            style={{ color: ft.color }}
            className="text-3xl font-black tracking-widest drop-shadow-[0_0_15px_currentColor] animate-float-up"
          >
            {ft.text}
          </div>
        ))}
      </div>

      {/* Top HUD Row */}
      <div className="flex justify-between items-start w-full">
        <div className="flex gap-4">
          <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] text-slate-400 font-bold tracking-widest">SCORE</span>
            <span className="text-2xl font-black text-cyan-400 glow-text">{Math.floor(score)}</span>
          </div>

          <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] text-slate-400 font-bold tracking-widest">DRIFT</span>
            <span className="text-2xl font-black text-pink-500">{Math.floor(driftScore)}</span>
          </div>

          {gameMode === 'timeattack' && (
            <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px]">
              <span className="text-[10px] text-slate-400 font-bold tracking-widest">TIME</span>
              <span className="text-2xl font-black text-amber-400">{Math.max(0, Math.floor(timeAttackRemaining))}s</span>
            </div>
          )}

          <div className="glass-panel px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px]">
            <span className="text-[10px] text-slate-400 font-bold tracking-widest">COINS</span>
            <span className="text-2xl font-black text-yellow-400">💎 {coinCount}</span>
          </div>
        </div>

        {/* Top Right Action Button Panel */}
        <div className="flex gap-3 pointer-events-auto">
          <button
            onClick={toggleMute}
            title="Toggle Audio"
            className="glass-panel p-3 rounded-xl text-cyan-400 hover:bg-cyan-400 hover:text-slate-950 transition-all active:scale-95"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            onClick={handleRestart}
            title="Restart Race"
            className="glass-panel p-3 rounded-xl text-cyan-400 hover:bg-cyan-400 hover:text-slate-950 transition-all active:scale-95"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <button
            onClick={() => setGameStatus('paused')}
            title="Pause Game (ESC / P)"
            className="glass-panel p-3 rounded-xl text-cyan-400 hover:bg-cyan-400 hover:text-slate-950 transition-all active:scale-95"
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Badges Column */}
      <div className="flex flex-col gap-2 max-w-xs">
        {shieldActive && (
          <div className="glass-panel border-cyan-400 text-cyan-400 font-extrabold text-xs px-3 py-1.5 rounded-lg flex items-center gap-2">
            🛡️ SHIELD ACTIVE
          </div>
        )}
        {magnetTimer > 0 && (
          <div className="glass-panel border-pink-500 text-pink-400 font-extrabold text-xs px-3 py-1.5 rounded-lg flex items-center gap-2">
            🧲 MAGNET ({Math.ceil(magnetTimer)}s)
          </div>
        )}
        {isDrifting && (
          <div className="glass-panel border-pink-500 text-pink-500 font-extrabold text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 animate-pulse">
            <Flame className="w-4 h-4" /> DRIFTING ACTIVE
          </div>
        )}
      </div>

      {/* Bottom Dashboard */}
      <div className="flex justify-center w-full">
        <Tachometer />
      </div>
    </div>
  );
};
