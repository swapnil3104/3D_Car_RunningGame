/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      colors: {
        cyber: {
          blue: '#00eaff',
          pink: '#ff0055',
          yellow: '#ffea00',
          dark: '#030712',
          panel: 'rgba(15, 23, 42, 0.88)'
        }
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite alternate',
        'float-up': 'floatUp 1.2s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
      },
      keyframes: {
        pulseGlow: {
          '0%': { transform: 'scale(1)', boxShadow: '0 0 20px rgba(0, 234, 255, 0.4)' },
          '100%': { transform: 'scale(1.04)', boxShadow: '0 0 40px rgba(0, 234, 255, 0.8)' },
        },
        floatUp: {
          '0%': { opacity: '0', transform: 'translateY(20px) scale(0.7)' },
          '20%': { opacity: '1', transform: 'translateY(0) scale(1.2)' },
          '80%': { opacity: '1', transform: 'translateY(-40px) scale(1.0)' },
          '100%': { opacity: '0', transform: 'translateY(-60px) scale(0.8)' },
        }
      }
    },
  },
  plugins: [],
}
