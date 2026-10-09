import React from 'react';
import { useGameStore } from '../state/useGameStore';

export const Tachometer = () => {
  const { speed, gear, rpm, nitroFuel } = useGameStore();

  const speedKmh = Math.floor(speed * 4);
  const rpmPercent = Math.min(100, Math.floor((rpm / 7000) * 100));

  return (
    <div className="flex flex-col items-center gap-2 pointer-events-auto">
      {/* Nitro Bar */}
      <div className="w-64 bg-slate-900/90 border-2 border-orange-500 rounded-xl p-2 shadow-[0_0_15px_rgba(255,85,0,0.3)] backdrop-blur-md">
        <span className="text-[10px] font-black text-amber-400 tracking-widest block text-center mb-1">
          NITRO (SHIFT / SPACE)
        </span>
        <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-orange-500 via-pink-500 to-yellow-400 rounded-full transition-all duration-100"
            style={{ width: `${nitroFuel}%` }}
          />
        </div>
      </div>

      {/* Speedometer & RPM Dial */}
      <div className="w-48 h-24 glass-panel rounded-t-3xl rounded-b-[80px] border-cyan-400 flex flex-col items-center justify-center relative shadow-[0_0_25px_rgba(0,234,255,0.3)]">
        <div className="text-[11px] font-black text-yellow-400 tracking-widest">
          GEAR <span className="text-white text-sm">{gear}</span>
        </div>
        <div className="text-3xl font-black text-cyan-400 glow-text leading-none mt-0.5">
          {speedKmh} <small className="text-xs text-slate-300">KM/H</small>
        </div>
        <div className="w-4/5 h-1.5 bg-slate-950 rounded-full overflow-hidden mt-1">
          <div
            className="h-full bg-gradient-to-r from-cyan-400 via-yellow-400 to-red-500 rounded-full transition-all duration-100"
            style={{ width: `${rpmPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
};
