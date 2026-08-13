'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled app boundary error:', error);
  }, [error]);

  const handleTryAgain = () => {
    try {
      reset();
    } catch {
      window.location.reload();
    }
  };

  return (
    <div className="min-h-screen bg-[#07080a] text-white flex items-center justify-center p-6 selection:bg-amber-400 selection:text-black">
      <div className="max-w-md w-full bg-[#111319] border border-red-900/60 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        
        <div className="w-16 h-16 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center justify-center mx-auto text-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.15)]">
          <span className="text-2xl font-black">⚠️</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black uppercase tracking-tight font-outfit text-white">
            Something Went Wrong
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            An unexpected error occurred while loading this page.
          </p>
          {error?.message && (
            <div className="mt-3 p-3 bg-red-950/60 border border-red-900/50 rounded-xl text-red-300 text-[11px] font-mono text-left break-words overflow-x-auto">
              <span className="font-bold block text-red-400 mb-1">Details:</span>
              {error.message}
            </div>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={handleTryAgain}
            className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg text-center cursor-pointer active:scale-95"
          >
            Try Again
          </button>
          <a
            href="/"
            className="flex-1 py-3 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors text-center cursor-pointer active:scale-95"
          >
            Go Home
          </a>
        </div>

      </div>
    </div>
  );
}
