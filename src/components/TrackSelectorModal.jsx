import React from 'react';
import { MapPin } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';

const TRACKS = [
  { id: 'cyber', name: 'Neon Cyber City', icon: '🌆', desc: 'Night skylines, wet asphalt & neon lights.', bg: 'from-slate-900 to-indigo-950' },
  { id: 'sunset', name: 'Sunset Highway', icon: '🌅', desc: 'Golden hour coastline, palm trees & warm haze.', bg: 'from-amber-950 to-orange-900' },
  { id: 'snow', name: 'Alpine Snow Pass', icon: '🏔️', desc: 'Icy turns, pine trees & falling snow particles.', bg: 'from-slate-900 to-sky-950' },
  { id: 'volcano', name: 'Volcanic Canyon', icon: '🌋', desc: 'Dark rock formations & glowing magma cracks.', bg: 'from-red-950 to-stone-900' },
];

export const TrackSelectorModal = ({ isOpen, onClose }) => {
  const { trackTheme, setTrackTheme } = useGameStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md">
      <div className="glass-modal max-w-3xl w-11/12 p-8 rounded-3xl text-center">
        <h2 className="text-3xl font-black text-cyan-400 tracking-wider mb-6 glow-text">
          🗺️ SELECT RACING TRACK
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {TRACKS.map((track) => (
            <div
              key={track.id}
              onClick={() => setTrackTheme(track.id)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col items-center ${
                trackTheme === track.id
                  ? 'border-cyan-400 bg-cyan-400/15 shadow-[0_0_20px_rgba(0,234,255,0.3)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-cyan-400/50'
              }`}
            >
              <div className={`w-full h-20 rounded-xl bg-gradient-to-br ${track.bg} flex items-center justify-center text-4xl mb-3`}>
                {track.icon}
              </div>
              <h3 className="font-bold text-white text-base mb-1">{track.name}</h3>
              <p className="text-xs text-slate-400">{track.desc}</p>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-black text-lg px-10 py-3 rounded-xl shadow-[0_0_25px_rgba(0,234,255,0.4)] hover:scale-105 transition-all"
        >
          CONFIRM TRACK
        </button>
      </div>
    </div>
  );
};
