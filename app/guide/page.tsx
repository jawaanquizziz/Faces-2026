'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserSession } from '../lib/mockDb';

export default function GuidePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedSession = sessionStorage.getItem('faces_session');
      if (savedSession) {
        try {
          const parsed = JSON.parse(savedSession) as UserSession;
          setSession(parsed);
          const savedAvatar = localStorage.getItem(`faces_avatar_${parsed.email}`);
          setAvatarUrl(savedAvatar || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(parsed.email)}`);
        } catch {}
      }
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans flex flex-col relative selection:bg-brand-gold selection:text-black">
      
      {/* Top Ambient Glow Gradient background */}
      <div 
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-80"
        style={{
          background: 'radial-gradient(circle at 50% -10%, rgba(233, 156, 5, 0.35) 0%, rgba(200, 130, 0, 0.12) 45%, transparent 75%)'
        }}
      />

      {/* Header bar */}
      <header className="sticky top-0 z-30 bg-[#07080a]/80 backdrop-blur-md px-4 py-3 sm:px-6 border-b border-zinc-900/40 relative z-10">
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => router.push('/')}
              className="w-9 h-9 rounded-full bg-zinc-900 border border-zinc-800 hover:border-brand-gold flex items-center justify-center text-zinc-400 hover:text-white transition-all hover:scale-105 cursor-pointer focus:outline-none shrink-0"
              aria-label="Back to Events"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
            </button>
            
            {/* Profile Avatar & Name */}
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center border border-zinc-800 shadow-md shrink-0">
                {session ? (
                  <img 
                    src={avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`}
                    alt="Student Avatar"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-900 flex items-center justify-center text-zinc-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                )}
              </div>
              <span className="text-[11px] font-black text-zinc-300 uppercase tracking-widest select-none truncate max-w-[110px] sm:max-w-[150px]">
                {session ? session.fullName : 'Guest'}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Content wrapper */}
      <main className="flex-1 w-full max-w-4xl mx-auto px-5 py-8 space-y-10 relative z-10">
        
        {/* Title */}
        <div className="space-y-3 text-center sm:text-left">
          <span className="inline-flex items-center px-2.5 py-0.5 rounded bg-brand-gold/10 text-brand-gold border border-brand-gold/20 text-[10px] font-black tracking-widest uppercase font-mono">
            STUDENT REGISTRATION MANUAL
          </span>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-white font-outfit uppercase">
            How to Use & Register
          </h2>
          <p className="text-zinc-400 text-sm max-w-xl">
            A complete guide explaining registration, team management, payments, and receipt generation on FACES 2026.
          </p>
        </div>

        {/* Sections */}
        <div className="space-y-6">

          {/* Card 1: Account setup */}
          <div className="rounded-3xl border border-zinc-900 bg-[#111217]/50 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold font-mono font-black text-sm">
                01
              </span>
              <h3 className="text-lg font-black uppercase text-white tracking-wide">
                Account Setup & Navigation
              </h3>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Before registering for any events, you must create a student profile:
            </p>
            <ul className="list-disc pl-5 text-zinc-400 text-xs sm:text-sm space-y-2">
              <li>Click the <strong className="text-white">Login / Register</strong> button on the top right.</li>
              <li>Provide your <strong className="text-white">Full Name, Roll Number, Branch, Email, Password,</strong> and <strong className="text-white">Phone Number</strong>.</li>
              <li>Once registered, your details are saved, and you can access your personal menu by clicking your avatar.</li>
            </ul>
          </div>

          {/* Card 2: Browsing events */}
          <div className="rounded-3xl border border-zinc-900 bg-[#111217]/50 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold font-mono font-black text-sm">
                02
              </span>
              <h3 className="text-lg font-black uppercase text-white tracking-wide">
                Browsing & Event Details
              </h3>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Find the perfect events for you:
            </p>
            <ul className="list-disc pl-5 text-zinc-400 text-xs sm:text-sm space-y-2">
              <li>Toggle between the <strong className="text-white">SPORTS</strong> and <strong className="text-white">CULTURAL</strong> tabs at the top.</li>
              <li>Filter the schedule by selecting <strong className="text-white">Day 1 (Aug 19), Day 2 (Aug 20),</strong> or <strong className="text-white">Day 3 (Aug 21)</strong>.</li>
              <li>Click on any event card to view the list of coordinators, venue, timing, description, and rules.</li>
            </ul>
          </div>

          {/* Card 3: Solo registration */}
          <div className="rounded-3xl border border-zinc-900 bg-[#111217]/50 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold font-mono font-black text-sm">
                03
              </span>
              <h3 className="text-lg font-black uppercase text-white tracking-wide">
                Solo Event Registration
              </h3>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              If an event has a <strong className="text-white">Solo</strong> format:
            </p>
            <ul className="list-disc pl-5 text-zinc-400 text-xs sm:text-sm space-y-2">
              <li>Click the <strong className="text-white">Register Now</strong> button on the event card.</li>
              <li>Confirm your phone number and branch details in the popup modal.</li>
              <li>Submit the form. Your registration will be confirmed instantly.</li>
            </ul>
          </div>

          {/* Card 4: Duo & Team registration */}
          <div className="rounded-3xl border border-zinc-900 bg-[#111217]/50 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold font-mono font-black text-sm">
                04
              </span>
              <h3 className="text-lg font-black uppercase text-white tracking-wide">
                Duo & Team Event Registration
              </h3>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              Team events have a two-step flow depending on your role:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-gold font-mono">
                  Captain (Team Creator)
                </span>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Select <strong className="text-white">Create a Team</strong>. Enter a team name and optional substitutes. Submit to generate a unique <strong className="text-brand-gold">5-digit Team Code</strong>.
                </p>
              </div>
              <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-brand-gold font-mono">
                  Teammate (Team Joiner)
                </span>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Select <strong className="text-white">Join a Team</strong>. Enter the 5-digit code provided by your Captain to associate yourself with their roster.
                </p>
              </div>
            </div>
          </div>

          {/* Card 5: Payment */}
          <div className="rounded-3xl border border-zinc-900 bg-[#111217]/50 backdrop-blur-md p-6 space-y-4">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-gold/15 text-brand-gold font-mono font-black text-sm">
                05
              </span>
              <h3 className="text-lg font-black uppercase text-white tracking-wide">
                Payments (Online / Offline) & Entry Pass
              </h3>
            </div>
            <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-amber-300 text-xs font-semibold space-y-1">
              <div>📌 <strong>Payment Location Notice:</strong></div>
              <p className="text-amber-200/90 font-normal">
                After registering for any event, navigate to your <strong>Account / Profile page</strong> (click your avatar at top right). All payment options are processed under your registered events list.
              </p>
            </div>
            <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
              How to complete your booking:
            </p>
            <ul className="list-disc pl-5 text-zinc-400 text-xs sm:text-sm space-y-2">
              <li>Click your profile avatar to open your <strong className="text-white">Account / Profile page</strong>.</li>
              <li>Locate your event under the <strong className="text-white font-mono font-bold">"MY REGISTERED EVENTS"</strong> list.</li>
              <li><strong className="text-emerald-400">Online Payment:</strong> Click <strong>Pay Now</strong> to launch the Razorpay checkout. Upon successful completion, status instantly updates to <strong className="text-emerald-400">Paid (Confirmed)</strong>.</li>
              <li><strong className="text-cyan-400">Offline Payment:</strong> Visit the official FACES 2026 registration desk on campus with your Roll Number to pay cash and get confirmed.</li>
              <li>Once paid, click the <strong className="text-white">View Receipt</strong> button to view/print/download your official PDF entry ticket pass.</li>
            </ul>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-6 text-center text-[10px] text-zinc-500 font-mono tracking-widest relative z-10">
        © FACES 2026 FESTIVAL OPERATIONAL SYSTEM
      </footer>
    </div>
  );
}
