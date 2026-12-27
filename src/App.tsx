import { useEffect, useState } from 'react';
import { WheelCanvas } from './WheelCanvas';
import { WHEELS, type WheelId } from './wheels';

export function App() {
  const [wheelId, setWheelId] = useState<WheelId>('love');
  const config = WHEELS[wheelId];

  useEffect(() => {
    document.title = config.windowTitle;
  }, [config.windowTitle]);

  return (
    <main className="relative h-screen w-screen overflow-hidden select-none">
      <video
        src="/assets/aistudio/WhatsApp_Video_2026-12-27_at_12.04.16_PM_239cc2aa.mp4"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full object-cover object-[center_22%]"
      />

      <div className="relative z-10 h-full w-full">
        <WheelCanvas config={config} />
      </div>

      <nav
        aria-label="Select phrase wheel"
        className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-6 font-[Helvetica,Arial,sans-serif] text-[10px] font-bold tracking-[0.2em] uppercase"
      >
        <button
          type="button"
          onClick={() => setWheelId('love')}
          className={`cursor-pointer border-b pb-1 transition-colors ${
            wheelId === 'love'
              ? 'border-[#dbb066] text-[#fff2e0]'
              : 'border-transparent text-[#dbb066]/45 hover:text-[#dbb066]/85'
          }`}
        >
          Mi Vida
        </button>
      </nav>
    </main>
  );
}

export default App;
