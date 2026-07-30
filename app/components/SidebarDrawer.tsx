'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { logoutUser } from '../lib/mockDb';

interface SidebarDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
}

export const COMMITTEE_MEMBERS = [
  'Vallari P.',
  'Harshita C.',
  'Sameera C.',
  'Vedant B.',
  'Jawaan S.',
  'Arya G.',
  'Swayam R.',
  'Anjali M.',
  'Siddhi H.',
  'Sahil B.',
  'Aditya B.',
  'Yashwardhan D.',
  'Samruddhi C.',
  'Manas B.',
  'Tanvi B.',
  'Numa K.',
  'Aryan A.',
  'Ganesh B.'
];

export default function SidebarDrawer({ isOpen, onClose, userName }: SidebarDrawerProps) {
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
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* User Profile Card */}
          <div className="flex items-center gap-3.5 py-2 border-b border-zinc-900/60 pb-5">
            <div className="w-11 h-11 bg-zinc-800 rounded-full flex items-center justify-center border border-zinc-700 shadow-inner">
              <span className="text-sm font-extrabold text-brand-gold uppercase">
                {userName.slice(0, 2)}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest block">Logged in student</span>
              <h3 className="text-[15px] font-extrabold text-white uppercase tracking-wide truncate mt-0.5">
                {userName}
              </h3>
            </div>
          </div>

          {/* Committee members List */}
          <div className="space-y-3.5">
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
                Committee members
              </h4>
              <div className="h-px w-full bg-zinc-900" />
            </div>

            <ul className="grid grid-cols-1 gap-2.5 max-h-[350px] overflow-y-auto pr-1 no-scrollbar text-zinc-400 text-sm font-semibold tracking-wide">
              {COMMITTEE_MEMBERS.map((member, index) => (
                <li
                  key={index}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-zinc-900/50 hover:text-white transition-all cursor-default"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-gold/70" />
                  {member}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Footer Logout Button */}
        <div className="pt-6 border-t border-zinc-900/60 mt-6">
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 text-red-500 hover:text-red-400 font-bold text-[15px] tracking-wider uppercase transition-colors"
          >
            <span>Logout</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
          </button>
        </div>
      </div>
    </>
  );
}
