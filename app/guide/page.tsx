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
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-45"
        style={{
          background: 'radial-gradient(circle at 50% -10%, rgba(233, 156, 5, 0.3) 0%, rgba(200, 130, 0, 0.1) 45%, transparent 75%)'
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
              <div className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center border border-brand-gold shadow-md shrink-0">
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
      <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-12 space-y-12 relative z-10">
        
        {/* Title */}
        <div className="space-y-4 text-center sm:text-left border-b border-zinc-900 pb-8">
          <span className="inline-flex items-center px-3 py-1 rounded bg-brand-gold/10 text-brand-gold border border-brand-gold/20 text-[10px] font-black tracking-widest uppercase font-mono">
            STUDENT REGISTRATION MANUAL
          </span>
          <h2 className="text-4xl sm:text-5xl font-black tracking-tight text-white font-fahkwang uppercase">
            How to Use & Register
          </h2>
          <p className="text-zinc-400 text-base max-w-xl font-outfit">
            A step-by-step continuous guide to account registration, team setup, payments, and receipt generation.
          </p>
        </div>

        {/* Continuous Timeline Flow */}
        <div className="relative border-l border-zinc-800/80 ml-4 sm:ml-6 space-y-12 pb-8">

          {/* Section 1 */}
          <div className="relative pl-8 sm:pl-10">
            {/* Timeline Marker */}
            <div className="absolute -left-[17px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400 font-mono font-black text-xs shadow-inner">
              01
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-black uppercase text-white tracking-wide font-fahkwang">
                Account Setup & Navigation
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-outfit">
                Before registering for any events, you must create a student profile to save your information and track your registrations:
              </p>
              <ul className="space-y-2 text-zinc-400 text-sm font-outfit list-none">
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Click the <strong className="text-white font-outfit">Login / Register</strong> button on the top right.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Provide your <strong className="text-white font-outfit">Full Name, Roll Number, Branch, Email, Password,</strong> and <strong className="text-white font-outfit">Phone Number</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Once registered, your details are saved, and you can access your personal menu by clicking your avatar.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Section 2 */}
          <div className="relative pl-8 sm:pl-10">
            {/* Timeline Marker */}
            <div className="absolute -left-[17px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400 font-mono font-black text-xs shadow-inner">
              02
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-black uppercase text-white tracking-wide font-fahkwang">
                Browsing & Event Details
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-outfit">
                Explore the fest schedule and find events tailored to your interests:
              </p>
              <ul className="space-y-2 text-zinc-400 text-sm font-outfit list-none">
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Toggle between the <strong className="text-white font-outfit">SPORTS</strong> and <strong className="text-white font-outfit">CULTURAL</strong> tabs at the top.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Filter the schedule by selecting <strong className="text-white font-outfit">Day 1 (Aug 19), Day 2 (Aug 20),</strong> or <strong className="text-white font-outfit">Day 3 (Aug 21)</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Click on any event card to view the list of coordinators, venue, timing, description, and rules.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Section 3 */}
          <div className="relative pl-8 sm:pl-10">
            {/* Timeline Marker */}
            <div className="absolute -left-[17px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400 font-mono font-black text-xs shadow-inner">
              03
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-black uppercase text-white tracking-wide font-fahkwang">
                Solo Event Registration
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-outfit">
                Quickly secure your slot for solo events:
              </p>
              <ul className="space-y-2 text-zinc-400 text-sm font-outfit list-none">
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Click the <strong className="text-white font-outfit">Register Now</strong> button on the event card.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Confirm your phone number and branch details in the popup modal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Submit the form. Your registration will be confirmed instantly.</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Section 4 */}
          <div className="relative pl-8 sm:pl-10">
            {/* Timeline Marker */}
            <div className="absolute -left-[17px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400 font-mono font-black text-xs shadow-inner">
              04
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-black uppercase text-white tracking-wide font-fahkwang">
                Duo & Team Event Registration
              </h3>
              <p className="text-zinc-400 text-sm leading-relaxed font-outfit">
                Team registrations depend on whether you are creating a new team or joining an existing one:
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-2xl space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-gold font-mono">
                    Captain (Team Creator)
                  </span>
                  <p className="text-zinc-400 text-xs font-outfit leading-relaxed">
                    Select <strong className="text-white font-outfit">Create a Team</strong>. Enter a team name and optional substitutes. Submit to generate a unique <strong className="text-brand-gold">5-digit Team Code</strong>.
                  </p>
                </div>
                <div className="bg-zinc-950/40 p-4 border border-zinc-900 rounded-2xl space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-brand-gold font-mono">
                    Teammate (Team Joiner)
                  </span>
                  <p className="text-zinc-400 text-xs font-outfit leading-relaxed">
                    Select <strong className="text-white font-outfit">Join a Team</strong>. Enter the 5-digit code provided by your Captain to associate yourself with their roster.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 5 */}
          <div className="relative pl-8 sm:pl-10">
            {/* Timeline Marker */}
            <div className="absolute -left-[17px] top-1.5 flex h-8 w-8 items-center justify-center rounded-full bg-zinc-950 border border-zinc-800 text-zinc-400 font-mono font-black text-xs shadow-inner">
              05
            </div>
            
            <div className="space-y-3">
              <h3 className="text-xl font-black uppercase text-white tracking-wide font-fahkwang">
                Payments & Entry Pass
              </h3>
              
              <div className="p-4 bg-amber-500/10 border border-brand-gold/20 rounded-2xl text-amber-300 text-xs font-outfit space-y-1">
                <div><strong>Important Notice:</strong></div>
                <p className="text-amber-200/90 font-normal">
                  After registering for any event, navigate to your <strong>Account / Profile page</strong> (click your avatar at top right) to complete payments and generate passes.
                </p>
              </div>

              <p className="text-zinc-400 text-sm leading-relaxed font-outfit">
                How to finalize your booking:
              </p>
              <ul className="space-y-2 text-zinc-400 text-sm font-outfit list-none">
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Click your profile avatar to open your <strong className="text-white font-outfit">Account / Profile page</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Locate your event under the <strong className="text-white font-mono font-bold">"MY REGISTERED EVENTS"</strong> list.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span><strong className="text-emerald-400">Online Payment:</strong> Click <strong>Pay Now</strong> to launch the Razorpay checkout. Upon successful completion, status instantly updates to <strong className="text-emerald-400">Paid (Confirmed)</strong>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span><strong className="text-cyan-400">Offline Payment:</strong> Visit the official FACES 2026 registration desk on campus with your Roll Number to pay cash and get confirmed.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-gold font-bold">▪</span>
                  <span>Once paid, click the <strong className="text-white font-outfit">View Receipt</strong> button to view/print/download your official PDF entry ticket pass.</span>
                </li>
              </ul>
            </div>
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
