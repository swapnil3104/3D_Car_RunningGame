import { create } from 'zustand';

export const useGameStore = create((set, get) => ({
  // Game Navigation & Settings
  gameStatus: 'menu', // 'menu', 'playing', 'paused', 'gameover'
  gameMode: 'endless', // 'endless', 'timeattack'
  trackTheme: 'cyber', // 'cyber', 'sunset', 'snow', 'volcano'
  selectedCar: 'apex', // 'apex', 'cyber', 'muscle', 'hover'
  paintColor: 0x00eaff,
  isMuted: false,

  // Stats & Progress
  score: 0,
  driftScore: 0,
  highScore: parseInt(localStorage.getItem('turbo_overdrive_highscore') || '0', 10),
  coinCount: parseInt(localStorage.getItem('turbo_overdrive_coins') || '0', 10),
  enemiesAvoided: 0,
  maxDriftScore: 0,

  // Dynamic Vehicle Metrics
  speed: 0,
  gear: 1,
  rpm: 1000,
  nitroFuel: 100,
  isNitroActive: false,
  shieldActive: false,
  magnetTimer: 0,
  slowTimer: 0,
  isDrifting: false,
  driftMult: 1.0,
  timeAttackRemaining: 35,
  floatingTexts: [],

  // Actions
  setGameStatus: (status) => set({ gameStatus: status }),
  setGameMode: (mode) => set({ gameMode: mode }),
  setTrackTheme: (theme) => set({ trackTheme: theme }),
  setSelectedCar: (car) => set({ selectedCar: car }),
  setPaintColor: (color) => set({ paintColor: color }),
  toggleMute: () => set((state) => ({ isMuted: !state.isMuted })),

  addScore: (amount) => set((state) => ({ score: state.score + amount })),
  addCoin: () => set((state) => {
    const newCoins = state.coinCount + 1;
    localStorage.setItem('turbo_overdrive_coins', newCoins.toString());
    return { coinCount: newCoins, score: state.score + 500 };
  }),

  addFloatingText: (text, color = '#ffea00') => {
    const id = Date.now() + Math.random();
    set((state) => ({
      floatingTexts: [...state.floatingTexts, { id, text, color }]
    }));
    setTimeout(() => {
      set((state) => ({
        floatingTexts: state.floatingTexts.filter((t) => t.id !== id)
      }));
    }, 1200);
  },

  resetGame: () => set({
    score: 0,
    driftScore: 0,
    enemiesAvoided: 0,
    maxDriftScore: 0,
    speed: 0,
    gear: 1,
    rpm: 1000,
    nitroFuel: 100,
    isNitroActive: false,
    shieldActive: false,
    magnetTimer: 0,
    slowTimer: 0,
    isDrifting: false,
    driftMult: 1.0,
    timeAttackRemaining: 35
  }),

  saveHighScore: (totalScore) => set((state) => {
    if (totalScore > state.highScore) {
      localStorage.setItem('turbo_overdrive_highscore', totalScore.toString());
      return { highScore: totalScore };
    }
    return {};
  })
}));
