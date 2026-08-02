'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { logoutUser, UserSession, EventItem } from '../lib/mockDb';
import { UserIcon, LogOutIcon, XMarkIcon, ShieldCheckIcon } from './Icons';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  session: UserSession | null;
  registeredEvents: EventItem[];
}

export default function SidebarDrawer({ isOpen, onClose, session, registeredEvents }: SidebarDrawerProps) {
  const router = useRouter();

  const handleLogout = () => {
    logoutUser();
    onClose();
    router.push('/');
    if (typeof window !== 'undefined') {
      window.location.reload(); // Refresh session states
    }
  };

  return (
    <>
      {/* Backdrop overlay */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/60 backdrop-blur-xs z-40 transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Slide-out Panel */}
      <div
        className={`fixed top-0 left-0 bottom-0 w-[290px] sm:w-[320px] bg-[#050608] border-r border-zinc-900 z-50 p-6 flex flex-col justify-between overflow-y-auto no-scrollbar drawer-transition ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="space-y-7">
          {/* Header row with Close button */}
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-white uppercase tracking-tight">
                FACES 2026
              </h2>
              <div className="h-0.5 w-20 bg-brand-gold" />
            </div>
            <button
              onClick={onClose}
              className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-900 transition-colors"
              aria-label="Close menu"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* User Profile Card */}
          <div className="flex items-center gap-3.5 py-2 border-b border-zinc-900/60 pb-5">
            <div className="w-11 h-11 bg-zinc-900 rounded-full overflow-hidden flex items-center justify-center border border-zinc-800 shadow-inner text-brand-gold relative">
              {session ? (
                <img 
                  src={`https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`}
                  alt="Student Avatar"
                  className="w-full h-full object-cover"
                />
              ) : (
                <UserIcon className="w-5 h-5" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <span className="inline-flex items-center px-2 py-0.5 rounded bg-brand-gold/10 text-brand-gold border border-brand-gold/20 text-[9px] font-black tracking-widest uppercase font-mono block w-fit mb-1">
                {session ? `FACES-${Math.abs(session.rollNo.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) * 12345).toString(16).slice(0, 6).toUpperCase()}` : 'FACES-GUEST'}
              </span>
              <h3 className="text-[15px] font-extrabold text-white uppercase tracking-wide truncate mt-0.5">
                {session ? session.fullName : 'Guest Student'}
              </h3>
            </div>
          </div>

          {/* Registered Events List */}
          <div className="space-y-3.5">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheckIcon className="w-4 h-4 text-brand-gold" />
                <span>My Registered Events</span>
              </h4>
              <div className="h-px w-full bg-zinc-900" />
            </div>

            {registeredEvents.length > 0 ? (
              <ul className="grid grid-cols-1 gap-2.5 max-h-[350px] overflow-y-auto pr-1 no-scrollbar text-zinc-300 text-sm font-semibold tracking-wide">
                {registeredEvents.map((event) => (
                  <li
                    key={event.id}
                    className="flex flex-col gap-0.5 px-3 py-2 rounded-xl bg-zinc-900/30 border border-zinc-900/60 hover:bg-zinc-900/60 hover:border-zinc-800/80 transition-all cursor-default group"
                  >
                    <span className="text-xs font-black text-white group-hover:text-brand-gold transition-colors">{event.title}</span>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">{event.category} • {event.date}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="text-zinc-500 text-xs py-4 text-center font-semibold italic">
                {session ? 'No registered events yet.' : 'Please log in to view registered events.'}
              </div>
            )}
          </div>
        </div>

        {/* Footer Admin & Logout Buttons */}
        <div className="pt-6 border-t border-zinc-900/60 mt-6 space-y-3">
          <button
            onClick={() => {
              onClose();
              router.push('/admin');
            }}
            className="w-full py-2.5 px-4 bg-brand-gold/10 hover:bg-brand-gold/20 border border-brand-gold/30 text-brand-gold rounded-xl font-black text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2"
          >
            <span>⚡ Admin Console</span>
          </button>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 hover:text-red-400 font-bold text-[15px] tracking-wider uppercase transition-colors"
          >
            <LogOutIcon className="w-4.5 h-4.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    </>
  );
}
