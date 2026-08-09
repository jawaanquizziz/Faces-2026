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

function getEventPoster(title: string, category: string, description?: string): string {
  if (description && description.startsWith('[POSTER_URL:')) {
    const endIdx = description.indexOf(']');
    if (endIdx !== -1) {
      return description.substring(12, endIdx);
    }
  }
  const t = title.toLowerCase();
  if (t.includes('basketball')) {
    return 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('athletics') || t.includes('run') || t.includes('100m')) {
    return 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('football') || t.includes('soccer')) {
    return 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('cricket')) {
    return 'https://images.unsplash.com/photo-1531415080295-5a79b5a0561a?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('badminton')) {
    return 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('chess')) {
    return 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('dance')) {
    return 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('music') || t.includes('sing') || t.includes('band')) {
    return 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=600&auto=format&fit=crop';
  }
  if (t.includes('drama') || t.includes('act') || t.includes('theater') || t.includes('fashion') || t.includes('ramp')) {
    return 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=600&auto=format&fit=crop';
  }
  if (category === 'sports') {
    return 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=600&auto=format&fit=crop';
  }
  return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=600&auto=format&fit=crop';
}

export default function ProfilePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(() => {
    if (typeof window !== 'undefined') {
      return getUserSession();
    }
    return null;
  });
  const [events, setEvents] = useState<EventItem[]>([]);
  const [allUsers, setAllUsers] = useState<UserSession[]>([]);
  const [copied, setCopied] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);

  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [showAvatarEditor, setShowAvatarEditor] = useState(false);

  const PRESET_AVATARS = [
    { name: 'Adventurer', url: 'https://api.dicebear.com/7.x/adventurer/svg?seed=adventurer' },
    { name: 'Lorelei', url: 'https://api.dicebear.com/7.x/lorelei/svg?seed=lorelei' },
    { name: 'Avataaars', url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=avataaars' },
    { name: 'Bottts', url: 'https://api.dicebear.com/7.x/bottts/svg?seed=bottts' },
    { name: 'Fun Emoji', url: 'https://api.dicebear.com/7.x/fun-emoji/svg?seed=fun-emoji' },
    { name: 'Pixel Art', url: 'https://api.dicebear.com/7.x/pixel-art/svg?seed=pixel-art' },
  ];

  useEffect(() => {
    if (session?.email) {
      const saved = localStorage.getItem(`faces_avatar_${session.email}`);
      setAvatarUrl(saved || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`);
    }
  }, [session]);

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

  const handlePayNow = async (eventItem: any, userDetail: any) => {
    const loadScript = () => {
      return new Promise((resolve) => {
        if ((window as any).Razorpay) {
          resolve(true);
          return;
        }
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };

    const resScript = await loadScript();
    if (!resScript) {
      alert("Failed to load Razorpay SDK. Please check your internet connection.");
      return;
    }

    const options = {
      key: "rzp_test_FACES2026MOCK",
      amount: (eventItem.price || 150) * 100,
      currency: "INR",
      name: "FACES 2026 Festival",
      description: `Registration Fee for ${eventItem.title}`,
      image: "https://api.dicebear.com/7.x/adventurer/svg?seed=FACES",
      prefill: {
        name: session?.fullName || "",
        email: session?.email || "",
        contact: userDetail?.phoneNo || session?.phoneNo || ""
      },
      theme: {
        color: "#E99C05"
      },
      handler: async function (response: any) {
        try {
          const res = await fetch('/api/events/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              eventId: eventItem.id,
              email: session?.email,
              mode: 'pay_online'
            })
          });
          if (!res.ok) throw new Error('Failed to update registration status on server.');
          const updated = await res.json();
          setSession(updated);
          sessionStorage.setItem('faces_session', JSON.stringify(updated));
          alert(`Payment Successful! Razorpay Payment ID: ${response.razorpay_payment_id}`);
        } catch (err: any) {
          alert(err.message || 'Failed to finalize payment registration.');
        }
      }
    };

    const rzp = new (window as any).Razorpay(options);
    rzp.open();
  };

  useEffect(() => {
    const activeSession = getUserSession();
    if (!activeSession) {
      router.push('/auth');
      return;
    }

    const loadData = async () => {
      try {
        const [eventsData, usersRes] = await Promise.all([
          getEvents(),
          fetch('/api/admin/users').then(r => r.ok ? r.json() : [])
        ]);
        setEvents(eventsData || []);
        if (Array.isArray(usersRes)) {
          setAllUsers(usersRes);
          const updatedCurrent = usersRes.find((u: any) => u.email.toLowerCase() === activeSession.email.toLowerCase());
          if (updatedCurrent) {
            setSession(updatedCurrent);
            sessionStorage.setItem('faces_session', JSON.stringify(updatedCurrent));
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadData();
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

  const registeredEvents = events.filter(e => 
    session.registeredEvents?.includes(e.id) || 
    Boolean(session.registrationDetails?.[e.id])
  );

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
      <header className="sticky top-0 z-30 bg-[#07080a]/80 backdrop-blur-md px-4 py-3 sm:px-6 border-b border-zinc-900/40 relative">
        <div className="max-w-md sm:max-w-xl lg:max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            {/* Back Button Arrow */}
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
                <img 
                  src={avatarUrl || `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(session.email)}`}
                  alt="Student Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-[11px] font-black text-zinc-300 uppercase tracking-widest select-none truncate max-w-[110px] sm:max-w-[150px]">
                {session.fullName}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-md sm:max-w-xl lg:max-w-6xl mx-auto px-5 py-8 space-y-6 relative z-10">
        
        {/* Title */}
        <div className="space-y-1 pt-1 select-none">
          <h1 className="text-3xl font-black tracking-tight uppercase text-white font-fahkwang">
            My Account
          </h1>
          <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-widest leading-relaxed">
            FACES 2026 Student Panel
          </p>
        </div>

        {/* Responsive Layout Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Column: Profile Card details */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-5 sm:p-6 bg-[#111217]/40 border border-zinc-900 rounded-3xl space-y-5 shadow-2xl relative overflow-hidden backdrop-blur-md">
              
              {/* Avatar and FACES ID row */}
              <div className="flex items-center gap-4">
                <div className="relative group">
                  <div className="w-16 h-16 bg-zinc-900 rounded-full overflow-hidden flex items-center justify-center border-2 border-zinc-800 shadow-inner text-brand-gold relative">
                    {avatarUrl ? (
                      <img 
                        src={avatarUrl}
                        alt="Student Avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-6 h-6 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" />
                    )}
                  </div>
                  <button
                    onClick={() => setShowAvatarEditor(!showAvatarEditor)}
                    className="absolute inset-0 bg-black/60 rounded-full opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-200 text-[10px] font-black uppercase text-brand-gold cursor-pointer"
                  >
                    Edit
                  </button>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-black text-white uppercase tracking-wide truncate font-fahkwang">
                    {session.fullName}
                  </h3>
                </div>
              </div>

              {/* Avatar Editor Section */}
              {showAvatarEditor && (
                <div className="p-4 bg-zinc-950/80 border border-zinc-900/80 rounded-2xl space-y-3.5 shadow-inner">
                  <h4 className="text-[10px] font-black text-brand-gold uppercase tracking-widest">
                    Choose Avatar Style
                  </h4>
                  
                  {/* Presets Grid */}
                  <div className="grid grid-cols-6 gap-1.5">
                    {PRESET_AVATARS.map((avatar, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setAvatarUrl(avatar.url);
                          localStorage.setItem(`faces_avatar_${session.email}`, avatar.url);
                        }}
                        className={`w-9 h-9 rounded-full overflow-hidden border-2 bg-zinc-900 hover:scale-105 transition-all cursor-pointer ${
                          avatarUrl === avatar.url ? 'border-brand-gold' : 'border-zinc-800'
                        }`}
                        title={avatar.name}
                      >
                        <img src={avatar.url} alt={avatar.name} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  {/* Custom Seed Input */}
                  <div className="space-y-1 pt-1.5 border-t border-zinc-900/60">
                    <label className="text-[8px] text-zinc-500 font-bold uppercase tracking-wider block">
                      Or type custom name / word
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. sparky, alex"
                      className="w-full bg-[#0c0e17] border border-zinc-900 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-brand-gold transition-colors"
                      onChange={(e) => {
                        const seed = e.target.value.trim();
                        if (seed) {
                          const url = `https://api.dicebear.com/7.x/adventurer/svg?seed=${encodeURIComponent(seed)}`;
                          setAvatarUrl(url);
                          localStorage.setItem(`faces_avatar_${session.email}`, url);
                        }
                      }}
                    />
                  </div>
                </div>
              )}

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

            {/* Logout button */}
            <div className="pt-2">
              <button
                onClick={handleLogout}
                className="w-full py-4 px-4 bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 hover:from-red-900/90 hover:to-red-800/90 border border-red-800/85 hover:border-red-500/80 text-red-400 hover:text-white rounded-3xl font-black text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_4px_16px_rgba(239,68,68,0.2)] flex items-center justify-center gap-2.5 group active:scale-[0.98] cursor-pointer"
              >
                <LogOutIcon className="w-4 h-4 text-red-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                <span>Log Out Account</span>
              </button>
            </div>
          </div>

          {/* Right Column: Registered Events Card List */}
          <div className="lg:col-span-8 p-5 sm:p-6 bg-[#111217]/60 border border-zinc-800 rounded-3xl space-y-5 shadow-2xl backdrop-blur-md">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-800/80">
              <h4 className="text-xs font-black text-brand-gold uppercase tracking-widest flex items-center gap-2">
                <ShieldCheckIcon className="w-4 h-4 text-brand-gold" />
                <span>MY Registered Events</span>
              </h4>
              <span className="text-[10px] font-mono font-bold text-zinc-400">
                {registeredEvents.length} {registeredEvents.length === 1 ? 'Event' : 'Events'}
              </span>
            </div>

            {registeredEvents.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {registeredEvents.map((event) => {
                  const detail = session.registrationDetails?.[event.id];
                  const teamCode = detail?.teamCode;
                  const reqTeamSize = event.type === 'solo' ? 1 : event.type === 'duo' ? 2 : (event.maxTeamSize || 5);
                  const isPaid = detail?.paymentStatus === 'paid' || detail?.status === 'confirmed';
                  const isLeader = (detail as any)?.isLeader !== false;
                  const joinedCount = detail?.teammates ? detail.teammates.length + 1 : 1;
                  const posterUrl = getEventPoster(event.title, event.category, event.description);

                  return (
                    <div
                      key={event.id}
                      className="group rounded-3xl bg-[#0c0e17] border-2 border-zinc-800/90 hover:border-brand-gold/50 transition-all shadow-xl relative overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Poster Image Section with ambient overlay */}
                        <div className="relative h-40 w-full overflow-hidden">
                          <img 
                            src={posterUrl} 
                            alt={event.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0e17] via-[#0c0e17]/30 to-transparent" />
                          
                          {/* Floating Category/Type badge */}
                          <span className={`absolute top-4 left-4 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            event.category === 'sports'
                              ? 'bg-emerald-500/80 text-white border border-emerald-400/40 backdrop-blur-sm'
                              : 'bg-amber-500/80 text-black border border-amber-400/40 backdrop-blur-sm'
                          }`}>
                            {event.category} • {event.type === 'solo' ? 'Solo' : `${reqTeamSize} Player`}
                          </span>

                          {/* Floating Price badge */}
                          <span className="absolute top-4 right-4 bg-black/70 backdrop-blur-sm text-brand-gold px-3 py-1 rounded-xl text-xs font-black font-mono border border-zinc-800">
                            ₹{event.price || 150}
                          </span>
                        </div>

                        {/* Content Section */}
                        <div className="p-4 space-y-3.5">
                          <div className="space-y-1">
                            <h3 className="text-lg font-black text-white uppercase tracking-tight font-outfit truncate">
                              {event.title}
                            </h3>
                            <p className="text-[11px] text-zinc-400 font-medium truncate">
                              📍 {event.venue} • 🕒 {event.time}
                            </p>
                            <p className="text-[11px] text-zinc-500 font-medium">
                              📅 {event.date}
                            </p>
                          </div>

                          {/* Team Info & 5-Digit Code Banner */}
                          {detail?.teamName && (
                            <div className="bg-[#141724] border border-zinc-800/80 p-3 rounded-2xl space-y-2">
                              <div className="flex justify-between items-center text-xs">
                                <span className="text-zinc-400 font-bold uppercase text-[9px] font-mono">Team Name</span>
                                <span className="text-white font-black uppercase truncate max-w-[120px]">{detail.teamName}</span>
                              </div>

                              {teamCode && (
                                <div className="flex justify-between items-center bg-amber-500/10 border border-brand-gold/40 p-2 rounded-xl">
                                  <span className="text-[10px] text-amber-400 font-black uppercase font-mono tracking-widest">
                                    Code: <strong className="text-white text-xs tracking-widest">{teamCode}</strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      navigator.clipboard.writeText(teamCode);
                                      alert(`Team Code ${teamCode} copied to clipboard! Share with your teammates.`);
                                    }}
                                    className="px-2 py-0.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-[9px] uppercase rounded transition-colors cursor-pointer"
                                  >
                                    Copy
                                  </button>
                                </div>
                              )}
                            </div>
                          )}

                          {/* Event Detail Specs Grid */}
                          <div className="grid grid-cols-2 gap-2 text-[10px] font-mono bg-zinc-950/40 p-3 rounded-2xl border border-zinc-900/60">
                            <div className="flex flex-col gap-0.5">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Registration ID</span>
                              <span className="text-white font-bold tracking-tight select-all truncate">
                                {`REG-${event.id.toUpperCase()}-${(teamCode || session.rollNo).toUpperCase()}`}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Event Type</span>
                              <span className="text-white font-bold uppercase">{event.type}</span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-t border-zinc-900/60 pt-1.5 mt-1">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Reg Status</span>
                              <span className={`font-bold uppercase ${detail?.status === 'confirmed' ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {detail?.status === 'confirmed' ? 'Confirmed' : 'Pending'}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-t border-zinc-900/60 pt-1.5 mt-1">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Payment</span>
                              <span className={`font-bold uppercase ${isPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {isPaid ? 'Paid' : 'Unpaid'}
                              </span>
                            </div>
                          </div>

                          {/* Roster Progress Bar & Team Members Breakdown */}
                          {event.type !== 'solo' && (
                            (() => {
                              const teamMembers = allUsers.filter(u => 
                                u.registrationDetails?.[event.id]?.teamCode === teamCode
                              );
                              const leader = teamMembers.find(u => 
                                u.registrationDetails?.[event.id]?.isLeader === true
                              );
                              const totalJoined = teamMembers.length || joinedCount;

                              return (
                                <div className="pt-2 border-t border-zinc-900 space-y-2 relative z-10">
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                                      <span className="text-zinc-400 uppercase">Team Roster ({totalJoined}/{reqTeamSize})</span>
                                      <span className={totalJoined >= reqTeamSize ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
                                        {totalJoined >= reqTeamSize ? 'Ready' : `${reqTeamSize - totalJoined} Slots`}
                                      </span>
                                    </div>
                                    <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                                      <div
                                        className={`h-full transition-all duration-500 ${totalJoined >= reqTeamSize ? 'bg-emerald-400' : 'bg-amber-400'}`}
                                        style={{ width: `${Math.min(100, (totalJoined / reqTeamSize) * 100)}%` }}
                                      />
                                    </div>
                                  </div>

                                  {/* Roster Members List */}
                                  <div className="bg-[#141724]/70 border border-zinc-800/80 p-2 rounded-2xl space-y-1">
                                    {teamMembers.map((tm: any, idx: number) => {
                                      const isLeaderMember = leader ? tm.email.toLowerCase() === leader.email.toLowerCase() : tm.email.toLowerCase() === session.email.toLowerCase() && isLeader;
                                      return (
                                        <div key={idx} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-900">
                                          <div className="flex items-center gap-1.5 truncate">
                                            <span className={`w-1.5 h-1.5 rounded-full inline-block ${isLeaderMember ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                                            <span className="text-zinc-200 font-bold truncate max-w-[130px]">
                                              {tm.fullName}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-400">
                                            <span>{tm.rollNo}</span>
                                            <span>•</span>
                                            <span className="uppercase text-brand-gold font-bold">{tm.branch}</span>
                                            <span>•</span>
                                            <span className={`font-black uppercase tracking-wider ${isLeaderMember ? 'text-amber-400' : 'text-zinc-500'}`}>
                                              {isLeaderMember ? 'Leader' : 'Member'}
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                    {teamMembers.length === 0 && (
                                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-900">
                                        <div className="flex items-center gap-1.5 truncate">
                                          <span className={`w-1.5 h-1.5 rounded-full inline-block ${isLeader ? 'bg-amber-400' : 'bg-emerald-400'}`}></span>
                                          <span className="text-zinc-200 font-bold truncate max-w-[130px]">
                                            {session.fullName}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-400">
                                          <span>{session.rollNo}</span>
                                          <span>•</span>
                                          <span className="uppercase text-brand-gold font-bold">{session.branch}</span>
                                          <span>•</span>
                                          <span className={`font-black uppercase tracking-wider ${isLeader ? 'text-amber-400' : 'text-zinc-500'}`}>
                                            {isLeader ? 'Leader' : 'Member'}
                                          </span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </div>
                      </div>

                      {/* Payment Action at the bottom */}
                      <div className="p-4 pt-0">
                        <div className="pt-2 border-t border-zinc-900/50">
                          {isPaid ? (
                            <div className="space-y-2">
                              <div className="w-full py-2 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-center text-[10px] font-black uppercase tracking-widest font-mono">
                                PAID
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  const memberList = [
                                    { name: session.fullName, rollNo: session.rollNo, role: isLeader ? 'Leader' : 'Member' }
                                  ];
                                  if (detail?.teammates) {
                                    detail.teammates.forEach((tm: any) => {
                                      memberList.push({
                                        name: tm.name || tm.email || 'Teammate',
                                        rollNo: tm.rollNo || 'N/A',
                                        role: 'Member'
                                      });
                                    });
                                  }

                                  setReceiptData({
                                    userName: session.fullName,
                                    rollNo: session.rollNo,
                                    eventName: event.title,
                                    eventType: event.type === 'solo' ? 'Solo' : event.type === 'duo' ? 'Duo' : 'Team',
                                    registrationId: `REG-${event.id.toUpperCase()}-${(teamCode || session.rollNo).toUpperCase()}`,
                                    amountPaid: event.price || 150,
                                    paymentStatus: 'Paid',
                                    date: new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
                                    teamName: detail?.teamName || null,
                                    teamCode: teamCode || null,
                                    members: event.type !== 'solo' ? memberList : null
                                  });
                                  setShowReceiptModal(true);
                                }}
                                className="w-full py-2 bg-[#14151b] hover:bg-zinc-800 text-brand-gold hover:text-white border border-brand-gold/35 hover:border-brand-gold/60 rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-wider font-outfit"
                              >
                                View Receipt
                              </button>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <button
                                type="button"
                                onClick={() => handlePayNow(event, detail)}
                                className="w-full py-2.5 bg-gradient-to-r from-[#E99C05] via-[#ffb834] to-[#E99C05] hover:from-[#ffb834] hover:to-[#E99C05] text-black font-black text-[11px] uppercase tracking-wider rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer font-outfit flex items-center justify-center gap-1.5"
                              >
                                <span>Pay ₹{event.price || 150}</span>
                                <ArrowRightIcon className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-zinc-500 text-xs py-8 text-center font-semibold italic">
                No registered events yet. Go to the home page to explore and sign up!
              </div>
            )}
          </div>

        </div>

      </main>

      {/* Receipt Modal */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#0f111a] border-2 border-brand-gold/30 rounded-3xl p-6.5 text-left relative flex flex-col justify-between shadow-[0_0_30px_rgba(233,156,5,0.15)] animate-scaleUp">
            {/* Header */}
            <div className="border-b border-zinc-800 pb-4 mb-4 flex justify-between items-center">
              <div>
                <h3 className="text-lg font-black text-brand-gold uppercase tracking-wider font-outfit">
                  FACES 2026 RECEIPT
                </h3>
                <span className="text-[10px] text-zinc-500 font-mono">
                  Official Entry Pass & Invoice
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="text-zinc-400 hover:text-white p-1.5 hover:bg-zinc-900 border border-zinc-800 rounded-xl transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Receipt Details */}
            <div className="space-y-4 font-mono text-xs text-zinc-300">
              <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                <span className="text-zinc-500 uppercase">Registration ID</span>
                <span className="text-white font-bold">{receiptData.registrationId}</span>
              </div>
              {receiptData.teamName && (
                <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                  <span className="text-zinc-500 uppercase">Team Name</span>
                  <span className="text-white font-bold uppercase">{receiptData.teamName}</span>
                </div>
              )}
              {receiptData.teamCode && (
                <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                  <span className="text-zinc-500 uppercase">Team Code</span>
                  <span className="text-white font-bold font-mono tracking-widest">{receiptData.teamCode}</span>
                </div>
              )}
              {!receiptData.teamName && (
                <>
                  <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                    <span className="text-zinc-500 uppercase">Participant</span>
                    <span className="text-white font-bold">{receiptData.userName}</span>
                  </div>
                  <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                    <span className="text-zinc-500 uppercase">Roll Number</span>
                    <span className="text-white font-bold">{receiptData.rollNo}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                <span className="text-zinc-500 uppercase">Event Name</span>
                <span className="text-white font-bold uppercase">{receiptData.eventName}</span>
              </div>
              <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                <span className="text-zinc-500 uppercase">Event Type</span>
                <span className="text-white font-bold">{receiptData.eventType}</span>
              </div>
              {receiptData.members && receiptData.members.length > 0 && (
                <div className="border-b border-zinc-900/60 pb-2 space-y-1.5">
                  <span className="text-zinc-500 uppercase block mb-1">Team Roster</span>
                  <div className="bg-[#141622] rounded-xl p-3 space-y-2 border border-zinc-900">
                    {receiptData.members.map((m: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-[11px]">
                        <span className="text-white font-semibold">
                          {m.name} <span className="text-zinc-500 text-[9px]">({m.role})</span>
                        </span>
                        <span className="text-zinc-400 font-mono">{m.rollNo}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                <span className="text-zinc-500 uppercase">Payment Date</span>
                <span className="text-white font-bold">{receiptData.date}</span>
              </div>
              <div className="flex justify-between border-b border-zinc-900/60 pb-2">
                <span className="text-zinc-500 uppercase">Status</span>
                <span className="text-emerald-400 font-bold uppercase">{receiptData.paymentStatus}</span>
              </div>
              <div className="flex justify-between pt-2 text-sm font-bold border-t border-dashed border-zinc-800">
                <span className="text-brand-gold uppercase font-outfit">Total Amount Paid</span>
                <span className="text-brand-gold font-mono">₹{receiptData.amountPaid}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-3 bg-brand-gold hover:bg-[#D0A703] text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer font-outfit text-center"
              >
                Print / Download
              </button>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-350 hover:text-white border border-zinc-800 rounded-xl transition-all cursor-pointer font-outfit text-center text-xs uppercase font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
