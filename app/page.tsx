'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUserSession, FOOTBALL_BRACKET } from './lib/mockDb';
import FootballKicker from './components/FootballKicker';
import { SoccerBallIcon } from './components/SoccerLoader';

export default function HomePage() {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [splashStage, setSplashStage] = useState<'kicker' | 'title' | 'done'>('kicker');
  const [splashOpacity, setSplashOpacity] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    setMounted(true);

    // Initial fade in for kicker
    const fadeInKicker = setTimeout(() => {
      setSplashOpacity(1);
    }, 100);

    // Fade out kicker
    const fadeOutKicker = setTimeout(() => {
      setSplashOpacity(0);
    }, 1500);

    // Switch to title and fade in
    const switchTitle = setTimeout(() => {
      setSplashStage('title');
      setSplashOpacity(1);
    }, 1900);

    // Fade out title
    const fadeOutTitle = setTimeout(() => {
      setSplashOpacity(0);
    }, 3400);

    // End splash and perform redirect/auth check
    const endSplash = setTimeout(() => {
      setSplashStage('done');
      const activeSession = getUserSession();
      if (!activeSession) {
        router.push('/auth');
      } else {
        setIsLoggedIn(true);
      }
    }, 3800);

    // Countdown target: February 12, 2026
    const targetDate = new Date('2026-02-12T09:00:00').getTime();

    const countdownInterval = setInterval(() => {
      const now = new Date().getTime();
      const difference = targetDate - now;

      if (difference <= 0) {
        clearInterval(countdownInterval);
        setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setCountdown({ days, hours, minutes, seconds });
    }, 1000);

    return () => {
      clearTimeout(fadeInKicker);
      clearTimeout(fadeOutKicker);
      clearTimeout(switchTitle);
      clearTimeout(fadeOutTitle);
      clearTimeout(endSplash);
      clearInterval(countdownInterval);
    };
  }, [router]);

  const handleActionClick = () => {
    if (isLoggedIn) {
      router.push('/dashboard');
    } else {
      router.push('/auth');
    }
  };

  if (splashStage === 'kicker') {
    return (
      <div 
        className="fixed inset-0 bg-black z-50 flex items-center justify-center overflow-hidden select-none transition-opacity duration-400 ease-in-out"
        style={{ opacity: splashOpacity }}
      >
        <FootballKicker size={380} glow={true} className="scale-75 sm:scale-100" />
      </div>
    );
  }

  if (splashStage === 'title') {
    return (
      <div 
        className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center overflow-hidden select-none transition-opacity duration-400 ease-in-out"
        style={{ opacity: splashOpacity }}
      >
        <div className="relative z-10 text-center space-y-5 flex flex-col items-center">
          <span className="text-xs sm:text-sm font-extrabold tracking-[0.35em] text-white uppercase animate-pulse">
            FACES 2026
          </span>
          <div className="relative">
            <h1 className="text-[64px] sm:text-[96px] font-black tracking-wide leading-none text-brand-gold uppercase font-serif glow-text-gold">
              invictus
            </h1>
            <div className="absolute inset-0 matrix-overlay pointer-events-none mix-blend-overlay" />
          </div>
          <p className="text-xs sm:text-sm font-bold italic tracking-[0.28em] text-zinc-350 uppercase">
            RISE BEYOND LIMITS
          </p>
        </div>
      </div>
    );
  }

  if (splashStage === 'done' && !isLoggedIn) {
    return <div className="min-h-screen bg-black" />;
  }

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col selection:bg-brand-gold selection:text-black">
      
      {/* Global CSS animations */}
      <style jsx global>{`
        @keyframes float {
          0%, 100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-10px) rotate(4deg);
          }
        }
        .float-animation {
          animation: float 6s ease-in-out infinite;
        }
      `}</style>

      {/* ==================== MAIN LANDING PAGE CONTENT ==================== */}
      
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-zinc-950 bg-black/85 backdrop-blur-lg px-4 py-3 sm:px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => router.push('/')}>
            <SoccerBallIcon className="w-8 h-8 text-brand-gold animate-[spin_15s_infinite_linear]" />
            <span className="font-extrabold tracking-widest text-base uppercase">
              FACES <span className="text-brand-gold">2026</span>
            </span>
          </div>

          <button
            onClick={handleActionClick}
            className="text-xs font-bold uppercase tracking-wider bg-brand-gold hover:bg-brand-gold-dark text-black px-4.5 py-2.5 rounded-full transition-all duration-200 shadow-md hover:shadow-brand-gold/15"
          >
            {isLoggedIn ? 'Go to Portal' : 'Login / Register'}
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col items-center justify-center pt-10 pb-16 px-4 overflow-hidden min-h-[85vh]">
        {/* Animated Footballer Silhouette Background */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-30 z-0">
          <FootballKicker size={420} glow={true} className="scale-75 sm:scale-100 opacity-60" />
        </div>

        {/* Branding content */}
        <div className="relative z-10 text-center space-y-6 flex flex-col items-center select-none pt-4">
          <span className="text-sm sm:text-base font-extrabold tracking-[0.3em] text-white uppercase opacity-95">
            FACES 2026
          </span>

          <div className="relative">
            <h1 className="text-[64px] sm:text-[100px] font-black tracking-wide leading-none text-brand-gold uppercase font-serif glow-text-gold select-all">
              invictus
            </h1>
            <div className="absolute inset-0 matrix-overlay pointer-events-none mix-blend-overlay" />
          </div>

          <p className="text-sm sm:text-base font-bold italic tracking-[0.25em] text-zinc-350 uppercase pt-2">
            RISE BEYOND LIMITS
          </p>
        </div>

        {/* Action Button & Milestones */}
        <div className="relative z-10 mt-12 flex flex-col items-center gap-6 w-full max-w-xs sm:max-w-none">
          <button
            onClick={handleActionClick}
            className="px-9 py-4 bg-brand-gold hover:bg-brand-gold-dark text-black text-xs font-black uppercase tracking-[0.15em] rounded-full shadow-[0_5px_25px_rgba(233,156,5,0.25)] hover:scale-[1.03] transition-all active:scale-[0.98]"
          >
            {isLoggedIn ? 'Enter Dashboard' : 'Open Registration Portal'}
          </button>

          {/* Simple Info Row */}
          <div className="flex items-center gap-6 text-zinc-500 text-[10px] font-bold uppercase tracking-widest pt-2">
            <span>32 Events</span>
            <span>•</span>
            <span>Sports & Cultural</span>
            <span>•</span>
            <span>Feb 12-14</span>
          </div>
        </div>

        {/* Countdown Box */}
        {mounted && (
          <div className="relative z-10 mt-16 bg-[#111217]/60 border border-zinc-900 rounded-3xl p-5 max-w-sm w-full backdrop-blur-md shadow-2xl">
            <h3 className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-500 text-center mb-3.5">
              THE CLASH BEGINS IN
            </h3>
            <div className="grid grid-cols-4 gap-2 text-center">
              <div className="bg-black/40 p-2 rounded-2xl border border-zinc-900/50">
                <span className="text-xl font-black text-brand-gold glow-text-gold block">
                  {String(countdown.days).padStart(2, '0')}
                </span>
                <span className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest block mt-0.5">Days</span>
              </div>
              <div className="bg-black/40 p-2 rounded-2xl border border-zinc-900/50">
                <span className="text-xl font-black text-white block">
                  {String(countdown.hours).padStart(2, '0')}
                </span>
                <span className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest block mt-0.5">Hrs</span>
              </div>
              <div className="bg-black/40 p-2 rounded-2xl border border-zinc-900/50">
                <span className="text-xl font-black text-white block">
                  {String(countdown.minutes).padStart(2, '0')}
                </span>
                <span className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest block mt-0.5">Mins</span>
              </div>
              <div className="bg-black/40 p-2 rounded-2xl border border-zinc-900/50">
                <span className="text-xl font-black text-white block">
                  {String(countdown.seconds).padStart(2, '0')}
                </span>
                <span className="text-[8px] text-zinc-500 font-extrabold uppercase tracking-widest block mt-0.5">Secs</span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Football Tournament Bracket Section */}
      <section id="bracket" className="bg-[#111217]/10 border-y border-zinc-950/70 py-14 px-4">
        <div className="max-w-5xl mx-auto space-y-10">
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight uppercase">
              ⚽ Football Tournament Standings
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm max-w-md mx-auto">
              Follow the live progression of the 7-a-side matches. Standings updated in real-time.
            </p>
          </div>

          <div className="overflow-x-auto no-scrollbar pb-6 flex gap-6 snap-x snap-mandatory justify-start md:justify-center">
            {FOOTBALL_BRACKET.map((round) => (
              <div
                key={round.round}
                className="flex-shrink-0 w-[260px] sm:w-[280px] snap-center space-y-5"
              >
                <div className="text-center bg-zinc-950 border border-zinc-900 rounded-full py-1.5">
                  <span className="text-[9px] font-extrabold uppercase tracking-widest text-zinc-400">
                    {round.round}
                  </span>
                </div>

                <div className="space-y-4 flex flex-col justify-around h-[340px]">
                  {round.matches.map((match) => (
                    <div
                      key={match.id}
                      className="bg-black/85 border border-zinc-900 rounded-2xl p-3.5 space-y-2.5 shadow-lg"
                    >
                      <div className="flex items-center justify-between text-[8px] font-bold">
                        {match.status === 'live' ? (
                          <span className="flex items-center gap-1 text-red-500 tracking-widest animate-pulse">
                            <span className="w-1.5 h-1.5 bg-red-600 rounded-full" />
                            LIVE
                          </span>
                        ) : match.status === 'completed' ? (
                          <span className="text-zinc-500 tracking-widest">
                            FINAL
                          </span>
                        ) : (
                          <span className="text-brand-gold tracking-widest">
                            UPCOMING
                          </span>
                        )}
                        <span className="text-zinc-500">{match.time || ''}</span>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold ${
                            match.status === 'completed' && match.score1 !== undefined && match.score2 !== undefined && match.score1 < match.score2
                              ? 'text-zinc-500' : 'text-white'
                          }`}>
                            {match.team1}
                          </span>
                          {match.score1 !== undefined && (
                            <span className="text-xs font-bold bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                              {match.score1}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <span className={`text-xs font-semibold ${
                            match.status === 'completed' && match.score1 !== undefined && match.score2 !== undefined && match.score2 < match.score1
                              ? 'text-zinc-500' : 'text-white'
                          }`}>
                            {match.team2}
                          </span>
                          {match.score2 !== undefined && (
                            <span className="text-xs font-bold bg-zinc-900 px-2 py-0.5 rounded border border-zinc-800">
                              {match.score2}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-950 bg-black py-8 px-4 mt-auto">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div className="space-y-1">
            <span className="font-extrabold tracking-widest text-xs uppercase text-zinc-400">
              FACES 2026
            </span>
            <p className="text-[9px] text-zinc-650">
              © {new Date().getFullYear()} FACES Student Organizing Committee. All Rights Reserved.
            </p>
          </div>

          <div className="flex gap-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
            <button onClick={handleActionClick} className="hover:text-brand-gold transition-colors">
              Portal Access
            </button>
            <span>•</span>
            <a href="#bracket" className="hover:text-brand-gold transition-colors">
              Live Bracket
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
