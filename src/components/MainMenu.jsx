import React from 'react';
import { Play, Trophy, Settings, Shield, Flame, Volume2, VolumeX, Map, Car } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';

export const MainMenu = ({ onOpenGarage, onOpenTrack }) => {
  const { gameStatus, setGameStatus, highScore, coinCount, gameMode, setGameMode, isMuted, toggleMute } = useGameStore();

  if (gameStatus !== 'menu') return null;

  const handleStartRace = () => {
    useGameStore.getState().resetGame();
    setGameStatus('playing');
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-md">
      <div className="flex flex-col items-center text-center max-w-xl p-8 rounded-3xl border-2 border-cyan-400 shadow-[0_0_60px_rgba(0,234,255,0.3)] bg-slate-900/90">
        <div className="mb-8">
          <h1 className="text-6xl font-black tracking-widest text-white drop-shadow-[0_0_25px_rgba(0,234,255,0.6)]">
            TURBO <span className="text-cyan-400">OVERDRIVE</span>
          </h1>
          <p className="text-pink-500 font-bold tracking-[0.4em] text-sm mt-2">
            3D HIGH-OCTANE REACT ARCADE RACER
          </p>
        </div>

        <div className="flex flex-col gap-4 w-full">
          <button
            onClick={handleStartRace}
            className="flex items-center justify-center gap-3 bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-black text-xl px-8 py-4 rounded-xl shadow-[0_0_30px_rgba(0,234,255,0.5)] hover:scale-105 transition-all duration-200"
          >
            <Play className="fill-current w-6 h-6" /> START RACE
          </button>

          <button
            onClick={() => setGameMode(gameMode === 'endless' ? 'timeattack' : 'endless')}
            className="flex items-center justify-center gap-2 bg-slate-800/80 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 font-bold py-3 rounded-xl transition-all"
          >
            ⏱️ MODE: <span className="text-white">{gameMode === 'endless' ? 'ENDLESS HIGHWAY' : 'TIME ATTACK'}</span>
          </button>

          <div className="grid grid-cols-2 gap-3 w-full">
            <button
              onClick={onOpenTrack}
              className="flex items-center justify-center gap-2 bg-slate-800/80 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 font-bold py-3 rounded-xl transition-all"
            >
              <Map className="w-5 h-5 text-cyan-400" /> SELECT TRACK
            </button>

            <button
              onClick={onOpenGarage}
              className="flex items-center justify-center gap-2 bg-slate-800/80 border border-cyan-400/50 hover:border-cyan-400 text-cyan-300 font-bold py-3 rounded-xl transition-all"
            >
              <Car className="w-5 h-5 text-pink-500" /> CAR GARAGE
            </button>
          </div>

          <button
            onClick={toggleMute}
            className="flex items-center justify-center gap-2 bg-slate-800/80 border border-cyan-400/40 text-slate-300 font-bold py-3 rounded-xl hover:text-white"
          >
            {isMuted ? <VolumeX className="w-5 h-5 text-red-500" /> : <Volume2 className="w-5 h-5 text-cyan-400" />}
            SOUND: {isMuted ? 'OFF' : 'ON'}
          </button>
        </div>

        <div className="flex justify-between w-full mt-8 pt-4 border-t border-slate-800 text-sm text-slate-400">
          <span className="flex items-center gap-1"><Trophy className="w-4 h-4 text-yellow-400" /> BEST: <strong className="text-yellow-400">{highScore}</strong></span>
          <span className="flex items-center gap-1">COINS: <strong className="text-yellow-400">💎 {coinCount}</strong></span>
        </div>
      </div>
    </div>
  );
};
