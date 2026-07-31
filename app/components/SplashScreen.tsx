'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import FootballKicker from './FootballKicker';
import { SoccerBallIcon } from './SoccerLoader';

export default function SplashScreen() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Festival Arena...');

  useEffect(() => {
    const duration = 2800; // 2.8 seconds total
    const intervalTime = 35;
    const totalSteps = duration / intervalTime;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      const percent = Math.min(100, Math.floor((currentStep / totalSteps) * 100));
      setProgress(percent);

      if (percent < 30) {
        setStatusText('Initializing tournament protocols & venue maps...');
      } else if (percent < 65) {
        setStatusText('Loading 32 thrilling sports and cultural events...');
      } else if (percent < 95) {
        setStatusText('Preparing registration portal & athlete rosters...');
      } else {
        setStatusText('Welcome to FACES 2026! Redirecting to Auth Arena...');
      }

      if (currentStep >= totalSteps) {
        clearInterval(timer);
        setTimeout(() => {
          router.push('/auth');
        }, 300);
      }
    }, intervalTime);

    return () => clearInterval(timer);
  }, [router]);

  const handleSkip = () => {
    router.push('/auth');
  };

  return (
    <div className="min-h-screen w-full bg-[#07080a] text-white font-sans flex flex-col items-center justify-between p-6 relative overflow-hidden selection:bg-brand-gold selection:text-black">
      {/* Background Ambient Glow & Lighting Effects */}
      <div 
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[600px] h-[600px] pointer-events-none z-0 opacity-60 rounded-full blur-[120px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.45) 0%, rgba(200, 100, 0, 0.15) 50%, transparent 75%)'
        }}
      />
      <div 
        className="absolute bottom-10 -left-20 w-[400px] h-[400px] pointer-events-none z-0 opacity-30 rounded-full blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(233, 156, 5, 0.3) 0%, transparent 70%)'
        }}
      />
      <div 
        className="absolute top-1/3 -right-20 w-[400px] h-[400px] pointer-events-none z-0 opacity-30 rounded-full blur-[100px]"
        style={{
          background: 'radial-gradient(circle, rgba(255, 184, 0, 0.25) 0%, transparent 70%)'
        }}
      />

      {/* Top Header Stamp */}
      <div className="z-10 mt-4 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-zinc-900/80 border border-zinc-800 backdrop-blur-md shadow-lg shadow-black/50">
          <SoccerBallIcon className="w-4 h-4 text-brand-gold animate-[spin_4s_infinite_linear]" />
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-brand-gold">
            OFFICIAL FESTIVAL ENTRY
          </span>
        </div>
      </div>

      {/* Main Centerpiece Animation */}
      <div className="z-10 flex flex-col items-center justify-center my-auto w-full max-w-lg text-center">
        <div className="relative mb-2 transition-transform duration-700 hover:scale-105">
          <FootballKicker size={320} glow={true} />
        </div>

        <h1 className="text-5xl md:text-6xl font-black uppercase tracking-tighter bg-gradient-to-r from-[#FFB800] via-[#E99C05] to-[#FF8A00] bg-clip-text text-transparent drop-shadow-[0_4px_25px_rgba(233,156,5,0.4)] animate-[pulse_3s_infinite_ease-in-out]">
          FACES 2026
        </h1>
        <p className="mt-2 text-xs md:text-sm font-extrabold text-zinc-300 tracking-[0.25em] uppercase">
          32 EVENTS • SPORTS & CULTURAL FESTIVAL
        </p>
        <p className="mt-1 text-[11px] text-zinc-500 font-medium">
          Get ready for the biggest collegiate championship & cultural extravaganza
        </p>

        {/* Progress & Loading Bar */}
        <div className="w-full max-w-xs mt-8 space-y-2.5">
          <div className="flex justify-between items-center text-[11px] font-bold tracking-wider">
            <span className="text-zinc-400 truncate pr-2">{statusText}</span>
            <span className="text-brand-gold font-mono font-black">{progress}%</span>
          </div>

          <div className="h-2 w-full bg-zinc-900 border border-zinc-800 rounded-full overflow-hidden p-0.5 shadow-inner">
            <div 
              className="h-full bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#FBBF24] rounded-full transition-all duration-100 ease-out shadow-[0_0_12px_rgba(233,156,5,0.8)]"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Footer / Action Button */}
      <div className="z-10 mb-4 w-full max-w-xs flex flex-col items-center gap-3">
        <button
          onClick={handleSkip}
          className="w-full py-3 px-6 bg-gradient-to-r from-brand-gold to-[#d48800] hover:from-[#f5a816] hover:to-[#e19205] text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_0_25px_rgba(233,156,5,0.4)] transition-all transform active:scale-95 flex items-center justify-center gap-2 group"
        >
          <span>ENTER AUTH ARENA</span>
          <span className="transition-transform duration-200 group-hover:translate-x-1 font-bold">➔</span>
        </button>
        <span className="text-[10px] text-zinc-600 font-semibold tracking-wider">
          AUTOMATIC REDIRECT UPON COMPLETION
        </span>
      </div>
    </div>
  );
}
