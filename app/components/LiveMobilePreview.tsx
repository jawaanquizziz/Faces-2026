'use client';

import React, { useState, useRef } from 'react';

interface LiveMobilePreviewProps {
  refreshKey: number; // pass timestamp or counter to force live reload
}

export default function LiveMobilePreview({ refreshKey }: LiveMobilePreviewProps) {
  const [currentRoute, setCurrentRoute] = useState<'/' | '/auth'>('/');
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const handleReload = () => {
    setIsLoading(true);
    if (iframeRef.current) {
      iframeRef.current.src = `${currentRoute}?t=${Date.now()}`;
    }
  };

  const handleSwitchRoute = (route: '/' | '/auth') => {
    setIsLoading(true);
    setCurrentRoute(route);
    if (iframeRef.current) {
      iframeRef.current.src = `${route}?t=${Date.now()}`;
    }
  };

  return (
    <div className={`flex flex-col items-center justify-start transition-all duration-300 ${
      isExpanded 
        ? 'fixed inset-3 sm:inset-6 z-50 bg-[#07080a]/95 p-4 rounded-3xl backdrop-blur-xl border border-zinc-800 shadow-[0_0_80px_rgba(0,0,0,0.9)] overflow-auto flex items-center justify-center' 
        : 'w-full max-w-[390px] pt-1'
    }`}>
      
      {/* Mobile Device Frame Header & Controls */}
      <div className="w-full flex items-center justify-between bg-[#121318] border border-zinc-800 rounded-2xl px-3.5 py-2 mb-3 shadow-xl z-10 relative">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.8)]" />
          <span className="text-[11px] font-black uppercase text-white tracking-wider">
            Live Phone Screen
          </span>
        </div>

        {/* Route Switcher Buttons */}
        <div className="flex items-center gap-1 bg-[#07080a] p-1 rounded-xl border border-zinc-800 text-[10px] font-bold">
          <button
            onClick={() => handleSwitchRoute('/')}
            className={`px-3 py-1 rounded-lg transition-all ${
              currentRoute === '/' 
                ? 'bg-brand-gold text-black font-black shadow-sm' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Feed
          </button>
          <button
            onClick={() => handleSwitchRoute('/auth')}
            className={`px-3 py-1 rounded-lg transition-all ${
              currentRoute === '/auth' 
                ? 'bg-brand-gold text-black font-black shadow-sm' 
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Auth
          </button>
        </div>

        {/* Reload & Expand actions */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleReload}
            className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 text-xs transition-all active:scale-90"
            title="Reload Live Mobile Screen"
          >
            🔄
          </button>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800 text-xs transition-all active:scale-90"
            title={isExpanded ? 'Minimize View' : 'Expand View'}
          >
            {isExpanded ? '✕' : '⛶'}
          </button>
        </div>
      </div>

      {/* iPhone 15 Pro Metallic Device Frame */}
      <div className="relative w-full max-w-[375px] h-[730px] bg-black border-[12px] border-[#1e1f26] rounded-[50px] shadow-[0_30px_70px_-15px_rgba(0,0,0,0.95)] overflow-hidden flex flex-col select-none ring-1 ring-white/15">
        
        {/* Bezel Metallic Highlights */}
        <div className="absolute top-24 -left-[14px] w-1 h-10 bg-zinc-700 rounded-l-md" /> {/* Volume Up */}
        <div className="absolute top-36 -left-[14px] w-1 h-10 bg-zinc-700 rounded-l-md" /> {/* Volume Down */}
        <div className="absolute top-28 -right-[14px] w-1 h-14 bg-zinc-700 rounded-r-md" /> {/* Power Button */}

        {/* Dynamic Island / Camera Notch */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-[110px] h-[26px] bg-black border border-zinc-900 rounded-full z-30 flex items-center justify-between px-3 shadow-md pointer-events-none">
          <div className="w-2.5 h-2.5 rounded-full bg-[#0d0e12] border border-zinc-800/80" />
          <div className="w-2 h-2 rounded-full bg-blue-950/60" />
        </div>

        {/* Top Status Bar Mock */}
        <div className="w-full h-9 bg-black text-[10px] font-extrabold text-zinc-300 flex items-center justify-between px-7 pt-1 z-20 pointer-events-none">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <span className="text-[9px]">5G</span>
            <span>📶</span>
            <span>🔋</span>
          </div>
        </div>

        {/* Loading Spinner Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-30 bg-black/60 backdrop-blur-xs flex items-center justify-center pointer-events-none">
            <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Glass Reflection Highlight Gradient */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.03] to-transparent pointer-events-none z-20" />

        {/* Live Web App Iframe */}
        <div className="flex-1 w-full bg-black relative">
          <iframe
            key={`${currentRoute}-${refreshKey}`}
            ref={iframeRef}
            src={`${currentRoute}?t=${refreshKey}`}
            onLoad={() => setIsLoading(false)}
            className="w-full h-full border-0"
            title="FACES 2026 Live App Screen"
          />
        </div>

        {/* Bottom Home Bar */}
        <div className="w-full h-5 bg-black flex items-center justify-center z-20 pointer-events-none">
          <div className="w-32 h-1 bg-zinc-500 rounded-full" />
        </div>

      </div>

      {/* Footer Helper Text */}
      <p className="text-[10px] text-zinc-500 font-bold tracking-widest uppercase text-center mt-3 flex items-center justify-center gap-1">
        <span>⚡ Live Sync Active</span>
      </p>

    </div>
  );
}
