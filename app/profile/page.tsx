'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  getUserSession, 
  getEvents, 
  logoutUser,
  UserSession, 
  EventItem 
} from '../lib/mockDb';
import { UserIcon, LogOutIcon, ArrowRightIcon, ShieldCheckIcon } from '../components/Icons';

export default function ProfilePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [copied, setCopied] = useState(false);

  const handleCopyPassword = (pwd: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(pwd);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = pwd;
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.warn('Failed to copy: ', err);
    }
  };

  useEffect(() => {
    const activeSession = getUserSession();
    if (!activeSession) {
      router.push('/auth');
      return;
    }
    setSession(activeSession);

    const loadEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadEvents();
  }, [router]);

  const handleLogout = () => {
    logoutUser();
    router.push('/');
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#07080a] text-white font-sans flex items-center justify-center p-5">
        <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const registeredEvents = events.filter(e => session.registeredEvents?.includes(e.id));

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans flex flex-col relative selection:bg-brand-gold selection:text-black">
      
      {/* Top Ambient Glow Gradient background - Reduced opacity */}
      <div 
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-40"
        style={{
          background: 'radial-gradient(circle at 50% -10%, rgba(233, 156, 5, 0.3) 0%, rgba(200, 130, 0, 0.1) 45%, transparent 75%)'
        }}
      />

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-[#07080a]/80 backdrop-blur-md px-4 py-3 sm:px-6 border-b border-zinc-900/40">
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          <button
            onClick={() => router.push('/')}
            className="flex items-center gap-2 text-zinc-400 hover:text-white text-xs font-black uppercase tracking-wider transition-colors group cursor-pointer"
          >
            <ArrowRightIcon className="w-4 h-4 rotate-180 transition-transform group-hover:-translate-x-0.5" />
            <span>Home</span>
          </button>
          
          <h2 className="text-sm font-black text-zinc-400 uppercase tracking-widest">
            Student Profile
          </h2>
          
          <div className="w-12" /> {/* spacer to balance back button */}
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md sm:max-w-xl mx-auto px-5 py-8 space-y-6 relative z-10">
        
        {/* Title */}
        <div className="space-y-1 pt-1 select-none">
          <h1 className="text-3xl font-black tracking-tight uppercase text-white font-fahkwang">
            My Account
          </h1>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-relaxed">
            FACES 2026 Student Panel
          </p>
        </div>

        {/* Profile Card details wrapper */}
        <div className="my-6 p-5 sm:p-6 bg-[#111217]/40 border border-zinc-900 rounded-3xl space-y-5 shadow-2xl relative overflow-hidden backdrop-blur-md">
          
          {/* Avatar and FACES ID row */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-zinc-900 rounded-full overflow-hidden flex items-center justify-center border-2 border-zinc-800 shadow-inner text-brand-gold relative">
              <img 
                src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`}
                alt="Student Avatar"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-black text-white uppercase tracking-wide truncate font-fahkwang">
                {session.fullName}
              </h3>
            </div>
          </div>

          {/* Details list block */}
          <div className="bg-zinc-950/50 border border-zinc-900/80 rounded-2xl p-4.5 space-y-3.5 text-xs shadow-[inset_0_1px_4px_rgba(0,0,0,0.6)]">
            <div className="flex justify-between items-center py-1 border-b border-zinc-900/30">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Full Name</span>
              <span className="text-sm font-extrabold text-white">{session.fullName}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-zinc-900/30">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Roll No</span>
              <span className="text-sm font-extrabold text-white uppercase">{session.rollNo}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-zinc-900/30">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Branch</span>
              <span className="text-sm font-extrabold text-white uppercase">{session.branch}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-zinc-900/30">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Email</span>
              <span className="text-sm font-extrabold text-white">{session.email}</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">Password</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-extrabold text-white font-mono select-all">
                  {session.password || session.rollNo}
                </span>
                <button
                  onClick={() => handleCopyPassword(session.password || session.rollNo)}
                  className="p-1 text-zinc-400 hover:text-brand-gold transition-colors focus:outline-none cursor-pointer flex items-center justify-center"
                  title="Copy password"
                >
                  {copied ? (
                    <svg className="w-3.5 h-3.5 text-brand-gold animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Registered Events Card List */}
        <div className="p-5 sm:p-6 bg-[#111217]/25 border border-zinc-900/80 rounded-3xl space-y-4 shadow-xl">
          <h4 className="text-xs font-black text-zinc-400 uppercase tracking-widest flex items-center gap-2 pb-1 border-b border-zinc-900/50">
            <ShieldCheckIcon className="w-4 h-4 text-brand-gold" />
            <span>My Registered Events</span>
          </h4>

          {registeredEvents.length > 0 ? (
            <ul className="grid grid-cols-1 gap-3">
              {registeredEvents.map((event) => (
                <li
                  key={event.id}
                  className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 px-4 py-3 rounded-2xl bg-zinc-950/40 border border-zinc-900/80 hover:bg-zinc-950/60 hover:border-zinc-800 transition-all cursor-default group"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-black text-white group-hover:text-brand-gold transition-colors">{event.title}</span>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{event.category} • {event.date}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="px-2.5 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-400 text-[9px] font-black uppercase tracking-wider">
                      {event.type}
                    </span>
                    <span className="px-2.5 py-1 rounded-full bg-brand-gold/10 border border-brand-gold/20 text-brand-gold text-[9px] font-black uppercase tracking-wider">
                      Paid
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-zinc-500 text-xs py-6 text-center font-semibold italic">
              No registered events yet. Go to the dashboard to sign up!
            </div>
          )}
        </div>

        {/* Action button */}
        <div className="pt-2">
          <button
            onClick={handleLogout}
            className="w-full py-4 px-4 bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 hover:from-red-900/90 hover:to-red-800/90 border border-red-800/85 hover:border-red-500/80 text-red-400 hover:text-white rounded-3xl font-black text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_4px_16px_rgba(239,68,68,0.2)] flex items-center justify-center gap-2.5 group active:scale-[0.98] cursor-pointer"
          >
            <LogOutIcon className="w-4 h-4 text-red-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            <span>Log Out Account</span>
          </button>
        </div>

      </main>
    </div>
  );
}
