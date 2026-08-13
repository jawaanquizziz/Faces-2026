'use client';

import React from 'react';
import { useRouter } from 'next/navigation';

interface GuideModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function GuideModal({ isOpen, onClose }: GuideModalProps) {
  const router = useRouter();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-xl bg-[#0f1015] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden text-white flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Ambient Top Glow */}
        <div 
          className="absolute top-0 left-0 right-0 h-32 pointer-events-none opacity-40 z-0"
          style={{
            background: 'radial-gradient(circle at 50% 0%, rgba(233, 156, 5, 0.4) 0%, transparent 75%)'
          }}
        />

        {/* Modal Header */}
        <div className="relative z-10 px-6 pt-6 pb-4 border-b border-zinc-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-gold/15 border border-brand-gold/30 flex items-center justify-center text-brand-gold font-bold text-lg">
              INFO
            </div>
            <div>
              <span className="text-[10px] font-black tracking-widest text-brand-gold uppercase font-mono">
                STUDENT GUIDE & TUTORIAL
              </span>
              <h3 className="text-xl font-black text-white tracking-tight uppercase font-fahkwang">
                How to Register & Pay
              </h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-900/80 border border-zinc-800 hover:border-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close guide"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="relative z-10 p-6 overflow-y-auto flex-1 space-y-6 scrollbar-thin scrollbar-thumb-zinc-800 scrollbar-track-transparent">
          
          {/* Step 1: Account Setup */}
          <div className="p-4.5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
            <div className="flex items-center gap-2 text-brand-gold font-mono font-bold text-xs uppercase tracking-wider">
              <span>Step 1: Create Student Profile</span>
            </div>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-outfit">
              Before registering for any event, you must log in or register your student account:
            </p>
            <ul className="space-y-2 text-xs text-zinc-400 pl-2 font-outfit list-none">
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Click <strong>Login / Register</strong> at the top right of the home page.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Provide your <strong>Full Name, Roll Number, Branch, Email, and Phone Number</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Once logged in, your profile avatar will appear at the top right.</span>
              </li>
            </ul>
          </div>

          {/* Step 2: Browsing Events */}
          <div className="p-4.5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
            <div className="flex items-center gap-2 text-brand-gold font-mono font-bold text-xs uppercase tracking-wider">
              <span>Step 2: Browse Sports & Cultural Events</span>
            </div>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-outfit">
              Explore all festival events and check schedules:
            </p>
            <ul className="space-y-2 text-xs text-zinc-400 pl-2 font-outfit list-none">
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Toggle between <strong>SPORTS</strong> and <strong>CULTURAL</strong> tabs at the top.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Filter events by day: <strong>Day 1 (Aug 19), Day 2 (Aug 20), Day 3 (Aug 21)</strong>.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Click any event card to view coordinators, rules, timing, and venue details.</span>
              </li>
            </ul>
          </div>

          {/* Step 3: Solo vs Team Registration */}
          <div className="p-4.5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
            <div className="flex items-center gap-2 text-brand-gold font-mono font-bold text-xs uppercase tracking-wider">
              <span>Step 3: Register Solo or Join a Team</span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div className="p-3 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-1.5">
                <span className="text-[11px] font-bold text-emerald-400 uppercase font-mono">
                  Team Captain
                </span>
                <p className="text-[11px] text-zinc-400 leading-normal font-outfit">
                  Select <strong>Create Team</strong>. Enter your team name. You will get a <strong>5-digit Team Code</strong> to share with teammates.
                </p>
              </div>
              <div className="p-3 bg-zinc-950/80 border border-zinc-800 rounded-xl space-y-1.5">
                <span className="text-[11px] font-bold text-cyan-400 uppercase font-mono">
                  Teammate
                </span>
                <p className="text-[11px] text-zinc-400 leading-normal font-outfit">
                  Select <strong>Join Team</strong>. Enter the <strong>5-digit Team Code</strong> given by your Captain to join their roster.
                </p>
              </div>
            </div>
            <div className="text-[11px] text-zinc-400 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl text-amber-300 font-outfit">
              <strong>Solo Events:</strong> Simply click "Register Now" to confirm your participation instantly.
            </div>
          </div>

          {/* Step 4: Payment in Profile */}
          <div className="p-4.5 rounded-2xl bg-zinc-900/40 border border-zinc-800/80 space-y-3">
            <div className="flex items-center gap-2 text-brand-gold font-mono font-bold text-xs uppercase tracking-wider">
              <span>Step 4: Complete Payment in Account Page</span>
            </div>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed font-outfit">
              After submitting your event registration, you must complete payment:
            </p>
            <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-amber-300 text-xs font-outfit space-y-1">
              <div><strong>Important Payment Rule:</strong></div>
              <p className="text-[11px] text-amber-200/90 font-normal">
                Go to your <strong>Account / Profile page</strong> (click your profile avatar at the top right). Under <strong>"My Registered Events"</strong>, click <strong>Pay Online / Offline</strong> to complete your booking.
              </p>
            </div>
            <ul className="space-y-2 text-xs text-zinc-400 pl-2 font-outfit list-none">
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span><strong>Online Payment:</strong> Complete via Razorpay checkout modal.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span><strong>Offline Payment:</strong> Visit festival desk to pay cash and get confirmed.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-brand-gold font-bold">▪</span>
                <span>Once paid, click <strong>View Receipt</strong> to view/download your PDF entry pass.</span>
              </li>
            </ul>
          </div>

        </div>

        {/* Modal Footer / Navigation Controls */}
        <div className="relative z-10 px-6 py-4 bg-zinc-950 border-t border-zinc-900 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              router.push('/guide');
            }}
            className="text-xs text-zinc-400 hover:text-brand-gold underline font-mono cursor-pointer transition-colors"
          >
            Full Manual Page →
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 text-xs font-black bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black rounded-xl transition-all shadow-md hover:scale-[1.02] cursor-pointer"
          >
            Got It! Close
          </button>
        </div>

      </div>
    </div>
  );
}
