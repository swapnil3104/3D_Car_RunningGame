import React from 'react';
import { Shield, Zap, Flame, Check } from 'lucide-react';
import { useGameStore } from '../state/useGameStore';

const CARS = [
  { id: 'apex', name: 'Apex Hypercar', icon: '⚡', desc: 'Balanced high-speed beast with active wing.', speed: '210 KM/H', statWidth: '85%' },
  { id: 'cyber', name: 'Cyber GT', icon: '🚀', desc: 'Futuristic dual-tone neon racer.', speed: '235 KM/H', statWidth: '95%' },
  { id: 'muscle', name: 'Viper Muscle', icon: '💪', desc: 'Heavy torque beast built for power drifts.', speed: '195 KM/H', statWidth: '75%' },
  { id: 'hover', name: 'Hover Ghost', icon: '🛸', desc: 'Levitating anti-grav drive. Immune to potholes!', speed: '220 KM/H', statWidth: '90%' },
];

const COLORS = [
  { hex: 0x00eaff, name: 'Neon Cyan', bg: '#00eaff' },
  { hex: 0xff0055, name: 'Electric Pink', bg: '#ff0055' },
  { hex: 0xffea00, name: 'Gold Yellow', bg: '#ffea00' },
  { hex: 0x00ff66, name: 'Acid Green', bg: '#00ff66' },
  { hex: 0xaa00ff, name: 'Deep Violet', bg: '#aa00ff' },
];

export const GarageModal = ({ isOpen, onClose }) => {
  const { selectedCar, setSelectedCar, paintColor, setPaintColor } = useGameStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md">
      <div className="glass-modal max-w-3xl w-11/12 p-8 rounded-3xl text-center">
        <h2 className="text-3xl font-black text-cyan-400 tracking-wider mb-6 glow-text">
          🏎️ VEHICLE GARAGE & TUNING
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {CARS.map((car) => (
            <div
              key={car.id}
              onClick={() => setSelectedCar(car.id)}
              className={`p-4 rounded-2xl border-2 cursor-pointer transition-all duration-200 flex flex-col items-center ${
                selectedCar === car.id
                  ? 'border-cyan-400 bg-cyan-400/15 shadow-[0_0_20px_rgba(0,234,255,0.3)]'
                  : 'border-slate-800 bg-slate-900/60 hover:border-cyan-400/50'
              }`}
            >
              <div className="text-4xl mb-2">{car.icon}</div>
              <h3 className="font-bold text-white text-base mb-1">{car.name}</h3>
              <p className="text-xs text-slate-400 mb-3">{car.desc}</p>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mb-1">
                <div className="h-full bg-gradient-to-r from-cyan-400 to-pink-500 rounded-full" style={{ width: car.statWidth }} />
              </div>
              <span className="text-[10px] font-bold text-cyan-400">{car.speed}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-center gap-4 mb-8">
          <label className="font-bold text-sm text-slate-300">BODY PAINT:</label>
          <div className="flex gap-3">
            {COLORS.map((c) => (
              <button
                key={c.hex}
                onClick={() => setPaintColor(c.hex)}
                style={{ backgroundColor: c.bg }}
                className={`w-8 h-8 rounded-full border-2 transition-all ${
                  paintColor === c.hex ? 'border-white scale-125 shadow-[0_0_12px_currentColor]' : 'border-transparent hover:scale-110'
                }`}
              />
            ))}
          </div>
        </div>

        <button
          onClick={onClose}
          className="bg-gradient-to-r from-cyan-400 to-blue-600 text-slate-950 font-black text-lg px-10 py-3 rounded-xl shadow-[0_0_25px_rgba(0,234,255,0.4)] hover:scale-105 transition-all"
        >
          CONFIRM SELECTION
        </button>
      </div>
    </div>
  );
};
