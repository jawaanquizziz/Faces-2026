'use client';

import React, { useEffect, useState } from 'react';

export const SoccerBallIcon = ({ className, style }: { className?: string; style?: React.CSSProperties }) => (
  <svg
    className={className}
    style={style}
    viewBox="0 0 512 512"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      fill="#FFFFFF"
      stroke="#000000"
      strokeWidth="16"
      strokeLinejoin="round"
      d="M256,16 C123.45,16 16,123.45 16,256 C16,388.55 123.45,496 256,496 C388.55,496 496,388.55 496,256 C496,123.45 388.55,16 256,16 Z"
    />
    {/* Center pentagon */}
    <polygon
      fill="#000000"
      stroke="#000000"
      strokeWidth="12"
      points="256,190 318,235 294,308 218,308 194,235"
    />
    {/* Inner lines connecting to edges */}
    <line x1="256" y1="190" x2="256" y2="86" stroke="#000000" strokeWidth="16" />
    <line x1="318" y1="235" x2="415" y2="204" stroke="#000000" strokeWidth="16" />
    <line x1="294" y1="308" x2="354" y2="394" stroke="#000000" strokeWidth="16" />
    <line x1="218" y1="308" x2="158" y2="394" stroke="#000000" strokeWidth="16" />
    <line x1="194" y1="235" x2="97" y2="204" stroke="#000000" strokeWidth="16" />
    {/* Outer elements */}
    <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="256,86 210,50 302,50" />
    <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="415,204 466,160 448,256" />
    <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="354,394 425,350 326,456" />
    <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="158,394 87,350 186,456" />
    <polygon fill="#000000" stroke="#000000" strokeWidth="8" points="97,204 46,160 64,256" />
    
    <line x1="210" y1="50" x2="97" y2="204" stroke="#000000" strokeWidth="16" />
    <line x1="302" y1="50" x2="415" y2="204" stroke="#000000" strokeWidth="16" />
    <line x1="448" y1="256" x2="354" y2="394" stroke="#000000" strokeWidth="16" />
    <line x1="326" y1="456" x2="186" y2="456" stroke="#000000" strokeWidth="16" />
    <line x1="158" y1="394" x2="64" y2="256" stroke="#000000" strokeWidth="16" />
  </svg>
);

interface SoccerLoaderProps {
  message?: string;
}

export default function SoccerLoader({ message = 'Loading FACES 2026...' }: SoccerLoaderProps) {
  const [balls, setBalls] = useState<{ id: number; left: number; delay: number; scale: number; speed: number }[]>([]);

  useEffect(() => {
    // Generate randomized paths for 12 falling soccer balls
    const generatedBalls = Array.from({ length: 12 }).map((_, i) => ({
      id: i,
      left: Math.random() * 90 + 5, // 5% to 95% width
      delay: Math.random() * 3.5, // delay up to 3.5s
      scale: Math.random() * 0.5 + 0.5, // scale 0.5 to 1.0
      speed: Math.random() * 2 + 3, // speed 3s to 5s
    }));
    setBalls(generatedBalls);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#050608] overflow-hidden select-none">
      {/* Background Falling Soccer Balls */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
        {balls.map((ball) => (
          <div
            key={ball.id}
            className="absolute top-0 animate-fall"
            style={{
              left: `${ball.left}%`,
              animationDelay: `${ball.delay}s`,
              animationDuration: `${ball.speed}s`,
              transform: `scale(${ball.scale})`,
              width: '64px',
              height: '64px',
            }}
          >
            <SoccerBallIcon className="w-full h-full drop-shadow-[0_4px_10px_rgba(0,0,0,0.5)]" />
          </div>
        ))}
      </div>

      {/* Foreground Content Card */}
      <div className="relative z-10 flex flex-col items-center gap-6 px-6 text-center">
        {/* Large Centered Spinning Soccer Ball */}
        <div className="relative flex items-center justify-center w-24 h-24 mb-2">
          <div className="absolute inset-0 rounded-full bg-brand-gold/20 blur-xl animate-pulse" />
          <SoccerBallIcon className="w-20 h-20 animate-spin" style={{ animationDuration: '2.5s' }} />
        </div>

        {/* Pulse Loading Message */}
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold tracking-widest uppercase text-white font-sans sm:text-2xl">
            FACES <span className="text-brand-gold glow-text-gold">2026</span>
          </h2>
          <p className="text-sm font-medium tracking-wider text-zinc-400 animate-pulse mt-1">
            {message}
          </p>
        </div>

        {/* Small horizontal loading bar */}
        <div className="w-40 h-1.5 bg-zinc-900 rounded-full overflow-hidden mt-2">
          <div className="h-full bg-gradient-to-r from-brand-gold to-brand-gold-dark rounded-full animate-infinite-loading w-[35%] animate-[loading_1.5s_infinite_ease-in-out]" 
               style={{
                 animationName: 'loading'
               }}
          />
        </div>
      </div>

      <style jsx global>{`
        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(150%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
      `}</style>
    </div>
  );
}
