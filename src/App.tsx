import React, { useEffect, useRef } from 'react';
import { StartGame } from './game/main';
import { HUD } from './components/HUD';
import { EventBus } from './EventBus';
import { setupScriptEngine } from './ScriptEngine';

setupScriptEngine();

const App: React.FC = () => {
  const initialized = useRef(false);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    
    // We want the game to run continuously
    const game = StartGame('game-container');
    
    return () => {
      game.destroy(true);
      initialized.current = false;
      EventBus.removeAllListeners();
    };
  }, []);

  return (
    <div className="w-full h-full relative bg-black flex justify-center items-center overflow-hidden">
      {/* Container to maintain aspect ratio for the game (540x960) */}
      <div className="w-full h-full max-w-[540px] max-h-[960px] relative shadow-2xl">
        <div id="game-container" className="w-full h-full absolute inset-0" />
        <HUD />
      </div>
    </div>
  );
};

export default App;
