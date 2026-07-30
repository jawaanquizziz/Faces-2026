'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  getUserSession, 
  getEvents, 
  UserSession,
  EventItem,
  FOOTBALL_BRACKET
} from './lib/mockDb';
import SidebarDrawer from './components/SidebarDrawer';
import RegisterModal from './components/RegisterModal';
import { SoccerBallIcon } from './components/SoccerLoader';

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Tabs & Filter states
  const [categoryTab, setCategoryTab] = useState<'sports' | 'cultural'>('sports');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'solo' | 'duo' | 'team'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showBracket, setShowBracket] = useState(false);

  useEffect(() => {
    setEvents(getEvents());
    const activeSession = getUserSession();
    if (activeSession) {
      setSession(activeSession);
    }
  }, []);

  const handleRegistrationSuccess = (updatedUser: UserSession) => {
    setSession(updatedUser);
    setEvents(getEvents());
  };

  const handleOpenRegister = (event: EventItem) => {
    if (!session) {
      // If user is guest, redirect to login page
      router.push('/auth');
      return;
    }
    setSelectedEvent(event);
    setIsRegisterOpen(true);
  };

  // Filter 32 events by Category, Day, Search, and Event Type
  const filteredEvents = events.filter((e) => {
    const matchesCategory = e.category === categoryTab;
    const matchesDay = activeDay === 0 || e.day === activeDay;
    const matchesSearch = !searchQuery ? true : 
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = eventTypeFilter === 'all' || e.type === eventTypeFilter;

    return matchesCategory && matchesDay && matchesSearch && matchesType;
  });

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans flex flex-col relative selection:bg-brand-gold selection:text-black">
      
      {/* Top Ambient Glow Gradient background */}
      <div 
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-80"
        style={{
          background: 'radial-gradient(circle at 75% -10%, rgba(233, 156, 5, 0.45) 0%, rgba(200, 130, 0, 0.15) 45%, transparent 75%)'
        }}
      />

      {/* Slide-out Navigation Drawer */}
      <SidebarDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        userName={session ? session.fullName : 'Guest Student'}
      />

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

      {/* Top Bar Header with Hamburger */}
      <header className="sticky top-0 z-30 bg-[#07080a]/80 backdrop-blur-md px-4 py-3.5 sm:px-6 border-b border-zinc-900/40">
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Hamburger Button */}
            <button
              onClick={() => setIsDrawerOpen(true)}
              className="p-1 rounded-lg text-white hover:bg-zinc-800/60 transition-colors focus:outline-none"
              aria-label="Open drawer navigation menu"
            >
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push(session ? '/dashboard' : '/auth')}
              className="text-[11px] font-black uppercase tracking-wider bg-brand-gold hover:bg-brand-gold-dark text-black px-4 py-2 rounded-full transition-all duration-200 shadow-md hover:scale-105"
            >
              {session ? 'My Pass' : 'Login / Register'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Container - Mobile Friendly Layout matching picture */}
      <main className="flex-1 w-full max-w-md sm:max-w-xl mx-auto px-5 py-3 space-y-6 relative z-10">
        
        {/* Title & Description section */}
        <div className="space-y-2 pt-1 select-none">
          <h1 className="text-[44px] sm:text-[54px] font-black tracking-tight leading-none text-white font-sans">
            Events
          </h1>
          <p className="text-zinc-300 text-xs sm:text-sm leading-snug font-normal pr-2">
            we have 2 sections sports and cultural and below that event will come all 32 events i wnat the ui very simple.
          </p>
        </div>

        {/* Section Toggle Pill (SPORTS vs CULTURAL) */}
        <div className="grid grid-cols-2 bg-[#121318] border border-zinc-800 rounded-full p-1 shadow-lg select-none">
          <button
            onClick={() => setCategoryTab('sports')}
            className={`py-3 text-[12px] font-black uppercase tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-2 ${
              categoryTab === 'sports'
                ? 'bg-[#EAEAEA] text-black shadow-md scale-[1.02] border border-zinc-300'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <SoccerBallIcon className="w-4 h-4" />
            SPORTS
          </button>

          <button
            onClick={() => setCategoryTab('cultural')}
            className={`py-3 text-[12px] font-black uppercase tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-2 ${
              categoryTab === 'cultural'
                ? 'bg-[#FDE68A] text-black shadow-md scale-[1.02] border border-amber-300'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <span className="text-sm">🎭</span>
            CULTURAL
          </button>
        </div>

        {/* Day Selector Pill & Filter Icon Bar */}
        <div className="flex items-center gap-3 select-none">
          {/* Day selection slider pill */}
          <div className="flex-1 bg-[#E99C05] rounded-full p-1 flex items-center justify-between text-black shadow-md">
            {/* Left sports/cultural icon */}
            <div className="pl-3 pr-1 text-black flex items-center justify-center">
              {categoryTab === 'sports' ? (
                <SoccerBallIcon className="w-5.5 h-5.5 text-black" />
              ) : (
                <span className="text-base leading-none">🎭</span>
              )}
            </div>

            {/* Day numbers 1, 2, 3 in stylized serif/italic font */}
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                onClick={() => setActiveDay(d)}
                className={`flex-1 py-1.5 text-lg font-black italic rounded-full transition-all duration-200 text-center ${
                  activeDay === d
                    ? 'bg-black text-[#E99C05] shadow-inner scale-105 border border-amber-500/20'
                    : 'text-black hover:opacity-80 font-serif'
                }`}
              >
                {d}
              </button>
            ))}
          </div>

          {/* Filter Funnel Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-2xl border transition-all duration-200 ${
              showFilters || searchQuery || eventTypeFilter !== 'all'
                ? 'bg-[#E99C05] border-[#E99C05] text-black shadow-md'
                : 'border-zinc-800 bg-[#121318] text-zinc-300 hover:border-zinc-700 hover:text-white'
            }`}
            aria-label="Toggle event filters"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M3 3a1 1 0 011-1h12a1 1 0 011 1v3a1 1 0 01-.293.707L12 11.414V15a1 1 0 01-.293.707l-2 2A1 1 0 018 17v-5.586L3.293 6.707A1 1 0 013 6V3z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Expandable Filter Box */}
        {(showFilters || searchQuery || eventTypeFilter !== 'all') && (
          <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-4 space-y-3 animate-fadeIn">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search event name, venue, rules..."
                className="w-full bg-[#07080a] border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-brand-gold transition-colors"
              />
              {searchQuery && (
                <button 
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-zinc-500 hover:text-white text-xs font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Event Type Filter Chips */}
            <div className="flex gap-2 pt-1 text-[10px] font-bold">
              {(['all', 'solo', 'duo', 'team'] as const).map((type) => (
                <button
                  key={type}
                  onClick={() => setEventTypeFilter(type)}
                  className={`px-3 py-1.5 rounded-lg uppercase tracking-wider transition-all ${
                    eventTypeFilter === type
                      ? 'bg-brand-gold text-black font-black'
                      : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                  }`}
                >
                  {type === 'all' ? 'All Types' : `${type} Event`}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* TIMELINE LIST WITH LEFT VERTICAL LINE AND NODES */}
        <div className="relative pl-7 sm:pl-8 timeline-container py-3">
          
          {/* Vertical white timeline axis line */}
          <div className="absolute top-5 bottom-8 left-[14px] w-[2px] bg-white/90 shadow-sm" />

          {/* Event Cards Loop */}
          {filteredEvents.map((event) => {
            const isRegistered = session?.registeredEvents.includes(event.id);

            return (
              <div key={event.id} className="relative mb-7 last:mb-2">
                
                {/* Horizontal connection stem branch line */}
                <div className="absolute top-7 left-[-14px] w-[14px] h-[2px] bg-white/90" />
                
                {/* Node circle bullet on the vertical axis line */}
                <div className="absolute top-[22px] left-[-19.5px] w-[13px] h-[13px] rounded-full bg-white border-2 border-zinc-950 z-10 shadow-md" />

                {/* Event Card (Charcoal gray rounded rectangle matching picture) */}
                <div 
                  onClick={() => handleOpenRegister(event)}
                  className="bg-[#383838] hover:bg-[#404040] border border-zinc-700/50 rounded-[18px] p-5 space-y-3.5 shadow-xl transition-all duration-200 select-none cursor-pointer group active:scale-[0.99]"
                >
                  {/* Card Header Title */}
                  <div className="flex justify-between items-start gap-2">
                    <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight">
                      {event.title}
                    </h3>

                    {isRegistered && (
                      <span className="text-[9px] font-extrabold uppercase tracking-widest bg-green-500/20 text-green-400 px-2.5 py-1 rounded-md border border-green-500/30">
                        Registered ✓
                      </span>
                    )}
                  </div>

                  {/* Info lines matching exact wireframe format */}
                  <div className="text-xs sm:text-sm space-y-1 font-medium text-zinc-200">
                    <p className="flex items-baseline">
                      <span className="w-20 text-zinc-350">Venue :-</span> 
                      <span className="font-extrabold text-white">{event.venue}</span>
                    </p>
                    <p className="flex items-baseline">
                      <span className="w-20 text-zinc-350">Time  :-</span> 
                      <span className="font-extrabold text-white">{event.time}</span>
                    </p>
                    <p className="flex items-baseline">
                      <span className="w-20 text-zinc-350">Slots :-</span> 
                      <span className="font-extrabold text-white">{event.registeredCount}/{event.maxParticipants}</span>
                    </p>
                  </div>

                  {/* Badge tag at bottom left matching picture */}
                  <div className="pt-1 flex items-center justify-between">
                    <span className="bg-[#E99C05] text-black text-[11px] font-black uppercase px-3 py-1.5 rounded-lg tracking-wider shadow-sm">
                      {event.type === 'solo' && 'Solo Event'}
                      {event.type === 'duo' && 'Duo Event'}
                      {event.type === 'team' && 'Team Event'}
                    </span>

                    <span className="text-[10px] font-bold text-zinc-400 group-hover:text-brand-gold transition-colors flex items-center gap-1">
                      {session ? (isRegistered ? 'Manage Registration' : 'Register Now →') : 'Login to Register →'}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}

          {/* End timeline bullet node */}
          {filteredEvents.length > 0 && (
            <div className="absolute bottom-2 left-[8.5px] w-[13px] h-[13px] rounded-full bg-white border-2 border-zinc-950 z-10" />
          )}

          {/* Fallback if no matching events */}
          {filteredEvents.length === 0 && (
            <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-8 text-center space-y-2">
              <span className="text-3xl">🔍</span>
              <p className="text-zinc-400 text-xs font-semibold">
                No events found matching your selected criteria.
              </p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setEventTypeFilter('all');
                  setActiveDay(1);
                }}
                className="text-xs font-extrabold text-brand-gold uppercase tracking-wider underline pt-2"
              >
                Reset Filters
              </button>
            </div>
          )}
        </div>

        {/* Collapsible Football Bracket / Standings section */}
        <div className="pt-4 border-t border-zinc-900">
          <button
            onClick={() => setShowBracket(!showBracket)}
            className="w-full bg-[#121318] hover:bg-[#181920] border border-zinc-800 rounded-2xl p-4 flex items-center justify-between transition-colors text-left"
          >
            <div className="flex items-center gap-2.5">
              <SoccerBallIcon className="w-5 h-5 text-brand-gold animate-[spin_10s_infinite_linear]" />
              <div>
                <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
                  Football Tournament Standings
                </h4>
                <p className="text-[10px] text-zinc-500 font-semibold">View Live Bracket & Quarter/Semi Finals</p>
              </div>
            </div>
            <span className="text-zinc-400 text-sm">{showBracket ? '▲' : '▼'}</span>
          </button>

          {showBracket && (
            <div className="mt-4 space-y-4 animate-fadeIn">
              <div className="overflow-x-auto no-scrollbar pb-4 flex gap-4 snap-x snap-mandatory">
                {FOOTBALL_BRACKET.map((round) => (
                  <div key={round.round} className="flex-shrink-0 w-[240px] snap-center space-y-3">
                    <div className="text-center bg-zinc-900 border border-zinc-800 rounded-full py-1">
                      <span className="text-[9px] font-black uppercase tracking-widest text-brand-gold">
                        {round.round}
                      </span>
                    </div>

                    <div className="space-y-3">
                      {round.matches.map((match) => (
                        <div key={match.id} className="bg-[#181920] border border-zinc-850 rounded-xl p-3 space-y-2">
                          <div className="flex justify-between items-center text-[8px] font-bold text-zinc-500">
                            <span>{match.status.toUpperCase()}</span>
                            <span>{match.time || ''}</span>
                          </div>
                          <div className="space-y-1 text-xs">
                            <div className="flex justify-between items-center text-white">
                              <span>{match.team1}</span>
                              {match.score1 !== undefined && <span className="font-bold bg-zinc-900 px-1.5 rounded">{match.score1}</span>}
                            </div>
                            <div className="flex justify-between items-center text-white">
                              <span>{match.team2}</span>
                              {match.score2 !== undefined && <span className="font-bold bg-zinc-900 px-1.5 rounded">{match.score2}</span>}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </main>

      {/* Simple Footer */}
      <footer className="border-t border-zinc-900/60 py-6 px-4 text-center mt-auto bg-[#050608]">
        <p className="text-[10px] text-zinc-600 font-bold uppercase tracking-widest">
          FACES 2026 • 32 EVENTS • SPORTS & CULTURAL FESTIVAL
        </p>
      </footer>
    </div>
  );
}
