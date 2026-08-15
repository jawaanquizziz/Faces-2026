'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  getUserSession, 
  getEvents, 
  UserSession,
  EventItem
} from './lib/mockDb';
import RegisterModal from './components/RegisterModal';
import GuideModal from './components/GuideModal';
import { SoccerBallIcon } from './components/SoccerLoader';
import SplashScreen from './components/SplashScreen';
import { 
  DramaMasksIcon, 
  SearchIcon, 
  FilterIcon, 
  ShieldCheckIcon, 
  XMarkIcon, 
  ArrowRightIcon,
  LockClosedIcon 
} from './components/Icons';

export default function HomePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [fullOverlayEventId, setFullOverlayEventId] = useState<string | null>(null);
  const [lockedOverlayEventId, setLockedOverlayEventId] = useState<string | null>(null);

  useEffect(() => {
    if (session?.email) {
      const saved = localStorage.getItem(`faces_avatar_${session.email}`);
      setAvatarUrl(saved || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`);
    } else {
      setAvatarUrl('');
    }
  }, [session]);

  // Tabs & Filter states with persistence across page refreshes
  const [categoryTab, setCategoryTab] = useState<'sports' | 'cultural'>('sports');
  const [activeDay, setActiveDay] = useState<number>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'solo' | 'duo' | 'team'>('all');
  const [showFilters, setShowFilters] = useState(false);

  const [isPreview, setIsPreview] = useState(false);

  // Restore category tab & active day from sessionStorage on page load / refresh
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedCategory = sessionStorage.getItem('faces_category');
      if (savedCategory === 'sports' || savedCategory === 'cultural') {
        setCategoryTab(savedCategory);
      }
      const savedDay = sessionStorage.getItem('faces_day');
      if (savedDay && !isNaN(Number(savedDay))) {
        setActiveDay(Number(savedDay));
      }
    }
  }, []);

  const handleCategoryChange = (cat: 'sports' | 'cultural') => {
    setCategoryTab(cat);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('faces_category', cat);
    }
  };

  const handleDayChange = (day: number) => {
    setActiveDay(day);
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('faces_day', day.toString());
    }
  };

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const data = await getEvents();
        setEvents(data);
      } catch (err) {
        console.error(err);
      }
    };
    loadEvents();
    const activeSession = getUserSession();
    if (activeSession) {
      setSession(activeSession);
      if (activeSession.rollNo) {
        fetch(`/api/profile?rollNo=${encodeURIComponent(activeSession.rollNo)}`)
          .then(r => r.ok ? r.json() : null)
          .then(data => {
            if (data?.success && data?.profile) {
              setSession(data.profile);
              sessionStorage.setItem('faces_session', JSON.stringify(data.profile));
              localStorage.setItem('faces_session', JSON.stringify(data.profile));
            }
          })
          .catch(() => {});
      }
    } else if (typeof window !== 'undefined') {
      const isIframe = window.self !== window.top;
      const params = new URLSearchParams(window.location.search);
      if (isIframe || params.has('preview') || params.has('t')) {
        setIsPreview(true);
      }
    }
  }, []);

  const handleRegistrationSuccess = async (updatedUser: UserSession) => {
    setSession(updatedUser);
    try {
      const data = await getEvents(true);
      setEvents(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenRegister = async (event: EventItem) => {
    if (event.isLocked) {
      setLockedOverlayEventId(event.id);
      return;
    }
    const isRegistered = (session?.registeredEvents || []).includes(event.id);
    const isFull = event.registeredCount >= event.maxParticipants;
    if (isFull && !isRegistered) {
      setFullOverlayEventId(event.id);
      return;
    }
    const activeUser = session || (isPreview ? { fullName: 'Admin Preview', rollNo: 'ADMIN', branch: 'ADMIN', email: 'admin@preview.com', registeredEvents: [] } : null);
    if (!activeUser) {
      // If user is guest, redirect to login page
      router.push('/auth');
      return;
    }

    if (activeUser.rollNo && activeUser.rollNo !== 'ADMIN') {
      try {
        const res = await fetch(`/api/profile?rollNo=${encodeURIComponent(activeUser.rollNo)}`);
        if (res.ok) {
          const data = await res.json();
          if (data?.success && data?.profile) {
            setSession(data.profile);
            sessionStorage.setItem('faces_session', JSON.stringify(data.profile));
            localStorage.setItem('faces_session', JSON.stringify(data.profile));
          }
        }
      } catch (err) {
        console.warn('Failed to sync profile from DB:', err);
      }
    }

    setSelectedEvent(event);
    setIsRegisterOpen(true);
  };

  // Filter 32 events by Category, Day, Search, and Event Type
  const filteredEvents = events.filter((e) => {
    const matchesVisibility = e.isVisible !== false;
    const matchesCategory = e.category === categoryTab;
    const matchesDay = activeDay === 0 || e.day === activeDay;
    const matchesSearch = !searchQuery ? true : 
      e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      e.venue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      e.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesType = eventTypeFilter === 'all' || e.type === eventTypeFilter;

    return matchesVisibility && matchesCategory && matchesDay && matchesSearch && matchesType;
  });

  if (!session && !isPreview) {
    return <SplashScreen />;
  }

  return (
    <div className="min-h-screen bg-[#07080a] text-white font-sans flex flex-col relative selection:bg-brand-gold selection:text-black">
      
      {/* Top Ambient Glow Gradient background */}
      <div 
        className="fixed top-0 left-0 right-0 h-[380px] pointer-events-none z-0 opacity-80"
        style={{
          background: 'radial-gradient(circle at 75% -10%, rgba(233, 156, 5, 0.45) 0%, rgba(200, 130, 0, 0.15) 45%, transparent 75%)'
        }}
      />

      {/* Guide Interactive Walkthrough Modal */}
      <GuideModal 
        isOpen={isGuideOpen} 
        onClose={() => setIsGuideOpen(false)} 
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

      {/* Top Bar Header with Profile Avatar & Guide Button */}
      <header className="sticky top-0 z-30 bg-[#07080a]/80 backdrop-blur-md px-4 py-3 sm:px-6 border-b border-zinc-900/40">
        <div className="max-w-md sm:max-w-xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Profile Avatar Button */}
            <button
              onClick={() => router.push('/profile')}
              className="w-9 h-9 rounded-full overflow-hidden flex items-center justify-center border border-zinc-800 hover:border-brand-gold shadow-md hover:scale-105 transition-all cursor-pointer focus:outline-none shrink-0"
              aria-label="Open profile menu"
            >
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
            </button>
            {session && (
              <span className="text-[11px] font-black text-zinc-300 uppercase tracking-widest select-none truncate max-w-[110px] sm:max-w-[150px]">
                {session.fullName}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsGuideOpen(true)}
              className="text-[11px] font-black uppercase tracking-wider bg-zinc-900 hover:bg-zinc-800 text-brand-gold border border-brand-gold/30 px-3 py-1.5 rounded-full transition-all duration-200 shadow-md hover:scale-105 cursor-pointer flex items-center gap-1.5"
            >
              <span>Guide</span>
            </button>
            {!session && (
              <button
                onClick={() => router.push('/auth')}
                className="text-[11px] font-black uppercase tracking-wider bg-brand-gold hover:bg-brand-gold-dark text-black px-4 py-2 rounded-full transition-all duration-200 shadow-md hover:scale-105 cursor-pointer"
              >
                Login / Register
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Container - Mobile Friendly Layout matching picture */}
      <main className="flex-1 w-full max-w-md sm:max-w-xl mx-auto px-5 py-3 space-y-6 relative z-10">
        
        {/* Title section */}
        <div className="flex justify-between items-end pt-1 select-none">
          <h1 className="text-[44px] sm:text-[54px] font-black tracking-tight leading-none text-white font-sans">
            Events
          </h1>
        </div>

        {/* Section Toggle Pill (SPORTS vs CULTURAL) */}
        <div className="grid grid-cols-2 bg-[#121318] border border-zinc-800 rounded-full p-1 shadow-lg select-none">
          <button
            onClick={() => handleCategoryChange('sports')}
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
            onClick={() => handleCategoryChange('cultural')}
            className={`py-3 text-[12px] font-black uppercase tracking-wider rounded-full transition-all duration-300 flex items-center justify-center gap-2 ${
              categoryTab === 'cultural'
                ? 'bg-[#EAEAEA] text-black shadow-md scale-[1.02] border border-zinc-300'
                : 'text-zinc-300 hover:text-white'
            }`}
          >
            <DramaMasksIcon className="w-4.5 h-4.5" />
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
                <DramaMasksIcon className="w-5 h-5 text-black" />
              )}
            </div>

            {/* Day numbers Day 1, Day 2, Day 3 in stylized serif/italic font */}
            {[1, 2, 3].map((d) => (
              <button
                key={d}
                onClick={() => handleDayChange(d)}
                className={`flex-1 py-1.5 text-sm sm:text-base font-black italic rounded-full transition-all duration-200 text-center ${
                  activeDay === d
                    ? 'bg-black text-[#E99C05] shadow-inner scale-105 border border-amber-500/20'
                    : 'text-black hover:opacity-80 font-serif'
                }`}
              >
                Day {d}
              </button>
            ))}
          </div>

          {/* Filter Funnel Toggle Button */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`p-3 rounded-2xl border transition-all duration-200 ${
              showFilters || searchQuery || eventTypeFilter !== 'all'
                ? 'bg-[#E99C05] border-[#E99C05] text-black shadow-md'
                : 'border-zinc-800 hover:border-brand-gold/45 bg-[#121318] text-zinc-300 hover:text-white'
            }`}
            aria-label="Toggle event filters"
          >
            <FilterIcon className="w-5 h-5" />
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
                  className="absolute right-3 top-2.5 text-zinc-500 hover:text-white"
                >
                  <XMarkIcon className="w-4 h-4" />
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
            const isRegistered = (session?.registeredEvents || []).includes(event.id);

            return (
              <div key={event.id} className="relative mb-7 last:mb-2 group">
                
                {/* Horizontal connection stem branch line */}
                <div className="absolute top-7 left-[-14px] w-[14px] h-[2px] bg-brand-gold/30 transition-all duration-300 group-hover:bg-brand-gold/80" />
                
                {/* Node circle bullet on the vertical axis line with default gold outline and glow */}
                <div className="absolute top-[22px] left-[-19.5px] w-[13px] h-[13px] rounded-full bg-zinc-950 border-2 border-brand-gold/70 z-10 shadow-[0_0_8px_rgba(233,156,5,0.3)] transition-all duration-300 group-hover:bg-brand-gold group-hover:border-white group-hover:scale-125 group-hover:shadow-[0_0_14px_rgba(233,156,5,0.95)]" />

                {/* Event Card (Translucent glowing gradient card with hover translation) */}
                <div 
                  onClick={() => handleOpenRegister(event)}
                  className="relative overflow-hidden bg-gradient-to-br from-[#18191f]/95 via-[#111216]/98 to-[#09090c]/95 hover:from-[#1f212a] hover:to-[#0f1014] border border-zinc-800/60 hover:border-brand-gold/45 rounded-[22px] p-4.5 sm:p-5 space-y-4 shadow-[0_12px_24px_rgba(0,0,0,0.65)] hover:shadow-[0_20px_40px_rgba(233,156,5,0.18)] transition-all duration-300 select-none cursor-pointer group active:scale-[0.99] transform hover:-translate-y-1"
                >
                  {/* Cyberpunk golden top edge glow line - always slightly visible on mobile */}
                  <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand-gold/40 to-transparent opacity-60 sm:opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                  {/* Subtle background glow bubble for mobile */}
                  <div className="absolute top-1/2 right-[-20px] -translate-y-1/2 w-28 h-28 bg-brand-gold/[0.04] sm:bg-transparent sm:group-hover:bg-brand-gold/[0.04] rounded-full blur-2xl pointer-events-none transition-all duration-500" />

                  {/* Watermark Logo Icon that is visible on mobile and scales/rotates on hover */}
                  <div className="absolute right-[-12px] bottom-[-20px] text-white opacity-[0.06] sm:opacity-[0.03] group-hover:opacity-[0.09] group-hover:scale-110 group-hover:rotate-12 transition-all duration-500 pointer-events-none">
                    {event.category === 'sports' ? (
                      <SoccerBallIcon className="w-36 h-36" />
                    ) : (
                      <DramaMasksIcon className="w-36 h-36" />
                    )}
                  </div>

                  {/* Card Header Title */}
                  <div className="flex justify-between items-start gap-4 relative z-10">
                    <div className="space-y-1.5">
                      <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white leading-tight transition-colors group-hover:text-brand-gold">
                        {event.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <span className={`inline-flex text-[9px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md border items-center gap-1.5 shadow-sm ${
                          isRegistered
                            ? 'bg-green-500/20 text-green-400 border-green-500/30'
                            : 'bg-zinc-900/60 text-zinc-400 border-zinc-800'
                        }`}>
                          <ShieldCheckIcon className="w-3.5 h-3.5" />
                          {isRegistered ? '1/1 Registered' : '0/1 Registered'}
                        </span>
                      </div>
                    </div>

                    {/* Slots in right top of card stacked vertically */}
                    <div className="text-right shrink-0 flex flex-col items-end select-none">
                      <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">Slots</span>
                      <span className="text-base sm:text-lg font-black text-white mt-1 leading-none font-mono tracking-tight group-hover:text-brand-gold transition-colors">
                        {event.registeredCount}/{event.maxParticipants}
                      </span>
                    </div>
                  </div>

                  {/* Info lines with clean grid separator lines */}
                  <div className="text-xs sm:text-sm space-y-2 font-medium text-zinc-350 relative z-10">
                    <p className="flex items-baseline py-0.5 border-b border-zinc-900/30 group-hover:border-zinc-800/40 transition-colors">
                      <span className="w-20 text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Venue :-</span> 
                      <span className="font-extrabold text-zinc-100 group-hover:text-white transition-colors">{event.venue}</span>
                    </p>
                    <p className="flex items-baseline py-0.5 border-b border-zinc-900/30 group-hover:border-zinc-800/40 transition-colors">
                      <span className="w-20 text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Time  :-</span> 
                      <span className="font-extrabold text-zinc-100 group-hover:text-white transition-colors">{event.time}</span>
                    </p>
                    <p className="flex items-baseline py-0.5">
                      <span className="w-20 text-zinc-500 font-bold uppercase tracking-wider text-[10px]">Price :-</span> 
                      <span className="font-black text-brand-gold text-base drop-shadow-[0_2px_8px_rgba(233,156,5,0.2)]">{event.price ? `₹${event.price}` : '₹150'}</span>
                    </p>
                  </div>

                  {/* Badge tag at bottom left and CTA at bottom right */}
                  <div className="pt-2 flex items-center justify-between relative z-10">
                    <span className="bg-[#E99C05] text-black text-[10px] font-black uppercase px-3.5 py-1.5 rounded-xl tracking-wider shadow-[0_4px_12px_rgba(233,156,5,0.2)]">
                      {event.type === 'solo' && 'Solo Event'}
                      {event.type === 'duo' && 'Duo Event'}
                      {event.type === 'team' && 'Team Event'}
                    </span>

                    {event.isLocked ? (
                      <span className="bg-red-950/90 border border-red-800 text-red-400 text-xs font-black uppercase px-3.5 py-1.5 rounded-xl tracking-wider shadow-sm flex items-center gap-1.5 select-none">
                        <LockClosedIcon className="w-3.5 h-3.5 text-red-400" />
                        <span>CLOSED</span>
                      </span>
                    ) : (
                      <span className="text-xs sm:text-sm font-black uppercase tracking-widest text-brand-gold transition-all duration-300 flex items-center gap-2 group-hover:drop-shadow-[0_0_10px_rgba(233,156,5,0.65)] select-none">
                        <span className="relative py-0.5">
                          {isRegistered ? 'REGISTERED' : 'REGISTER NOW'}
                          <span className="absolute bottom-0 left-0 w-0 h-[2px] bg-brand-gold transition-all duration-300 group-hover:w-full" />
                        </span>
                        <ArrowRightIcon className="w-4.5 h-4.5 text-brand-gold transition-transform duration-300 group-hover:translate-x-2" />
                      </span>
                    )}
                  </div>

                  {fullOverlayEventId === event.id && (
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        setFullOverlayEventId(null);
                      }}
                      className="absolute -inset-[1px] z-30 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#18191f] via-[#111216] to-[#09090c] border border-brand-gold/45 rounded-[22px] text-center space-y-3.5 animate-fadeIn"
                    >
                      {/* Warning / Full Indicator Icon */}
                      <div className="w-12 h-12 rounded-full bg-brand-gold/10 border border-brand-gold/30 flex items-center justify-center text-brand-gold shadow-[0_0_12px_rgba(233,156,5,0.15)] animate-pulse">
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                      </div>
                      
                      <div className="space-y-1.5 select-none animate-fadeIn">
                        <h4 className="text-lg font-black tracking-tight text-white font-outfit uppercase">
                          ALL SLOTS FILLED
                        </h4>
                        <p className="text-[11px] text-zinc-400 font-semibold px-4 leading-relaxed">
                          This event has reached its maximum capacity. All <span className="text-brand-gold font-bold">{event.maxParticipants} slots</span> are registered and locked.
                        </p>
                      </div>

                      {/* Elegant Close Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setFullOverlayEventId(null);
                        }}
                        className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-black bg-[#EAEAEA] hover:bg-white rounded-full transition-all duration-205 shadow-md hover:scale-105"
                      >
                        Got it
                      </button>
                    </div>
                  )}

                  {lockedOverlayEventId === event.id && (
                    <div 
                      onClick={(e) => {
                        e.stopPropagation();
                        setLockedOverlayEventId(null);
                      }}
                      className="absolute -inset-[1px] z-30 flex flex-col items-center justify-center p-4 bg-gradient-to-br from-[#18191f] via-[#111216] to-[#09090c] border border-red-500/40 rounded-[22px] text-center space-y-3.5 animate-fadeIn"
                    >
                      {/* Lock Icon */}
                      <div className="w-12 h-12 rounded-full bg-red-950/20 border border-red-500/30 flex items-center justify-center text-red-500 shadow-[0_0_12px_rgba(239,68,68,0.15)] animate-pulse">
                        <LockClosedIcon className="w-5 h-5 text-red-500" />
                      </div>
                      
                      <div className="space-y-1.5 select-none animate-fadeIn">
                        <h4 className="text-lg font-black tracking-tight text-white font-outfit uppercase">
                          REGISTRATION LOCKED
                        </h4>
                        <p className="text-[11px] text-zinc-400 font-semibold px-4 leading-relaxed">
                          Online registrations are closed. To participate, you must submit your final list to the <span className="text-red-400 font-bold">Sports Secretary</span>.
                        </p>
                      </div>

                      {/* Elegant Close Button */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setLockedOverlayEventId(null);
                        }}
                        className="px-4 py-1.5 text-[10px] font-black uppercase tracking-wider text-black bg-[#EAEAEA] hover:bg-white rounded-full transition-all duration-205 shadow-md hover:scale-105"
                      >
                        Got it
                      </button>
                    </div>
                  )}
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
            <div className="bg-[#121318] border border-zinc-800 rounded-2xl p-8 text-center space-y-3">
              <SearchIcon className="w-10 h-10 mx-auto text-zinc-500 animate-pulse" />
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

      </main>
    </div>
  );
}
