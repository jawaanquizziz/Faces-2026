'use client';

import React, { useEffect, useRef } from 'react';

export default function InvictusAnimatedTitle() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Floating ambient gold particles background effect
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.offsetWidth || 340);
    let height = (canvas.height = canvas.offsetHeight || 160);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.offsetWidth || 340;
      height = canvas.height = canvas.offsetHeight || 160;
    };

    window.addEventListener('resize', handleResize);

    const particleCount = 35;
    const particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      size: Math.random() * 2 + 0.8,
      speedY: Math.random() * 0.4 + 0.15,
      speedX: (Math.random() - 0.5) * 0.2,
      opacity: Math.random() * 0.7 + 0.3,
      pulseSpeed: Math.random() * 0.03 + 0.01,
    }));

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.y -= p.speedY;
        p.x += p.speedX;
        p.opacity += Math.sin(Date.now() * p.pulseSpeed) * 0.02;

        if (p.y < 0) {
          p.y = height;
          p.x = Math.random() * width;
        }
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;

        ctx.save();
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(245, 185, 45, ${Math.max(
          0.1,
          Math.min(0.9, p.opacity)
        )})`;
        ctx.shadowBlur = p.size * 3;
        ctx.shadowColor = '#e99c05';
        ctx.fill();
        ctx.restore();
      });

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <div className="relative w-full max-w-sm mx-auto flex flex-col items-center justify-center py-4 select-none overflow-hidden group">

      {/* Particle Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-0 opacity-80"
      />

      {/* Background Glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-32 pointer-events-none z-0 opacity-50 rounded-full blur-3xl animate-pulse"
        style={{
          background:
            'radial-gradient(circle, rgba(233,156,5,0.4) 0%, rgba(245,185,45,0.1) 60%, transparent 80%)',
        }}
      />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-1.5 px-2">

        {/* FACES 2026 */}
        <h2
          className="text-[13px] sm:text-sm font-extrabold uppercase tracking-[0.35em] text-zinc-300 drop-shadow-sm flex items-center gap-2"
          style={{
            fontFamily: '"Fahkwang", sans-serif',
          }}
        >
          <span className="h-[1px] w-6 bg-gradient-to-r from-transparent to-amber-500/80 inline-block" />

          <span className="bg-gradient-to-r from-white via-zinc-200 to-amber-200 bg-clip-text text-transparent">
            FACES 2026
          </span>

          <span className="h-[1px] w-6 bg-gradient-to-l from-transparent to-amber-500/80 inline-block" />
        </h2>

        {/* INVICTUS */}
        <div className="relative py-1">
          <h1
            className="text-[44px] sm:text-[52px] leading-none text-transparent bg-clip-text drop-shadow-[0_4px_25px_rgba(233,156,5,0.45)] animate-shimmer"
            style={{
              fontFamily: '"Rubik 80s Fade", cursive',
              backgroundImage:
                'linear-gradient(110deg,#FDE68A 0%,#E99C05 35%,#FFFFFF 50%,#E99C05 65%,#FDE68A 100%)',
              backgroundSize: '200% 100%',
            }}
          >
            invictus
          </h1>

          {/* Sparkles */}
          <div className="absolute -top-1 -right-2 text-amber-300 animate-ping opacity-75">
            ✦
          </div>

          <div className="absolute -bottom-1 -left-2 text-amber-200 animate-pulse opacity-80">
            ✦
          </div>
        </div>

        {/* Tagline */}
        <p
          className="text-2xl sm:text-3xl text-amber-200/90 drop-shadow-[0_2px_10px_rgba(233,156,5,0.3)] animate-breath"
          style={{
            fontFamily: '"Birthstone", cursive',
          }}
        >
          RISE BEYOND LIMITS
        </p>

      </div>
    </div>
  );
}

