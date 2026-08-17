'use client';

import type { ReactNode } from 'react';
import type { AdminTabId } from '../lib/adminTypes';

interface AdminTabsProps {
  active: AdminTabId;
  onChange: (next: AdminTabId) => void;
  counts: { events: number; students: number };
}

interface TabSpec {
  id: AdminTabId;
  label: string;
  icon: ReactNode;
}

const TABS: TabSpec[] = [
  {
    id: 'events',
    label: 'Events',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M3 9h18M8 2v4M16 2v4" />
      </svg>
    ),
  },

  {
    id: 'students',
    label: 'Students',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <circle cx="9" cy="8" r="3.5" />
        <path d="M2 21c0-3.5 3-6 7-6s7 2.5 7 6M16 11a3 3 0 1 0 0-6M22 21c0-2.7-2-4.9-5-5.7" />
      </svg>
    ),
  },
  {
    id: 'registrations',
    label: 'Registrations',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M9 4h6l1 2h4v14H4V6h4z" />
        <path d="M9 12h6M9 16h4" />
      </svg>
    ),
  },
  {
    id: 'clubs',
    label: 'Clubs & Revenue',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 21h18M3 10h18M3 6h18M3 15h18" />
      </svg>
    ),
  },

  {
    id: 'settings',
    label: 'Settings',
    icon: (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
        <path d="M7 11V7a5 5 0 0 1 10 0v4" />
      </svg>
    ),
  },
];

/** Top tab nav with an underline indicator. Keeps the four admin sections
 *  in one place. */
export default function AdminTabs({
  active,
  onChange,
  counts,
}: AdminTabsProps) {
  return (
    <nav
      role="tablist"
      aria-label="Admin sections"
      className="border-b border-white/[0.06]"
    >
      <div className="flex gap-1 overflow-x-auto">
        {TABS.map(tab => {
          const isActive = tab.id === active;
          const badge =
            tab.id === 'events'
              ? counts.events
              : tab.id === 'students'
                ? counts.students
                : null;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-xs font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60 ${
                isActive
                  ? 'text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span
                className={
                  isActive ? 'text-[#E99C05]' : 'text-zinc-400'
                }
              >
                {tab.icon}
              </span>
              <span>{tab.label}</span>
              {badge !== null && (
                <span
                  className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] ${
                    isActive
                      ? 'bg-[#E99C05]/15 text-[#F59E0B]'
                      : 'bg-white/[0.06] text-zinc-300'
                  }`}
                >
                  {badge}
                </span>
              )}
              {isActive && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-[#E99C05]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}