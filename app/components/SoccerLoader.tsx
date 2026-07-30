'use client';

import React, { useEffect, useState, useRef } from 'react';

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

interface BallState {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vRot: number;
  opacity: number;
  hasGlow: boolean;
}

interface SoccerLoaderProps {
  message?: string;
}

export default function SoccerLoader({ message = 'Creating student profile...' }: SoccerLoaderProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [balls, setBalls] = useState<BallState[]>([]);
  const requestRef = useRef<number | null>(null);
  const ballsRef = useRef<BallState[]>([]);

  useEffect(() => {
    // Initialize bouncing soccer balls moving here and there across the viewport
    const width = typeof window !== 'undefined' ? window.innerWidth : 800;
    const height = typeof window !== 'undefined' ? window.innerHeight : 600;

    const numBalls = 15;
    const initialBalls: BallState[] = Array.from({ length: numBalls }).map((_, i) => {
      const size = Math.floor(Math.random() * 34) + 40; // 40px to 74px
      const x = Math.random() * Math.max(width - size - 40, 100) + 20;
      const y = Math.random() * Math.max(height - size - 40, 100) + 20;
      
      // Random velocity vector (moving here and there diagonally)
      const speed = Math.random() * 2.8 + 2.2;
      const angle = Math.random() * Math.PI * 2;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      
      return {
        id: i,
        x,
        y,
        vx,
        vy,
        size,
        rotation: Math.random() * 360,
        vRot: (Math.random() - 0.5) * 6 + (vx > 0 ? 2 : -2),
        opacity: Math.random() * 0.4 + 0.55,
        hasGlow: i % 2 === 0,
      };
    });

    ballsRef.current = initialBalls;
    setBalls([...initialBalls]);

    const updatePhysics = () => {
      const w = typeof window !== 'undefined' ? window.innerWidth : 800;
      const h = typeof window !== 'undefined' ? window.innerHeight : 600;

      const updated = ballsRef.current.map((ball) => {
        let newX = ball.x + ball.vx;
        let newY = ball.y + ball.vy;
        let newVx = ball.vx;
        let newVy = ball.vy;

        // Bounce off Left / Right edges
        if (newX <= 0) {
          newX = 0;
          newVx = Math.abs(newVx);
          ball.vRot = -ball.vRot;
        } else if (newX + ball.size >= w) {
          newX = w - ball.size;
          newVx = -Math.abs(newVx);
          ball.vRot = -ball.vRot;
        }

        // Bounce off Top / Bottom edges
        if (newY <= 0) {
          newY = 0;
          newVy = Math.abs(newVy);
        } else if (newY + ball.size >= h) {
          newY = h - ball.size;
          newVy = -Math.abs(newVy);
        }

        return {
          ...ball,
          x: newX,
          y: newY,
          vx: newVx,
          vy: newVy,
          rotation: (ball.rotation + ball.vRot) % 360,
        };
      });

      ballsRef.current = updated;
      setBalls(updated);
      requestRef.current = requestAnimationFrame(updatePhysics);
    };

    requestRef.current = requestAnimationFrame(updatePhysics);

    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#040507]/95 backdrop-blur-md overflow-hidden select-none animate-fadeIn"
    >
      {/* Dynamic Bouncing Footballs Moving Here and There */}
      <div className="absolute inset-0 w-full h-full pointer-events-none overflow-hidden">
        {balls.map((ball) => (
          <div
            key={ball.id}
            className="absolute top-0 left-0 will-change-transform transition-none"
            style={{
              transform: `translate3d(${ball.x}px, ${ball.y}px, 0px) rotate(${ball.rotation}deg)`,
              width: `${ball.size}px`,
              height: `${ball.size}px`,
              opacity: ball.opacity,
              filter: ball.hasGlow 
                ? 'drop-shadow(0 0 14px rgba(233, 156, 5, 0.55))' 
                : 'drop-shadow(0 4px 10px rgba(0, 0, 0, 0.85))',
            }}
          >
            <SoccerBallIcon className="w-full h-full" />
          </div>
        ))}
      </div>

      {/* Center Glassmorphic Profile Creation Status Card */}
      <div className="relative z-10 flex flex-col items-center gap-7 p-8 sm:p-10 bg-[#101218]/95 border border-brand-gold/40 rounded-3xl shadow-[0_0_60px_rgba(0,0,0,0.9)] backdrop-blur-xl max-w-sm w-[90%] text-center transform scale-100 animate-scaleUp">
        
        {/* Large Centered Floating & Spinning Soccer Ball */}
        <div className="relative flex items-center justify-center w-28 h-28">
          <div className="absolute inset-0 rounded-full bg-brand-gold/35 blur-2xl animate-pulse" />
          <div className="absolute -inset-2 rounded-full border border-brand-gold/30 animate-ping opacity-30" />
          <SoccerBallIcon className="w-24 h-24 animate-spin filter drop-shadow-[0_0_20px_rgba(233,156,5,0.7)]" style={{ animationDuration: '3s' }} />
        </div>

        {/* Status Message and Branding */}
        <div className="flex flex-col gap-2 w-full">
          <h2 className="text-2xl font-black tracking-widest uppercase text-white font-serif">
            FACES <span className="text-brand-gold glow-text-gold">2026</span>
          </h2>
          <p className="text-xs sm:text-sm font-extrabold tracking-[0.2em] text-brand-gold uppercase animate-pulse mt-1">
            {message}
          </p>
        </div>

        {/* Sleek Progress Bar */}
        <div className="w-full h-2 bg-zinc-950 border border-zinc-800 rounded-full overflow-hidden p-0.5 shadow-inner">
          <div className="h-full bg-gradient-to-r from-brand-gold via-yellow-300 to-brand-gold rounded-full w-[40%] animate-[slideBar_1.8s_infinite_ease-in-out]" 
               style={{
                 animationName: 'slideBar'
               }}
          />
        </div>

        <p className="text-[10px] text-zinc-400 font-semibold tracking-wider uppercase">
          Please wait while we generate your digital festival pass...
        </p>
      </div>

      <style jsx global>{`
        @keyframes slideBar {
          0% {
            transform: translateX(-100%);
          }
          50% {
            transform: translateX(200%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        @keyframes scaleUp {
          from {
            transform: scale(0.92);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
      `}</style>
    </div>
  );
}
