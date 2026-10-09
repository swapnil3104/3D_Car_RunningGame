import React, { useState } from 'react';
import { ThreeCanvas } from './components/ThreeCanvas';
import { MainMenu } from './components/MainMenu';
import { GarageModal } from './components/GarageModal';
import { TrackSelectorModal } from './components/TrackSelectorModal';
import { HUD } from './components/HUD';
import { PauseModal } from './components/PauseModal';
import { ResultsModal } from './components/ResultsModal';
import { DrivingControls } from './components/DrivingControls';

export const App = () => {
  const [isGarageOpen, setIsGarageOpen] = useState(false);
  const [isTrackOpen, setIsTrackOpen] = useState(false);

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* 3D WebGL Canvas Engine */}
      <ThreeCanvas />

      {/* React UI Component Overlays */}
      <MainMenu
        onOpenGarage={() => setIsGarageOpen(true)}
        onOpenTrack={() => setIsTrackOpen(true)}
      />

      <GarageModal
        isOpen={isGarageOpen}
        onClose={() => setIsGarageOpen(false)}
      />

      <TrackSelectorModal
        isOpen={isTrackOpen}
        onClose={() => setIsTrackOpen(false)}
      />

      <HUD />
      <DrivingControls />
      <PauseModal />
      <ResultsModal />
    </div>
  );
};
export default App;
