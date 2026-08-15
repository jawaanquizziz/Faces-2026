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
import { UserIcon, LogOutIcon, ArrowRightIcon, ShieldCheckIcon, CreditCardIcon } from '../components/Icons';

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

function getDisplayPassword(session: UserSession): string {
  if (session.plainPassword) {
    return session.plainPassword;
  }
  if (session.password && !session.password.startsWith('$scrypt$') && !session.password.startsWith('$2')) {
    return session.password;
  }
  const letter = (session.fullName || '').replace(/[^a-zA-Z]/g, '').slice(0, 1).toUpperCase() || 'F';
  const digits = (session.rollNo || '').replace(/[^0-9]/g, '').slice(-3) || '123';
  const paddedDigits = (digits + '123').slice(0, 3);
  return `${letter}${paddedDigits}!`;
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
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [offlineModalData, setOfflineModalData] = useState<any>(null);

  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [showAvatarEditor, setShowAvatarEditor] = useState(false);
  const [enableOnlinePayment, setEnableOnlinePayment] = useState(false);

  useEffect(() => {
    fetch('/api/settings/payment')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setEnableOnlinePayment(Boolean(data.enableOnlinePayment));
        }
      })
      .catch(() => {});
  }, []);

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
    try {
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

      // Create Order via server API
      const orderRes = await fetch('/api/events/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: eventItem.id })
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        alert(orderData.error || "Failed to initialize payment order.");
        return;
      }

      const options: any = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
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
                mode: 'pay_online',
                paymentId: response.razorpay_payment_id,
                orderId: response.razorpay_order_id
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

      if (orderData.orderId) {
        options.order_id = orderData.orderId;
      }

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (err: any) {
      alert(err.message || "Failed to open Razorpay gateway.");
    }
  };

  useEffect(() => {
    const activeSession = getUserSession();
    if (!activeSession) {
      router.push('/auth');
      return;
    }

    const loadData = async () => {
      try {
        const eventsData = await getEvents();
        setEvents(eventsData || []);

        if (activeSession?.rollNo) {
          fetch(`/api/profile?rollNo=${encodeURIComponent(activeSession.rollNo)}`)
            .then(r => r.ok ? r.json() : null)
            .then(data => {
              if (data?.success && data?.profile) {
                setSession(data.profile);
                sessionStorage.setItem('faces_session', JSON.stringify(data.profile));
              }
            })
            .catch(() => {});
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
    (session.registeredEvents || []).includes(e.id) || 
    Boolean(session.registrationDetails?.[e.id])
  );

  const totalCost = registeredEvents.reduce((sum, e) => sum + (e.price ?? 150), 0);
  const totalPaid = registeredEvents.reduce((sum, e) => {
    const detail = session.registrationDetails?.[e.id];
    return sum + (detail?.paymentStatus === 'paid' ? (e.price ?? 150) : 0);
  }, 0);
  const totalPending = totalCost - totalPaid;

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
                  <div className="w-16 h-16 bg-zinc-900 rounded-full overflow-hidden flex items-center justify-center border-2 border-brand-gold shadow-inner text-brand-gold relative">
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
                      {getDisplayPassword(session)}
                    </span>
                    <button
                      onClick={() => handleCopyPassword(getDisplayPassword(session))}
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

            {/* Financial Calculator Summary Card */}
            <div className="p-5 sm:p-6 bg-[#111217]/40 border border-zinc-900 rounded-3xl space-y-4 shadow-2xl backdrop-blur-md relative overflow-hidden">
              <div className="absolute -right-12 -top-12 w-24 h-24 bg-brand-gold/10 rounded-full blur-2xl pointer-events-none" />
              <div className="flex items-center gap-2 border-b border-zinc-900/60 pb-3">
                <CreditCardIcon className="w-4.5 h-4.5 text-brand-gold shrink-0" />
                <h4 className="text-xs font-black text-brand-gold uppercase tracking-widest">
                  Payment Fee Summary
                </h4>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div className="bg-zinc-950/60 border border-zinc-900/80 p-3 rounded-2xl text-center space-y-1.5 flex flex-col justify-between">
                  <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block leading-tight">Total</span>
                  <span className="text-sm sm:text-base font-black text-white font-mono block">₹{totalCost}</span>
                </div>
                <div className="bg-emerald-500/5 border border-emerald-950/30 p-3 rounded-2xl text-center space-y-1.5 flex flex-col justify-between">
                  <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider block leading-tight">Paid</span>
                  <span className="text-sm sm:text-base font-black text-emerald-400 font-mono block">₹{totalPaid}</span>
                </div>
                <div className="bg-amber-500/5 border border-amber-950/30 p-3 rounded-2xl text-center space-y-1.5 flex flex-col justify-between">
                  <span className="text-[9px] text-brand-gold font-bold uppercase tracking-wider block leading-tight">Pending</span>
                  <span className="text-sm sm:text-base font-black text-brand-gold font-mono block">₹{totalPending}</span>
                </div>
              </div>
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
                  const isPaid = detail?.paymentStatus === 'paid';
                  const isLeader = (detail as any)?.isLeader !== false;
                  const joinedCount = detail?.teammates ? detail.teammates.length + 1 : 1;
                  const posterUrl = getEventPoster(event.title, event.category, event.description);

                  const teamMembers = teamCode 
                    ? allUsers.filter(u => u.registrationDetails?.[event.id]?.teamCode === teamCode)
                    : [];
                  const leader = teamMembers.find(u => u.registrationDetails?.[event.id]?.isLeader === true);
                  const totalJoined = event.type === 'solo' ? 1 : (teamMembers.length || joinedCount);
                  const isTeamComplete = event.type === 'solo' || totalJoined >= reqTeamSize;

                  return (
                    <div
                      key={event.id}
                      className="group rounded-3xl bg-[#0c0e17] border-2 border-zinc-800/90 hover:border-brand-gold/50 transition-all shadow-xl relative overflow-hidden flex flex-col justify-between"
                    >
                      <div>
                        {/* Clean Header Bar without stock image */}
                        <div className="p-4.5 pb-2 flex items-center justify-between">
                          <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${
                            event.category === 'sports'
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}>
                            {event.category} • {event.type === 'solo' ? 'Solo' : `${reqTeamSize} Player`}
                          </span>

                          <span className="bg-black/70 text-brand-gold px-3 py-1 rounded-xl text-xs font-black font-mono border border-zinc-800">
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
                              {event.venue} • {event.time}
                            </p>
                            <p className="text-[11px] text-zinc-500 font-medium">
                              {event.date}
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
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Intake</span>
                              <span className="text-emerald-400 font-bold uppercase font-mono">1/1 Registered</span>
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
                            <div className="pt-2 border-t border-zinc-900 space-y-2 relative z-10">
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                                  <span className="text-zinc-400 uppercase">Team Roster ({totalJoined}/{reqTeamSize})</span>
                                  <span className={isTeamComplete ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
                                    {isTeamComplete ? 'Ready' : `${reqTeamSize - totalJoined} Slots Left`}
                                  </span>
                                </div>
                                <div className="w-full bg-zinc-900 h-1.5 rounded-full overflow-hidden border border-zinc-800">
                                  <div
                                    className={`h-full transition-all duration-500 ${isTeamComplete ? 'bg-emerald-400' : 'bg-amber-400'}`}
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
                          )}
                        </div>
                      </div>

                      {/* Payment Action at the bottom */}
                      <div className="p-4 pt-0">
                        <div className="pt-2 border-t border-zinc-900/50">
                          {isPaid ? (
                            <div className="space-y-2">
                              <div className="w-full py-2 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-center text-[10px] font-black uppercase tracking-widest font-mono">
                                PAID (CONFIRMED)
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  let memberList: any[] = [];
                                  if (event.type !== 'solo' && teamMembers.length > 0) {
                                    memberList = teamMembers.map(tm => ({
                                      name: tm.fullName,
                                      rollNo: tm.rollNo,
                                      role: tm.registrationDetails?.[event.id]?.isLeader ? 'Leader' : 'Member'
                                    }));
                                  } else {
                                    memberList = [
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
                                  }

                                  setReceiptData({
                                    userName: session.fullName,
                                    rollNo: session.rollNo,
                                    eventName: event.title,
                                    eventType: event.type === 'solo' ? 'Solo' : event.type === 'duo' ? 'Duo' : 'Team',
                                    registrationId: `REG-${event.id.toUpperCase()}-${(teamCode || session.rollNo).toUpperCase()}`,
                                    paymentId: detail?.paymentId || (teamCode ? `RZP-TEAM-${teamCode}` : `RZP-ONLINE-${session.rollNo}`),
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
                          ) : !isTeamComplete ? (
                            <div className="bg-[#141724] border border-amber-500/30 p-3 rounded-2xl space-y-1 text-center">
                              <div className="text-[11px] font-black text-amber-400 uppercase tracking-wide flex items-center justify-center gap-1.5 font-mono">
                                <span>Waiting for Teammates ({totalJoined}/{reqTeamSize})</span>
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-normal">
                                Payment options unlock once all <strong className="text-white">{reqTeamSize}</strong> members join using Team Code <strong className="text-amber-300 font-mono select-all">{teamCode}</strong>.
                              </p>
                            </div>
                          ) : !isLeader ? (
                            <div className="bg-[#141724]/90 border border-amber-500/20 p-4.5 rounded-2xl space-y-2 text-center">
                              <div className="text-[11px] font-black text-brand-gold uppercase tracking-widest flex items-center justify-center gap-1.5 font-mono animate-pulse">
                                <span>Pending Captain Payment</span>
                              </div>
                              <p className="text-[10px] text-zinc-450 leading-normal font-sans">
                                Team is assembled! Awaiting online checkout by the team captain <strong className="text-white">({leader?.fullName || 'Leader'})</strong>. Once completed, your registration is fully secured.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider font-mono">
                                <span className="text-emerald-400">{event.type === 'solo' ? 'Ready to Pay' : 'Team Complete'}</span>
                                <span className="text-amber-400">Secure Online Payment</span>
                              </div>
                              <button
                                type="button"
                                onClick={() => handlePayNow(event, detail)}
                                className="w-full py-3.5 px-4 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-black font-black text-xs uppercase tracking-widest rounded-xl shadow-[0_0_20px_rgba(233,156,5,0.35)] hover:shadow-[0_0_30px_rgba(233,156,5,0.5)] active:scale-95 transition-all cursor-pointer font-outfit flex items-center justify-center gap-2"
                              >
                                <CreditCardIcon className="w-4 h-4 text-black" />
                                <span>Click to Pay</span>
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

        {/* Relocated Logout button */}
        <div className="pt-8 pb-4 flex justify-center">
          <button
            onClick={handleLogout}
            className="w-full max-w-sm py-4 px-6 bg-gradient-to-r from-red-950/80 via-red-900/60 to-red-950/80 hover:from-red-900/80 hover:to-red-800/80 border border-red-900/40 hover:border-red-500/50 text-red-400 hover:text-white rounded-3xl font-black text-xs tracking-widest uppercase transition-all duration-200 shadow-[0_4px_16px_rgba(0,0,0,0.4)] flex items-center justify-center gap-2.5 group active:scale-[0.98] cursor-pointer"
          >
            <LogOutIcon className="w-4 h-4 text-red-400 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
            <span>Log Out Account</span>
          </button>
        </div>

      </main>

      {/* Clean Physical Paper Ticket Invoice Receipt Modal */}
      {showReceiptModal && receiptData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md animate-fadeIn selection:bg-amber-400 selection:text-black">
          <div className="w-full max-w-md bg-white border-4 border-zinc-900 rounded-3xl p-6 sm:p-8 text-left relative flex flex-col justify-between shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] animate-scaleUp text-zinc-900">
            
            {/* Top Paper Header Bar */}
            <div className="pb-4 mb-3 border-b-2 border-zinc-900 flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-amber-400 border-2 border-zinc-900 flex items-center justify-center text-[10px] font-black tracking-wider shadow-md shrink-0">
                  PASS
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-zinc-600 uppercase tracking-widest font-outfit">
                      INVICTUS FESTIVAL PASS
                    </span>
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-400 text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-full">
                      ✓ PAID & VERIFIED
                    </span>
                  </div>
                  <h3 className="text-xl font-black text-black uppercase tracking-tight font-outfit mt-0.5">
                    FACES 2026 INVICTUS RECEIPT
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="text-zinc-500 hover:text-black p-2 hover:bg-zinc-100 border border-zinc-300 rounded-xl transition-colors cursor-pointer"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Real Ticket Stub Notch Divider */}
            <div className="relative border-b-2 border-dashed border-zinc-400 my-2">
              <div className="absolute -left-10 -top-3 h-6 w-6 rounded-full bg-black" />
              <div className="absolute -right-10 -top-3 h-6 w-6 rounded-full bg-black" />
            </div>

            {/* Clean Paper Receipt Body - Large High-Visibility Typography */}
            <div className="bg-zinc-50 border-2 border-zinc-200 rounded-2xl p-5 space-y-3.5 font-mono text-sm text-zinc-900 shadow-inner">

              {receiptData.teamName ? (
                <>
                  <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                    <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Team Name</span>
                    <span className="text-base sm:text-lg font-black uppercase text-black">{receiptData.teamName}</span>
                  </div>
                  {receiptData.teamCode && (
                    <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                      <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Team Code</span>
                      <span className="text-base font-black tracking-widest text-black bg-amber-200 px-3 py-1 rounded-xl border border-zinc-900 font-mono">{receiptData.teamCode}</span>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                    <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Participant</span>
                    <span className="text-base sm:text-lg font-black uppercase text-black">{receiptData.userName}</span>
                  </div>
                  <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                    <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Roll Number</span>
                    <span className="text-base font-black text-black font-mono">{receiptData.rollNo}</span>
                  </div>
                </>
              )}

              <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Event Name</span>
                <span className="text-base sm:text-lg font-black uppercase text-black">{receiptData.eventName}</span>
              </div>

              <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Event Format</span>
                <span className="text-xs sm:text-sm font-black text-zinc-900 bg-zinc-200 px-3 py-1 rounded-xl border border-zinc-400 tracking-wider">{receiptData.eventType.toUpperCase()}</span>
              </div>

              {receiptData.members && receiptData.members.length > 0 && (
                <div className="border-b border-zinc-300 pb-3 space-y-2">
                  <span className="text-xs font-black uppercase text-zinc-700 font-outfit tracking-wider block">Team Playing Roster</span>
                  <div className="bg-white rounded-2xl p-3.5 space-y-2 border-2 border-zinc-300">
                    {receiptData.members.map((m: any, idx: number) => (
                      <div key={idx} className="flex justify-between text-xs sm:text-sm items-center">
                        <span className="text-black font-black">
                          Player {idx + 1}: {m.name} <span className="text-zinc-600 text-xs font-medium">({m.role})</span>
                        </span>
                        <span className="text-zinc-900 font-mono font-bold text-xs">{m.rollNo}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Payment / Txn ID</span>
                <span className="text-xs sm:text-sm font-bold text-zinc-900 bg-amber-100/90 text-amber-900 px-3 py-1 rounded-xl border border-amber-400 font-mono tracking-wider select-all">
                  {receiptData.paymentId || `pay_${receiptData.registrationId}`}
                </span>
              </div>

              <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Payment Date</span>
                <span className="text-sm sm:text-base font-black text-black">{receiptData.date}</span>
              </div>

              <div className="flex justify-between items-center border-b border-zinc-300 pb-2.5">
                <span className="text-xs font-black uppercase text-zinc-600 font-outfit tracking-wider">Payment Status</span>
                <span className="text-xs sm:text-sm font-black uppercase bg-emerald-100 text-emerald-900 px-3 py-1.5 rounded-xl border-2 border-emerald-500 shadow-sm">
                  ✓ {receiptData.paymentStatus}
                </span>
              </div>

              {/* Total Paid Prominent High-Contrast Box */}
              <div className="flex justify-between items-center pt-3 text-base font-black border-t-2 border-dashed border-zinc-400">
                <span className="text-zinc-800 uppercase font-outfit text-xs sm:text-sm tracking-widest">TOTAL AMOUNT PAID</span>
                <span className="text-3xl sm:text-4xl font-black text-black font-mono bg-amber-300 px-4 py-1.5 rounded-2xl border-2 border-zinc-900 shadow-md">
                  ₹{receiptData.amountPaid}
                </span>
              </div>
            </div>

            {/* Official Stamp Security Badge */}
            <div className="pt-3 pb-1 flex items-center justify-center gap-2 text-zinc-700 font-mono text-[11px] uppercase font-black tracking-widest">
              <span>★ OFFICIAL FACES 2026 RECEIPT ★</span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-3.5 bg-zinc-900 hover:bg-black text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl transition-all cursor-pointer font-outfit text-center flex items-center justify-center gap-2 active:scale-95 border-2 border-zinc-900"
              >
                <span>PRINT / DOWNLOAD RECEIPT</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className="py-3.5 px-5 bg-zinc-200 hover:bg-zinc-300 text-zinc-900 border-2 border-zinc-400 rounded-2xl transition-all cursor-pointer font-outfit text-center text-xs uppercase font-black active:scale-95"
              >
                CLOSE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Offline Desk Payment Modal */}
      {showOfflineModal && offlineModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md bg-[#0f111a] border-2 border-cyan-500/40 rounded-3xl p-6 text-left relative flex flex-col justify-between shadow-[0_0_30px_rgba(6,182,212,0.15)] animate-scaleUp space-y-5">
            {/* Modal Header */}
            <div className="border-b border-zinc-800 pb-3 flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold text-[10px] uppercase font-mono shrink-0">
                  Desk
                </div>
                <div>
                  <h3 className="text-base font-black text-cyan-400 uppercase tracking-wider font-outfit">
                    Offline Desk Payment
                  </h3>
                  <span className="text-[10px] text-zinc-400 font-mono">
                    FACES 2026 Registration Desk Guide
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowOfflineModal(false)}
                className="text-zinc-400 hover:text-white p-1.5 hover:bg-zinc-900 border border-zinc-800 rounded-xl transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Info Card Body */}
            <div className="bg-[#141724] border border-zinc-800 rounded-2xl p-4 space-y-3">
              <div className="p-3 bg-cyan-950/40 border border-cyan-500/30 rounded-xl text-[11px] text-cyan-200 leading-relaxed font-medium">
                <strong className="text-white">Head to the Campus Registration Desk</strong> to pay cash and finalize your registration confirmation.
              </div>

              <div className="space-y-2 text-xs font-mono text-zinc-300">
                <div className="flex justify-between border-b border-zinc-900/80 pb-2">
                  <span className="text-zinc-500 uppercase text-[10px]">Event Name</span>
                  <span className="text-white font-bold uppercase">{offlineModalData.eventName}</span>
                </div>
                {offlineModalData.teamName && (
                  <div className="flex justify-between border-b border-zinc-900/80 pb-2">
                    <span className="text-zinc-500 uppercase text-[10px]">Team Name</span>
                    <span className="text-white font-bold uppercase">{offlineModalData.teamName}</span>
                  </div>
                )}
                {offlineModalData.teamCode && (
                  <div className="flex justify-between border-b border-zinc-900/80 pb-2">
                    <span className="text-zinc-500 uppercase text-[10px]">Team Code</span>
                    <span className="text-amber-400 font-bold font-mono tracking-wider">{offlineModalData.teamCode}</span>
                  </div>
                )}
                <div className="flex justify-between border-b border-zinc-900/80 pb-2">
                  <span className="text-zinc-500 uppercase text-[10px]">Your Roll No</span>
                  <span className="text-white font-bold">{offlineModalData.rollNo}</span>
                </div>
                <div className="flex justify-between pt-1">
                  <span className="text-zinc-400 uppercase text-[10px]">Amount Payable</span>
                  <span className="text-brand-gold font-bold text-sm">₹{offlineModalData.price}</span>
                </div>
              </div>
            </div>

            {/* Steps List */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">
                What to do next:
              </h4>
              <ol className="list-decimal pl-5 text-[11px] text-zinc-400 space-y-1.5 leading-relaxed">
                <li>Visit the <strong className="text-white">FACES 2026 Offline Registration Desk</strong> at the main campus quadrangle.</li>
                <li>Give the volunteer your Roll No (<strong className="text-white font-mono">{offlineModalData.rollNo}</strong>) and Event details.</li>
                <li>Pay <strong className="text-brand-gold font-mono font-bold">₹{offlineModalData.price}</strong> in cash to get your status updated to <strong className="text-emerald-400">Paid (Confirmed)</strong>.</li>
              </ol>
            </div>

            {/* Modal Action Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowOfflineModal(false)}
                className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer font-outfit shadow-lg text-center"
              >
                Got It, I'll Visit the Desk
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
