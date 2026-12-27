import { useEffect, useState } from 'react';
import { WheelCanvas } from './WheelCanvas';
import { WHEELS, type WheelId } from './wheels';

export function App() {
  const [wheelId, setWheelId] = useState<WheelId>('sorry');
  const config = WHEELS[wheelId];

  useEffect(() => {
    document.title = config.windowTitle;
  }, [config.windowTitle]);

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      <WheelCanvas config={config} />

      <nav
        aria-label="Select phrase wheel"
        className="fixed bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-6 font-[Helvetica,Arial,sans-serif] text-[10px] font-bold tracking-[0.2em] uppercase"
      >
        <button
          type="button"
          onClick={() => setWheelId('sorry')}
          className={`cursor-pointer border-b pb-1 transition-colors ${
            wheelId === 'sorry'
              ? 'border-[#dbb066] text-[#fff2e0]'
              : 'border-transparent text-[#dbb066]/45 hover:text-[#dbb066]/85'
          }`}
        >
          100 Sorry
        </button>
        <button
          type="button"
          onClick={() => setWheelId('love')}
          className={`cursor-pointer border-b pb-1 transition-colors ${
            wheelId === 'love'
              ? 'border-[#dbb066] text-[#fff2e0]'
              : 'border-transparent text-[#dbb066]/45 hover:text-[#dbb066]/85'
          }`}
        >
          200 Love
        </button>
      </nav>
    </main>
  );
}

export default App;
