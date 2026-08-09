'use client';

import React from 'react';
import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#07080a] text-white flex items-center justify-center p-6 selection:bg-amber-400 selection:text-black">
      <div className="max-w-md w-full bg-[#111319] border border-zinc-800 rounded-3xl p-8 text-center space-y-6 shadow-2xl relative overflow-hidden">
        
        <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400 shadow-[0_0_30px_rgba(245,158,11,0.15)]">
          <span className="text-3xl font-black font-mono">404</span>
        </div>

        <div className="space-y-2">
          <h1 className="text-2xl font-black uppercase tracking-tight font-outfit text-white">
            Page Not Found
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            The page or festival route you are looking for does not exist or has been moved.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Link
            href="/"
            className="flex-1 py-3 px-4 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg text-center"
          >
            ← Back to Home
          </Link>
          <Link
            href="/oauthcouncil"
            className="flex-1 py-3 px-4 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-200 font-bold text-xs uppercase tracking-wider rounded-xl transition-colors text-center"
          >
            Admin Panel
          </Link>
        </div>

      </div>
    </div>
  );
}
