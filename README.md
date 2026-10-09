# 🏎️ TURBO OVERDRIVE 3D - High-Speed Arcade Racer

An action-packed, professional-grade 3D infinite car runner and arcade racing game built using **React 19**, **Three.js**, **TailwindCSS**, **Zustand**, and **Web Audio API**.

Features procedural 3D vehicle models with dynamic chassis physics, 4 distinct atmospheric biomes, infinite scenery and road line looping, single-lane AI traffic, procedural Web Audio sound synthesis, and multiple game modes.

---

## 📸 Game Showcase & Screenshots

### 🎮 Main Menu & Track Selection
> Sleek dark-mode arcade UI featuring quick mode selection, garage customization, sound controls, and track previews.

| Main Menu Interface | Track Selection Modal |
| :---: | :---: |
| ![Main Menu](./public/screenshots/main_menu.png) | ![Track Selector](./public/screenshots/track_selector.png) |

---

### 🚗 Vehicle Garage & Customization
> Choose from 4 high-performance aerodynamic car models with detailed statistics and custom paint finishes.

![Vehicle Garage](./public/screenshots/garage.png)

---

### 🌐 4 Distinct Atmospheric Track Biomes

#### 1. 🌃 Neon Cyber City
> Futuristic cyberpunk metropolis with glowing neon arches, skyscraper skylines, cyan road markings, and dark cyan fog.

![Neon Cyber City](./public/screenshots/neon_cyber_city.png)

#### 2. 🌅 Sunset Highway
> Scenic coastal expressway bathed in warm sunset gradients, palm tree silhouettes, golden sunlight reflections, and orange horizon fog.

![Sunset Highway](./public/screenshots/sunset_highway.png)

#### 3. ❄️ Alpine Snow Pass
> High-altitude icy mountain highway featuring snow-covered pine trees, frozen road surfaces, mountain peak backdrops, and crisp winter fog.

![Alpine Snow Pass](./public/screenshots/alpine_snow_pass.png)

#### 4. 🌋 Volcanic Canyon
> Extreme volcanic desert canyon with glowing lava veins, scorched red rock cliffs, fiery ember particles, and deep crimson fog.

![Volcanic Canyon](./public/screenshots/volcanic_canyon.png)

---

## 🌟 Key Features

### 1. 🏎️ Advanced Vehicle Physics & Geometry
- **Procedural 3D Car Models**: Replaces basic blocks with sleek, aerodynamic curved chassis designs featuring rounded fenders, front grilles, glowing LED headlights, tail lights, GT spoilers, exhaust pipes, and underglow.
- **Dynamic Physics Feedback**:
  - **Steering Roll**: Realistic body roll when cornering.
  - **Acceleration/Braking Pitch**: Nose-up acceleration tilt and nose-down heavy braking pitch.
  - **Drift Mechanics**: Hold `SPACE` or `S` while steering to initiate tire-screeching drifts with dynamic particle smoke.
  - **Nitro Boost**: Hit `SHIFT` for instant warp-speed acceleration accompanied by exhaust flames and camera FOV distortion.

### 2. ♾️ Infinite Road & Scenery Looping
- **Zero Road Line Glitches**: Solved Z-fighting depth clipping by utilizing WebGL `polygonOffset` on road line meshes (`factor: -4`, `units: -4`).
- **Endless Environment Generator**: Scenery props (trees, neon pillars, snow peaks, volcano boulders) and road line segments dynamically recycle past the player position up to 750 meters ahead into the horizon for seamless long-distance runs.

### 3. 🚘 Single-Lane AI Traffic Engine
- Traffic cars spawn ahead in designated tracks and travel smoothly down their respective lanes without erratic swerving.
- Smart collision matrix with instant game-over detection and smooth camera recoil.

### 4. 🏆 Dual Game Modes
- **Endless Highway**: Survive as long as possible while avoiding traffic. Score increases based on speed, distance, close passes, and drift multipliers.
- **Time Attack**: Race against the clock! Pass illuminated checkpoint gates to extend time and maximize final points.

### 5. 🎵 Real-Time Web Audio Synthesizer
- Fully procedural audio engine built on native Web Audio API (`AudioContext`). No heavy external MP3 assets required!
- **Features**: Real-time RPM pitch modulation across a 6-speed transmission simulation, gear shift drops, nitro boost roars, drift screeching, and crash sound effects.

---

## 🎮 Controls

| Action | Keyboard Key | Touch / UI Button |
| :--- | :--- | :--- |
| **Accelerate** | `W` or `Up Arrow` | `GAS` Button |
| **Brake / Reverse** | `S` or `Down Arrow` | `BRAKE` Button |
| **Steer Left** | `A` or `Left Arrow` | `LEFT` Button |
| **Steer Right** | `D` or `Right Arrow` | `RIGHT` Button |
| **Drift** | `SPACE` | `DRIFT` Button |
| **Nitro Boost** | `SHIFT` | `NITRO` Button |
| **Pause Game** | `ESC` | `PAUSE` Button (Top-Right) |

---

## 🏗️ Tech Stack & Architecture

- **Core Framework**: React 19 + Vite 6
- **3D Graphics Engine**: Three.js (WebGL renderer, directional lighting, fog density, procedural mesh generation)
- **State Management**: Zustand (Centralized reactive state store)
- **Styling**: Vanilla CSS3 + TailwindCSS (Modern glassmorphism UI & responsive overlays)
- **Icons**: Lucide React

```
3D_Car_RunningGame/
├── public/
│   └── screenshots/         # High-resolution showcase images
├── src/
│   ├── components/          # React UI overlay components
│   │   ├── MainMenu.jsx
│   │   ├── GarageModal.jsx
│   │   ├── TrackSelectorModal.jsx
│   │   ├── HUD.jsx
│   │   ├── Tachometer.jsx
│   │   ├── PauseModal.jsx
│   │   ├── ResultsModal.jsx
│   │   ├── DrivingControls.jsx
│   │   └── ThreeCanvas.jsx
│   ├── engine/              # Core 3D engine & audio system
│   │   ├── GameEngine.js       # Main render loop, loop physics & traffic
│   │   ├── VehicleFactory.js   # 3D procedural vehicle builders
│   │   ├── EnvironmentFactory.js # Track profiles, biome props & lighting
│   │   └── AudioSynthesizer.js  # Web Audio API sound generator
│   ├── state/
│   │   └── useGameStore.js     # Zustand state store
│   ├── App.jsx              # Main App entry container
│   ├── index.css            # Tailwind & global design tokens
│   └── main.jsx             # React entry point
├── package.json
└── vite.config.js
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (`v18.0.0` or higher)
- `npm` or `yarn`

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/your-username/3D_Car_RunningGame.git
   cd 3D_Car_RunningGame
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```

4. **Open in browser**:
   Navigate to `http://localhost:3000` to play the game!

### Production Build
To generate an optimized production bundle:
```bash
npm run build
```
Preview the production build locally:
```bash
npm run preview
```

---

## 📜 License
This project is licensed under the MIT License - feel free to fork, modify, and build upon it!