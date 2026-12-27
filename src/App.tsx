import { useEffect, useRef, useState } from 'react';
import { WheelCanvas } from './WheelCanvas';
import { WHEELS, type WheelId } from './wheels';

export function App() {
  const [wheelId, setWheelId] = useState<WheelId>('love');
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userPausedRef = useRef(false);
  const config = WHEELS[wheelId];

  useEffect(() => {
    document.title = config.windowTitle;
  }, [config.windowTitle]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    const removeGestureListeners = () => {
      window.removeEventListener('pointerdown', startOnGesture);
      window.removeEventListener('keydown', startOnGesture);
      window.removeEventListener('touchstart', startOnGesture);
    };

    const startOnGesture = (e: Event) => {
      if (userPausedRef.current) {
        removeGestureListeners();
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target?.closest('[data-audio-toggle="true"]')) return;
      audio
        .play()
        .then(() => {
          removeGestureListeners();
        })
        .catch(() => {
          // Wait for next gesture if still blocked
        });
    };

    audio
      .play()
      .then(() => {
        removeGestureListeners();
      })
      .catch(() => {
        window.addEventListener('pointerdown', startOnGesture);
        window.addEventListener('keydown', startOnGesture);
        window.addEventListener('touchstart', startOnGesture);
      });

    return () => {
      removeGestureListeners();
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
    };
  }, []);

  const toggleMusic = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      userPausedRef.current = false;
      audio.play().catch(() => {});
    } else {
      userPausedRef.current = true;
      audio.pause();
    }
  };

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

      <audio
        ref={audioRef}
        src="/assets/aistudio/alfaz_87fc7fdb.mp3"
        autoPlay
        loop
        preload="auto"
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

      <button
        type="button"
        data-audio-toggle="true"
        onClick={toggleMusic}
        aria-label={isPlaying ? 'Pause background music' : 'Play background music'}
        title={isPlaying ? 'Pause music' : 'Play music'}
        className="fixed right-5 bottom-4 z-20 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#dbb066]/35 text-[#dbb066]/85 transition-colors hover:border-[#dbb066]/80 hover:text-[#fff2e0]"
      >
        {isPlaying ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        )}
      </button>
    </main>
  );
}

export default App;
