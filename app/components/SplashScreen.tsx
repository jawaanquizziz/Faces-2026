'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { SoccerBallIcon } from './SoccerLoader';

export default function SplashScreen() {
  const router = useRouter();
  const [screenStage, setScreenStage] = useState<1 | 2>(1);
  const [isSkipping, setIsSkipping] = useState(false);

  useEffect(() => {
    // Stage 1 duration is 2.3 seconds (2300ms)
    // The football animation hits the screen and scales up to cover it at ~2.1s - 2.3s
    const stage1Timer = setTimeout(() => {
      setScreenStage(2);
    }, 2300);

    // Stage 2 duration is 3.1 seconds (3100ms)
    const redirectTimer = setTimeout(() => {
      handleTransitionToAuth();
    }, 5400);

    return () => {
      clearTimeout(stage1Timer);
      clearTimeout(redirectTimer);
    };
  }, []);

  const handleTransitionToAuth = () => {
    setIsSkipping(true);
    // Smooth fade out before redirecting
    setTimeout(() => {
      router.push('/auth');
    }, 400);
  };

  return (
    <div 
      className={`min-h-screen w-full bg-[#050608] text-white flex flex-col items-center justify-center relative overflow-hidden transition-opacity duration-500 select-none ${
        isSkipping ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Universal Ambient glow effects */}
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] pointer-events-none z-0 opacity-40 rounded-full blur-[150px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.3) 0%, transparent 70%)'
        }}
      />

      {/* STAGE 1: Bouncing Football Animation */}
      {screenStage === 1 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          {/* Ground Line Shadow */}
          <div className="absolute left-1/2 -translate-x-1/2 bottom-[25vh] w-28 h-3 bg-black/60 rounded-full blur-sm z-0 animate-shadow-bounce" />

          {/* Bouncing and Zooming Football */}
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 animate-ball-bounce">
            <div className="w-24 h-24 filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.6)]">
              <SoccerBallIcon className="w-full h-full text-white animate-ball-spin" />
            </div>
          </div>
        </div>
      )}

      {/* STAGE 2: Elegant Typography Reveal */}
      {screenStage === 2 && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 z-10 animate-screen-impact">
          {/* Smash impact flash overlay */}
          <div className="absolute inset-0 z-50 pointer-events-none animate-impact-flash" />

          {/* Typography Content Container */}
          <div className="flex flex-col items-center justify-center text-center space-y-6 max-w-lg w-full">
            
            {/* FACES 2026 */}
            <h2 className="text-xl sm:text-2xl font-light tracking-[0.35em] uppercase text-white font-fahkwang opacity-0 animate-[fadeInDown_0.8s_ease-out_0.2s_forwards]">
              FACES 2026
            </h2>

            {/* invictus */}
            <h1 className="text-6xl sm:text-8xl font-normal lowercase tracking-normal text-[#E99C05] font-rubik-fade drop-shadow-[0_0_20px_rgba(233,156,5,0.25)] opacity-0 animate-[zoomIn_1s_cubic-bezier(0.175,0.885,0.32,1.275)_0.5s_forwards]">
              invictus
            </h1>

            {/* RISE BEYOND LIMITS */}
            <p className="text-3xl sm:text-4xl font-normal text-white font-birthstone tracking-wide opacity-0 animate-[fadeInUp_1.2s_ease-out_1.1s_forwards]">
              RISE BEYOND LIMITS
            </p>
          </div>

          {/* Bottom Action / Skip Button */}
          <div className="absolute bottom-10 left-0 right-0 flex flex-col items-center gap-2 opacity-0 animate-[fadeIn_1s_ease-out_1.6s_forwards]">
            <button
              onClick={handleTransitionToAuth}
              className="px-6 py-2.5 bg-zinc-900/60 hover:bg-zinc-800/80 border border-zinc-800 text-[10px] font-black uppercase tracking-widest text-zinc-400 hover:text-white rounded-full transition-all active:scale-95 flex items-center gap-2"
            >
              <span>ENTER PORTAL</span>
              <span className="font-bold">➔</span>
            </button>
          </div>
        </div>
      )}

      {/* Styled JSX for Custom Keyframe Animations */}
      <style jsx global>{`
        /* Stage 1: Ball Physics & Animations */
        
        @keyframes ball-bounce {
          0% {
            transform: translate3d(-50%, -60vh, 0) scale3d(1, 1, 1);
            animation-timing-function: ease-in;
          }
          18% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1.25, 0.75, 1);
          }
          22% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1, 1, 1);
            animation-timing-function: ease-out;
          }
          42% {
            transform: translate3d(-50%, -12vh, 0) scale3d(0.95, 1.05, 1);
            animation-timing-function: ease-in;
          }
          62% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1.18, 0.82, 1);
          }
          66% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1, 1, 1);
            animation-timing-function: ease-out;
          }
          78% {
            transform: translate3d(-50%, 8vh, 0) scale3d(0.98, 1.02, 1);
            animation-timing-function: ease-in;
          }
          90% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1, 1, 1);
          }
          94% {
            transform: translate3d(-50%, 20vh, 0) scale3d(1.05, 0.95, 1);
            animation-timing-function: cubic-bezier(0.55, 0.055, 0.675, 0.19);
          }
          100% {
            transform: translate3d(-50%, -50%, 0) scale3d(70, 70, 1);
          }
        }

        @keyframes shadow-bounce {
          0% {
            transform: translate3d(-50%, 0, 0) scale3d(0.2, 0.2, 1);
            opacity: 0.1;
            animation-timing-function: ease-in;
          }
          18% {
            transform: translate3d(-50%, 0, 0) scale3d(1.3, 1, 1);
            opacity: 0.85;
          }
          22% {
            transform: translate3d(-50%, 0, 0) scale3d(1, 1, 1);
            opacity: 0.8;
            animation-timing-function: ease-out;
          }
          42% {
            transform: translate3d(-50%, 0, 0) scale3d(0.5, 0.5, 1);
            opacity: 0.25;
            animation-timing-function: ease-in;
          }
          62% {
            transform: translate3d(-50%, 0, 0) scale3d(1.2, 1, 1);
            opacity: 0.8;
          }
          66% {
            transform: translate3d(-50%, 0, 0) scale3d(1, 1, 1);
            opacity: 0.75;
            animation-timing-function: ease-out;
          }
          78% {
            transform: translate3d(-50%, 0, 0) scale3d(0.7, 0.7, 1);
            opacity: 0.45;
            animation-timing-function: ease-in;
          }
          90% {
            transform: translate3d(-50%, 0, 0) scale3d(1, 1, 1);
            opacity: 0.85;
          }
          94% {
            transform: translate3d(-50%, 0, 0) scale3d(1.1, 1, 1);
            opacity: 0.9;
          }
          100% {
            transform: translate3d(-50%, 0, 0) scale3d(20, 20, 1);
            opacity: 0;
          }
        }

        @keyframes ball-spin {
          0% {
            transform: rotate(0deg);
          }
          90% {
            transform: rotate(720deg);
          }
          100% {
            transform: rotate(960deg);
          }
        }

        .animate-ball-bounce {
          animation: ball-bounce 2.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite;
          transform-origin: bottom center;
          will-change: transform;
        }

        .animate-shadow-bounce {
          animation: shadow-bounce 2.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite;
          will-change: transform, opacity;
        }

        .animate-ball-spin {
          animation: ball-spin 2.3s cubic-bezier(0.25, 0.46, 0.45, 0.94) infinite;
        }

        /* Stage 2: Smash impact and Reveal Animations */

        @keyframes impact-flash {
          0% {
            opacity: 1;
            background-color: rgba(255, 255, 255, 0.95);
          }
          30% {
            background-color: rgba(255, 255, 255, 0.3);
          }
          100% {
            opacity: 0;
            background-color: transparent;
          }
        }

        @keyframes screen-shake {
          0%, 100% { transform: translate3d(0, 0, 0); }
          10%, 30%, 50%, 70%, 90% { transform: translate3d(-6px, -4px, 0); }
          20%, 40%, 60%, 80% { transform: translate3d(6px, 4px, 0); }
        }

        .animate-impact-flash {
          animation: impact-flash 0.6s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
        }

        .animate-screen-impact {
          animation: screen-shake 0.4s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
        }

        /* Text transitions */

        @keyframes fadeInDown {
          from {
            opacity: 0;
            transform: translate3d(0, -25px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translate3d(0, 25px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @keyframes zoomIn {
          from {
            opacity: 0;
            transform: scale3d(0.85, 0.85, 1);
          }
          to {
            opacity: 1;
            transform: scale3d(1, 1, 1);
          }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
}
