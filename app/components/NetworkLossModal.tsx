'use client';

import React, { useState, useEffect } from 'react';
import { SoccerBallIcon } from './SoccerLoader';

export default function NetworkLossModal() {
  const [isOffline, setIsOffline] = useState(false);
  const [isReloading, setIsReloading] = useState(false);

  useEffect(() => {
    // Initial check
    if (typeof window !== 'undefined') {
      setIsOffline(!navigator.onLine);

      const handleOffline = () => setIsOffline(true);
      const handleOnline = () => {
        setIsOffline(false);
        setIsReloading(false);
      };

      window.addEventListener('offline', handleOffline);
      window.addEventListener('online', handleOnline);

      return () => {
        window.removeEventListener('offline', handleOffline);
        window.removeEventListener('online', handleOnline);
      };
    }
  }, []);

  const handleReload = async () => {
    setIsReloading(true);

    // Try checking connection by fetching a lightweight resource or checking navigator
    if (typeof window !== 'undefined') {
      try {
        const response = await fetch('/favicon.ico', { cache: 'no-store', method: 'HEAD' });
        if (response.ok) {
          setIsOffline(false);
          setIsReloading(false);
          return;
        }
      } catch (err) {
        // Still offline
      }

      // If still offline, trigger window reload after short visual feedback
      setTimeout(() => {
        window.location.reload();
      }, 600);
    }
  };

  if (!isOffline) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn selection:bg-brand-gold selection:text-black">
      <div className="relative w-full max-w-sm bg-[#090b0e] border border-red-500/30 rounded-3xl p-6 sm:p-7 shadow-[0_0_50px_rgba(239,68,68,0.25)] flex flex-col items-center text-center space-y-5 overflow-hidden">
        
        {/* Glow ambient background element */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-red-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-brand-gold/20 rounded-full blur-3xl pointer-events-none" />

        {/* Top Warning Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-800/50 text-red-400 text-[10px] font-black uppercase tracking-widest font-mono">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          Network Disconnected
        </div>

        {/* Title and message */}
        <div className="space-y-2">
          <h3 className="text-xl font-black text-white uppercase tracking-tight font-fahkwang">
            No Internet Connection
          </h3>
          <p className="text-xs text-zinc-400 font-medium leading-relaxed max-w-[260px] mx-auto">
            You seem to be offline. Check your network connection and tap below to reload.
          </p>
        </div>

        {/* Reload Button with Rotating Football Icon */}
        <button
          onClick={handleReload}
          disabled={isReloading}
          className="w-full py-4 px-6 bg-gradient-to-r from-brand-gold via-[#f5b638] to-brand-gold hover:from-[#f5b638] hover:to-brand-gold text-black rounded-2xl font-black text-xs uppercase tracking-widest transition-all duration-300 shadow-[0_4px_25px_rgba(233,156,5,0.4)] flex items-center justify-center gap-3 active:scale-95 cursor-pointer disabled:opacity-80"
        >
          {/* Rotating Football Icon as the Reload Icon */}
          <SoccerBallIcon
            className={`w-5 h-5 text-black filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.4)] animate-spin`}
            style={{ animationDuration: isReloading ? '0.7s' : '2.5s' }}
          />
          <span>{isReloading ? 'Reconnecting...' : 'Reload Page'}</span>
        </button>

        {/* Micro subtext */}
        <p className="text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
          FACES 2026 • Live Connection Guard
        </p>
      </div>
    </div>
  );
}
