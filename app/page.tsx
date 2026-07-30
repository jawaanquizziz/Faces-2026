'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  getUserSession, 
  getEvents, 
  UserSession,
  EventItem,
  getAnnouncements,
  Announcement
} from './lib/mockDb';
import FootballKicker from './components/FootballKicker';
import { SoccerBallIcon } from './components/SoccerLoader';
import SidebarDrawer from './components/SidebarDrawer';
import RegisterModal from './components/RegisterModal';

// Seeded random number generator for unique QR codes per student
const seededRandom = (seed: string) => {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(31, h) + seed.charCodeAt(i) | 0;
  }
  return () => {
    let t = (h += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const QRCodeSVG = ({ value, size = 120 }: { value: string; size?: number }) => {
  const rand = seededRandom(value);
  const gridCount = 21;
  const cellSize = size / gridCount;
  const cells: React.ReactNode[] = [];

  const isAnchor = (r: number, c: number) => {
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= gridCount - 7) return true;
    if (r >= gridCount - 7 && c < 7) return true;
    return false;
  };

  for (let r = 0; r < gridCount; r++) {
    for (let c = 0; c < gridCount; c++) {
      if (isAnchor(r, c)) continue;
      if (rand() > 0.48) {
        cells.push(
          <rect
            key={`cell-${r}-${c}`}
            x={c * cellSize}
            y={r * cellSize}
            width={cellSize + 0.2}
            height={cellSize + 0.2}
            fill="#000000"
          />
        );
      }
    }
  }

  const drawAnchor = (x: number, y: number) => {
    const s = cellSize;
    return (
      <g key={`anchor-${x}-${y}`} transform={`translate(${x * s}, ${y * s})`}>
        <rect x={0} y={0} width={7 * s} height={7 * s} fill="#000000" />
        <rect x={s} y={s} width={5 * s} height={5 * s} fill="#FFFFFF" />
        <rect x={2 * s} y={2 * s} width={3 * s} height={3 * s} fill="#000000" />
      </g>
    );
  };

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="bg-white p-2.5 rounded-xl">
      {drawAnchor(0, 0)}
      {drawAnchor(gridCount - 7, 0)}
      {drawAnchor(0, gridCount - 7)}
      {cells}
    </svg>
  );
};

export default function HomePage() {
  const router = useRouter();

  // Splash States
  const [splashStage, setSplashStage] = useState<'kicker' | 'title' | 'done'>('kicker');
  const [splashOpacity, setSplashOpacity] = useState(0);
  const [mounted, setMounted] = useState(false);

  // Authenticated states
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [session, setSession] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Tabs / Filters
  const [viewMode, setViewMode] = useState<'events' | 'pass'>('events');
  const [categoryTab, setCategoryTab] = useState<'sports' | 'cultural'>('sports');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);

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
        setSession(activeSession);
        setIsLoggedIn(true);
        setEvents(getEvents());
        setAnnouncements(getAnnouncements());
      }
    }, 3800);

    return () => {
      clearTimeout(fadeInKicker);
      clearTimeout(fadeOutKicker);
      clearTimeout(switchTitle);
      clearTimeout(fadeOutTitle);
      clearTimeout(endSplash);
    };
  }, [router]);

  const handleRegistrationSuccess = (updatedUser: UserSession) => {
    setSession(updatedUser);
    setEvents(getEvents());
  };

  const handleOpenRegister = (event: EventItem) => {
    setSelectedEvent(event);
    setIsRegisterOpen(true);
  };

  // Filter 32 events by Category and Day
  const filteredEvents = events.filter((e) => {
    const matchesCategory = e.category === categoryTab;
    const matchesDay = e.day === activeDay;
    const matchesSearch = !searchQuery ? true : 
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.venue.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesDay && matchesSearch;
  });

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
    <div className="min-h-screen bg-[#050608] text-white font-sans flex flex-col relative selection:bg-brand-gold selection:text-black">
      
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

      {/* Slide-out Navigation Drawer */}
      {session && (
        <SidebarDrawer
          isOpen={isDrawerOpen}
          onClose={() => setIsDrawerOpen(false)}
          userName={session.fullName}
        />
      )}

      {/* Register Modal Form popup */}
      {session && (
        <RegisterModal
          isOpen={isRegisterOpen}
          event={selectedEvent}
          user={session}
          onClose={() => setIsRegisterOpen(false)}
          onSuccess={handleRegistrationSuccess}
        />
      )}

      {/* Header bar with Hamburger & Logo */}
      <header className="border-b border-zinc-950 bg-black/60 sticky top-0 z-30 px-4 py-3.5 sm:px-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger icon (three horizontal white lines) */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-1 rounded-lg hover:bg-zinc-900 text-white transition-colors focus:outline-none"
              aria-label="Open menu drawer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <div className="flex items-center gap-1.5 cursor-pointer" onClick={() => router.push('/')}>
              <SoccerBallIcon className="w-5.5 h-5.5 text-brand-gold animate-[spin_12s_infinite_linear]" />
              <span className="font-extrabold tracking-widest text-xs uppercase hidden sm:inline">
                FACES <span className="text-brand-gold">2026</span>
              </span>
            </div>
          </div>

          {/* Toggle between Timeline and Ticket Pass */}
          <div className="flex bg-zinc-950 border border-zinc-900 p-0.5 rounded-full">
            <button
              onClick={() => setViewMode('events')}
              className={`text-[10px] font-extrabold uppercase px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                viewMode === 'events' ? 'bg-brand-gold text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>Events</span>
            </button>
            <button
              onClick={() => setViewMode('pass')}
              className={`text-[10px] font-extrabold uppercase px-4 py-1.5 rounded-full transition-all duration-200 flex items-center gap-1.5 ${
                viewMode === 'pass' ? 'bg-brand-gold text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
              </svg>
              <span>My Pass</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[430px] sm:max-w-xl w-full mx-auto px-5 py-6 sm:py-10 space-y-6">
        
        {viewMode === 'events' ? (
          /* ==================== EVENTS TIMELINE VIEW ==================== */
          <div className="space-y-6 animate-fadeIn">
            
            {/* Title & Subtitle description exactly matching screenshot */}
            <div className="space-y-2">
              <h1 className="text-[34px] font-black tracking-tight leading-none text-white uppercase font-serif">
                Events
              </h1>
              <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                we have 2 sections sports and cultural and below that event will come all 32 events i wnat the ui very simple.
              </p>
            </div>

            {/* Main Tabs switcher pill (SPORTS vs CULTURAL) */}
            <div className="grid grid-cols-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-1 overflow-hidden select-none">
              <button
                onClick={() => setCategoryTab('sports')}
                className={`py-3 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                  categoryTab === 'sports'
                    ? 'bg-[#EAEAEA] text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <SoccerBallIcon className="w-4 h-4" />
                <span>SPORTS</span>
              </button>
              <button
                onClick={() => setCategoryTab('cultural')}
                className={`py-3 text-[11px] font-black uppercase tracking-wider rounded-xl transition-all duration-300 flex items-center justify-center gap-2 ${
                  categoryTab === 'cultural'
                    ? 'bg-brand-gold text-black shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
                </svg>
                <span>CULTURAL</span>
              </button>
            </div>

            {/* Day Selector Pill & Funnel Filter Row */}
            <div className="flex items-center gap-3 select-none">
              {/* Day filter slider bar */}
              <div className="flex-1 bg-brand-gold rounded-full p-1 flex items-center justify-between text-black relative max-w-[280px]">
                {/* Soccer ball icon static prefix */}
                <div className="pl-3.5 pr-1 flex items-center justify-center text-black">
                  <SoccerBallIcon className="w-5 h-5" />
                </div>
                
                {/* Day numbers */}
                {[1, 2, 3].map((d) => (
                  <button
                    key={d}
                    onClick={() => setActiveDay(d)}
                    className={`flex-1 py-1.5 text-base font-extrabold italic rounded-full transition-all duration-200 ${
                      activeDay === d
                        ? 'bg-black text-brand-gold scale-105 border border-brand-gold/10'
                        : 'text-black hover:opacity-75 font-bold font-serif'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Filter funnel icon toggle button */}
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`p-3 rounded-full border transition-all duration-200 ${
                  showFilters || searchQuery
                    ? 'bg-brand-gold border-brand-gold text-black'
                    : 'border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white'
                }`}
                aria-label="Filter events"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
                </svg>
              </button>
            </div>

            {/* Dynamic Search Box under funnel toggle */}
            {(showFilters || searchQuery) && (
              <div className="relative animate-fadeIn">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by event title, venue, or coordinator..."
                  className="w-full bg-[#111217] border border-zinc-900 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-550 focus:outline-none focus:border-brand-gold/60 transition-colors"
                />
              </div>
            )}

            {/* VERTICAL TIMELINE LIST */}
            <div className="relative pl-7 timeline-container py-2">
              
              {/* Timeline Axis Line (vertical) */}
              <div className="absolute top-4 bottom-8 left-3.5 w-0.5 bg-zinc-800" />

              {/* Event Cards loop */}
              {filteredEvents.map((event, idx) => {
                const isRegistered = session ? session.registeredEvents.includes(event.id) : false;
                
                return (
                  <div key={event.id} className="relative mb-8 last:mb-2">
                    
                    {/* Horizontal Branch Connector Bridge Line */}
                    <div className="absolute top-7 left-[-14px] w-3.5 h-px bg-zinc-800" />
                    
                    {/* Timeline Node Bullet */}
                    <div className={`absolute top-[22px] left-[-19.5px] w-3 h-3 rounded-full border border-black ${
                      isRegistered ? 'bg-brand-gold animate-pulse shadow-md shadow-brand-gold/20' : 'bg-zinc-800'
                    }`} />

                    {/* Timeline Event Card */}
                    <div className="bg-[#1D1E22] hover:bg-[#25262B] border border-zinc-900 rounded-2xl p-5 space-y-4 shadow-lg transition-all duration-200 select-none">
                      
                      {/* Top Header Row with status */}
                      <div className="flex justify-between items-start gap-2">
                        <h3 className="text-lg font-black tracking-tight text-white leading-tight">
                          {event.title}
                        </h3>
                        
                        {/* Register click action link */}
                        <button
                          onClick={() => handleOpenRegister(event)}
                          className={`text-[9px] font-extrabold uppercase tracking-widest px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 ${
                            isRegistered
                              ? 'bg-green-950/40 text-green-400 border border-green-900/60'
                              : 'bg-zinc-850 hover:bg-zinc-800 text-zinc-350 hover:text-white border border-zinc-900'
                          }`}
                        >
                          {isRegistered ? (
                            <>
                              <span>Registered</span>
                              <svg className="w-3 h-3 text-green-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                              </svg>
                            </>
                          ) : (
                            'Register'
                          )}
                        </button>
                      </div>

                      {/* Content Fields (Key Value format exactly matching screenshot) */}
                      <div className="text-xs space-y-1 font-semibold text-zinc-400">
                        <p>Venue:- <span className="text-white font-extrabold">{event.venue}</span></p>
                        <p>Time :- <span className="text-white font-extrabold">{event.time}</span></p>
                        <p>Slots :- <span className="text-white font-extrabold">{event.registeredCount}/{event.maxParticipants}</span></p>
                      </div>

                      {/* Bottom size badge matching screenshot pills */}
                      <div className="flex justify-between items-center pt-1">
                        <span className="bg-brand-gold text-black text-[9px] font-black uppercase px-2.5 py-1 rounded-md tracking-wider">
                          {event.type === 'solo' && 'Solo Event'}
                          {event.type === 'duo' && 'Duo Event'}
                          {event.type === 'team' && 'Team Event'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* End Bullet point node at bottom of timeline line */}
              {filteredEvents.length > 0 && (
                <div className="absolute bottom-2 left-[10.5px] w-2 h-2 rounded-full bg-zinc-800 border border-black" />
              )}

              {/* Fallback if no matching events */}
              {filteredEvents.length === 0 && (
                <div className="text-center py-10 text-zinc-500 text-xs">
                  No events listed for Day {activeDay} in this category.
                </div>
              )}
            </div>

          </div>
        ) : (
          /* ==================== DIGITAL TICKET PASS VIEW ==================== */
          session && (
            <div className="space-y-6 animate-fadeIn">
              <div className="space-y-2">
                <h1 className="text-[34px] font-black tracking-tight leading-none text-white uppercase font-serif">
                  My Pass
                </h1>
                <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
                  Take a screenshot or present this digital pass QR code at the campus entry gates for immediate check-in.
                </p>
              </div>

              {/* Boarding Pass Ticket */}
              <div className="w-full max-w-[393px] mx-auto bg-black border border-zinc-900 rounded-3xl overflow-hidden shadow-2xl relative select-none">
                
                {/* Ticket Top golden header */}
                <div className="bg-gradient-to-r from-brand-gold to-brand-gold-dark text-black px-6 py-4.5 flex justify-between items-center relative">
                  <div>
                    <h3 className="font-black text-sm uppercase tracking-wider">FACES 2026</h3>
                    <p className="text-[9px] font-extrabold opacity-80 uppercase tracking-widest mt-0.5">Festival Pass</p>
                  </div>
                  <div>
                    <span className="bg-black text-[#E99C05] text-[9px] font-black uppercase px-2.5 py-1.5 rounded-full border border-brand-gold/30">
                      ALL-ACCESS
                    </span>
                  </div>
                </div>

                {/* Ticket Body details */}
                <div className="p-6 space-y-6 bg-gradient-to-b from-[#111217] to-[#07080a]">
                  
                  {/* Details grid */}
                  <div className="grid grid-cols-2 gap-y-4 gap-x-2 border-b border-zinc-900 pb-5">
                    <div>
                      <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">NAME</span>
                      <span className="text-sm font-extrabold truncate text-white block mt-0.5">{session.fullName}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">ROLL NO.</span>
                      <span className="text-sm font-extrabold text-white uppercase block mt-0.5">{session.rollNo}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">BRANCH</span>
                      <span className="text-xs font-bold text-white block mt-0.5">{session.branch}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-widest">REGISTRATIONS</span>
                      <span className="text-xs font-bold text-white block mt-0.5">
                        {session.registeredEvents.length} Events
                      </span>
                    </div>
                  </div>

                  {/* QR Code */}
                  <div className="flex flex-col items-center justify-center py-2">
                    <QRCodeSVG value={`${session.rollNo}-${session.email}`} />
                    <p className="text-[10px] text-zinc-500 font-semibold tracking-wider mt-3.5 uppercase">
                      PASS ID: FACES26-{session.rollNo.toUpperCase()}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-ping" />
                      <span className="text-[9px] text-green-400 font-bold uppercase tracking-widest">
                        ACTIVE • ENTRY APPROVED
                      </span>
                    </div>
                  </div>

                </div>

                {/* Ticket cut-outs */}
                <div className="absolute top-[78px] -left-3 w-6 h-6 bg-[#050608] border-r border-zinc-900 rounded-full" />
                <div className="absolute top-[78px] -right-3 w-6 h-6 bg-[#050608] border-l border-zinc-900 rounded-full" />
              </div>

              {/* Live Announcements banner */}
              {announcements.length > 0 && (
                <div className="bg-[#111217] border border-zinc-900 rounded-2xl p-4 space-y-3">
                  <h3 className="text-[10px] font-black uppercase tracking-widest text-brand-gold flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-brand-gold rounded-full animate-pulse" />
                    Live Announcements
                  </h3>
                  <div className="space-y-3.5 divide-y divide-zinc-900">
                    {announcements.map((ann) => (
                      <div key={ann.id} className="pt-3.5 first:pt-0 flex items-start gap-2.5">
                        <svg className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" />
                        </svg>
                        <div>
                          <p className="text-xs text-zinc-350 leading-relaxed font-semibold">{ann.title}</p>
                          <span className="text-[8px] text-zinc-550 block mt-1">{ann.time}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          )
        )}
      </main>
    </div>
  );
}
