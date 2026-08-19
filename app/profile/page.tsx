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

function getFacesId(email: string = '', rollNo: string = ''): string {
  let hash = 0;
  const str = (email + rollNo).toLowerCase();
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idValue = Math.abs(hash % 90000) + 10000;
  return `FACES-${idValue}`;
}

export default function ProfilePage() {
  const router = useRouter();
  const [session, setSession] = useState<UserSession | null>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [allUsers, setAllUsers] = useState<UserSession[]>([]);
  const [copied, setCopied] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [receiptData, setReceiptData] = useState<any>(null);
  const [receiptTheme, setReceiptTheme] = useState<'light' | 'dark' | 'system'>('system');
  const [themePreference, setThemePreference] = useState<'light' | 'dark'>('dark');
  const [showOfflineModal, setShowOfflineModal] = useState(false);
  const [offlineModalData, setOfflineModalData] = useState<any>(null);

  useEffect(() => {
    if (receiptTheme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setThemePreference(isDark ? 'dark' : 'light');

      const mediaQueryHandler = (e: MediaQueryListEvent) => {
        setThemePreference(e.matches ? 'dark' : 'light');
      };
      const mql = window.matchMedia('(prefers-color-scheme: dark)');
      mql.addEventListener('change', mediaQueryHandler);
      return () => mql.removeEventListener('change', mediaQueryHandler);
    } else {
      setThemePreference(receiptTheme);
    }
  }, [receiptTheme, showReceiptModal]);

  const [avatarUrl, setAvatarUrl] = useState<string>('');
  const [showAvatarEditor, setShowAvatarEditor] = useState(false);
  const [enableOnlinePayment, setEnableOnlinePayment] = useState(false);
  const [preRegistrationOnly, setPreRegistrationOnly] = useState(false);

  const [showEditTeamModal, setShowEditTeamModal] = useState(false);
  const [editingTeamData, setEditingTeamData] = useState<any>(null);
  const [editNewTeamName, setEditNewTeamName] = useState('');
  const [addMemberRoll, setAddMemberRoll] = useState('');
  const [addMemberSuggestions, setAddMemberSuggestions] = useState<any[]>([]);
  const [addMemberType, setAddMemberType] = useState<'main' | 'sub'>('main');
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const [teamsInfo, setTeamsInfo] = useState<Record<string, any>>({});

  // Unregister confirmation dialog state
  const [unregisterEventId, setUnregisterEventId] = useState<string | null>(null);
  const [unregisterLoading, setUnregisterLoading] = useState(false);
  const [unregisterError, setUnregisterError] = useState<string | null>(null);

  const handleUnregister = async (eventId: string) => {
    if (!session) return;
    setUnregisterLoading(true);
    setUnregisterError(null);
    try {
      const res = await fetch('/api/events/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId,
          email: session.email,
          mode: 'unregister'
        })
      });
      const text = await res.text();
      let data: any = {};
      try { data = text ? JSON.parse(text) : {}; } catch { data = { error: 'Invalid server response.' }; }
      if (!res.ok) throw new Error(data.error || 'Failed to unregister.');
      // Update local session from server response
      setSession(data);
      sessionStorage.setItem('faces_session', JSON.stringify(data));
      localStorage.setItem('faces_session', JSON.stringify(data));
      setUnregisterEventId(null);
    } catch (err: any) {
      setUnregisterError(err.message || 'Failed to unregister.');
    } finally {
      setUnregisterLoading(false);
    }
  };

  const handleMemberRollSearch = async (val: string) => {
    setAddMemberRoll(val);
    if (!val.trim() || val.length < 2) {
      setAddMemberSuggestions([]);
      return;
    }
    try {
      const isSports = editingTeamData?.event?.category === 'sports';
      const isDuo = editingTeamData?.event?.type === 'duo';
      const branchParam = (isSports && !isDuo && session?.branch) ? `&branch=${encodeURIComponent(session.branch.trim())}` : '';
      const res = await fetch(`/api/students?q=${encodeURIComponent(val.trim())}${branchParam}`);
      if (res.ok) {
        const data = await res.json();
        setAddMemberSuggestions(Array.isArray(data) ? data.slice(0, 5) : []);
      }
    } catch {
      setAddMemberSuggestions([]);
    }
  };

  useEffect(() => {
    fetch('/api/settings/payment')
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setEnableOnlinePayment(Boolean(data.enableOnlinePayment));
          setPreRegistrationOnly(Boolean(data.preRegistrationOnly));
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
        modal: {
          ondismiss: function () {
            console.log('Payment checkout closed by user. Registration remains active on account page.');
          }
        },
        handler: async function (response: any) {
          try {
            const res = await fetch('/api/events/verify-payment', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                eventId: eventItem.id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature
              })
            });
            const updated = await res.json();
            if (!res.ok) throw new Error(updated.error || 'Payment verification failed on server.');
            setSession(updated);
            sessionStorage.setItem('faces_session', JSON.stringify(updated));
            localStorage.setItem('faces_session', JSON.stringify(updated));
            alert(`Payment Verified & Confirmed! Razorpay Payment ID: ${response.razorpay_payment_id}`);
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
    setSession(activeSession);

    const loadData = async () => {
      try {
        const eventsData = await getEvents();
        setEvents(eventsData || []);

        fetch('/api/students')
          .then(r => r.ok ? r.json() : [])
          .then(data => {
            if (Array.isArray(data)) {
              setAllUsers(data as any[]);
            }
          })
          .catch(() => {});

        if (activeSession?.registeredEvents && activeSession.registeredEvents.length > 0) {
          activeSession.registeredEvents.forEach(eventId => {
            const detail = activeSession.registrationDetails?.[eventId];
            const teamCode = detail?.teamCode;
            const hasTeam = Boolean(teamCode || detail?.teamName || (Array.isArray(detail?.teammates) && detail.teammates.length > 0));

            if (hasTeam || teamCode) {
              const lookupUrl = teamCode
                ? `/api/teams/lookup?code=${teamCode}&eventId=${eventId}`
                : `/api/teams/lookup?rollNo=${encodeURIComponent(activeSession.rollNo)}&eventId=${eventId}`;

              fetch(lookupUrl)
                .then(res => res.ok ? res.json() : null)
                .then(data => {
                  if (data && !data.error && data.teamName) {
                    setTeamsInfo(prev => ({ ...prev, [eventId]: data }));
                  }
                })
                .catch(() => {});
            }
          });
        }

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

  const isDark = themePreference === 'dark';

  const userEventIds = session?.registeredEvents || [];
  const registeredDetailsList = userEventIds.map(id => {
    const ev = events.find(e => e.id === id);
    const detail = session?.registrationDetails?.[id];
    return {
      id,
      event: ev,
      detail,
      isPaid: detail?.paymentStatus === 'paid'
    };
  }).filter(item => item.event !== undefined);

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
                  <p className="text-[10px] font-bold text-brand-gold uppercase tracking-widest font-mono select-all">
                    {getFacesId(session.email, session.rollNo)}
                  </p>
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
                  <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-widest">FACES ID</span>
                  <span className="text-sm font-extrabold text-brand-gold font-mono select-all">{getFacesId(session.email, session.rollNo)}</span>
                </div>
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
              {preRegistrationOnly ? (
                <div className="bg-amber-500/5 border border-amber-500/20 p-4.5 rounded-2xl text-center">
                  <span className="text-[10px] text-brand-gold font-bold uppercase tracking-widest block font-mono mb-1.5">
                    Pre-Registration Mode Active
                  </span>
                  <p className="text-[10px] text-zinc-400 leading-normal">
                    Online payments are disabled. Registered slot entries do not require checkout.
                  </p>
                </div>
              ) : (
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
              )}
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
                  
                  const teamData = teamsInfo[event.id];
                  const leader = teamData?.members?.length > 0 ? teamData.members[0] : null;

                  const isPaid = teamData ? (teamData.paymentStatus === 'paid') : (detail?.paymentStatus === 'paid');
                  const joinedCount = detail?.teammates ? detail.teammates.length + 1 : 1;
                  const posterUrl = getEventPoster(event.title, event.category, event.description);
                  
                  // Let's accurately determine if the currentUser is the logical leader
                  const isLeader = teamData 
                    ? (teamData.members?.[0]?.rollNo === session.rollNo)
                    : (detail as any)?.isLeader !== false;

                  const maxTeamCapacity = teamData ? teamData.maxSize : reqTeamSize;
                  const currentMainCount = teamData ? teamData.members?.length : joinedCount;
                  const isMainFull = currentMainCount >= maxTeamCapacity;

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
                            {event.category} • {event.type === 'solo' ? 'Solo' : `${maxTeamCapacity} Player`}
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
                                <span className="text-zinc-500 font-bold uppercase text-[9px] font-mono tracking-wider">Team Name</span>
                                <div className="flex items-center gap-2">
                                  <span className="text-white font-black uppercase truncate max-w-[120px]">{detail.teamName}</span>
                                  {isLeader && (
                                    isPaid ? (
                                      <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 rounded text-[9px] font-black uppercase flex items-center gap-1 select-none">
                                        🔒 Locked (Paid)
                                      </span>
                                    ) : (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingTeamData({
                                            event,
                                            detail,
                                            teamCode,
                                            teamName: detail.teamName,
                                            teammates: teamData?.members?.slice(1) || detail.teammates || [], // skip leader
                                            substitutes: teamData?.substitutes || detail.substitutes || []
                                          });
                                          setShowEditTeamModal(true);
                                        }}
                                        className="px-2 py-0.5 bg-[#d97706]/10 hover:bg-[#d97706]/20 text-[#fbbf24] border border-[#d97706]/35 rounded text-[9px] font-black uppercase transition-all cursor-pointer flex items-center gap-1.5"
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"></path></svg>
                                        Manage
                                      </button>
                                    )
                                  )}
                                </div>
                              </div>

                              {teamCode && (
                                <div className="flex justify-between items-center bg-brand-gold/10 border border-brand-gold/20 p-2 rounded-xl">
                                  <span className="text-[10px] text-brand-gold font-black uppercase font-mono tracking-widest">
                                    Code: <strong className="text-white text-xs tracking-widest">{teamCode}</strong>
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      try {
                                        if (navigator.clipboard && navigator.clipboard.writeText) {
                                          navigator.clipboard.writeText(teamCode);
                                        } else {
                                          const textArea = document.createElement("textarea");
                                          textArea.value = teamCode;
                                          textArea.style.position = "fixed";
                                          document.body.appendChild(textArea);
                                          textArea.focus();
                                          textArea.select();
                                          document.execCommand('copy');
                                          document.body.removeChild(textArea);
                                        }
                                        alert(`Team Code ${teamCode} copied to clipboard! Share with your teammates.`);
                                        setCopied(true);
                                        setTimeout(() => setCopied(false), 2000);
                                      } catch (err) {
                                        console.error('Failed to copy text: ', err);
                                      }
                                    }}
                                    className="px-3 py-1 bg-brand-gold hover:bg-yellow-500 text-black font-black text-[9px] uppercase rounded-lg transition-transform hover:scale-105 active:scale-95 cursor-pointer shadow-lg shadow-brand-gold/20 flex items-center gap-1.5"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                    {copied ? 'Copied' : 'Copy'}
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
                                {`REG-${event.id.slice(0, 3).toUpperCase()}-${(teamCode || session.rollNo.slice(-4)).toUpperCase()}`}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Event Type</span>
                              <span className="text-white font-bold uppercase">{event.type}</span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-t border-zinc-900/60 pt-1.5 mt-1">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Intake</span>
                              <span className="text-emerald-400 font-bold uppercase font-mono">{currentMainCount}/{maxTeamCapacity} Registered</span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-t border-zinc-900/60 pt-1.5 mt-1">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Reg Status</span>
                              <span className={`font-bold uppercase ${isPaid || (preRegistrationOnly && isMainFull) ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {isPaid ? 'Confirmed' : (preRegistrationOnly && isMainFull ? 'Confirmed' : 'Pending')}
                              </span>
                            </div>
                            <div className="flex flex-col gap-0.5 border-t border-zinc-900/60 pt-1.5 mt-1">
                              <span className="text-zinc-500 uppercase text-[8px] font-semibold">Payment</span>
                              <span className={`font-bold uppercase ${isPaid ? 'text-emerald-400' : 'text-amber-400'}`}>
                                {isPaid ? 'Paid' : 'Unpaid'}
                              </span>
                            </div>
                          </div>

                          {/* Rush Mania Points Breakdown */}
                          {(event.id === 'rush-mania' || event.title.toLowerCase().includes('rush mania')) && (() => {
                            const subGames = [
                              { id: 'ping-pong', label: 'Ping Pong Challenge', emoji: '🏓' },
                              { id: 'can-knockdown', label: 'Can Knockdown Challenge', emoji: '🎯' },
                              { id: 'water-bottle-flip', label: 'Water Bottle Flip', emoji: '💧' },
                              { id: 'electric-buzz', label: 'Electric Buzz', emoji: '⚡' },
                              { id: 'ring-toss', label: 'Ring Toss Challenge', emoji: '⭕' },
                              { id: 'basket-toss', label: 'Basket Toss', emoji: '🏀' },
                            ];
                            const pointsObj: Record<string, number> = detail?.rushManiaPoints || {};
                            const totalFromSub = Object.values(pointsObj).reduce((sum, val) => sum + Number(val || 0), 0);
                            const totalPoints = typeof detail?.winningPoints === 'number' ? detail.winningPoints : totalFromSub;

                            return (
                              <div className="bg-gradient-to-r from-amber-500/10 via-yellow-500/5 to-amber-500/10 border border-brand-gold/30 p-3.5 rounded-2xl space-y-2.5 mt-3">
                                <div className="flex justify-between items-center">
                                  <span className="text-[10px] font-black uppercase text-brand-gold tracking-widest font-mono flex items-center gap-1.5">
                                    🏆 Rush Mania Scores
                                  </span>
                                  <span className="px-2.5 py-0.5 bg-brand-gold text-black text-xs font-black rounded-lg font-mono shadow-md">
                                    {totalPoints} PTS
                                  </span>
                                </div>
                                
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 text-[10px]">
                                  {subGames.map((game) => {
                                    const pts = pointsObj[game.id] ?? pointsObj[game.label] ?? 0;
                                    const hasPts = Number(pts) > 0;
                                    return (
                                      <div
                                        key={game.id}
                                        className={`flex justify-between items-center px-2.5 py-1.5 rounded-xl border transition-all ${
                                          hasPts
                                            ? 'bg-amber-500/20 border-brand-gold/50 shadow-[0_0_10px_rgba(233,156,5,0.15)]'
                                            : 'bg-black/40 border-zinc-800/60'
                                        }`}
                                      >
                                        <span className={`font-medium truncate max-w-[130px] flex items-center gap-1 ${hasPts ? 'text-white font-bold' : 'text-zinc-400'}`}>
                                          <span>{game.emoji}</span> {game.label}
                                        </span>
                                        <span className={`font-mono font-bold ${hasPts ? 'text-brand-gold font-black text-xs' : 'text-zinc-600'}`}>
                                          {pts} pts
                                        </span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            );
                          })()}

                          {/* Team Members Breakdown */}
                          {event.type !== 'solo' && (
                            <div className="pt-2 border-t border-zinc-900 space-y-2 relative z-10">
                              <div className="space-y-1">
                                <div className="flex justify-between items-center text-[10px] font-bold font-mono">
                                  <span className="text-zinc-500 uppercase tracking-widest">Main Squad ({currentMainCount}/{maxTeamCapacity})</span>
                                  <span className={isMainFull ? 'text-emerald-400 font-black' : 'text-amber-400 font-black'}>
                                    {isMainFull ? 'Ready' : `${maxTeamCapacity - currentMainCount} Slots Left`}
                                  </span>
                                </div>
                                <div className="w-full bg-zinc-950 h-1.5 rounded-full overflow-hidden border border-zinc-900">
                                  <div
                                    className={`h-full transition-all duration-500 ${isMainFull ? 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]' : 'bg-amber-400'}`}
                                    style={{ width: `${Math.min(100, (currentMainCount / maxTeamCapacity) * 100)}%` }}
                                  />
                                </div>
                              </div>

                              {/* Members List */}
                              <div className="bg-[#141724]/70 border border-zinc-800/80 p-2 rounded-2xl space-y-1 mt-3">
                                {teamData ? (
                                  <>
                                    {(teamData.members || []).map((tm: any, idx: number) => {
                                      const isLeaderMember = idx === 0; // first fetched member is leader
                                      return (
                                        <div key={`m-${idx}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-900 hover:border-zinc-700/50 transition-colors">
                                          <div className="flex items-center gap-1.5 truncate">
                                            <div className={`w-1.5 h-1.5 rounded-full ${isLeaderMember ? 'bg-brand-gold shadow-[0_0_5px_rgba(251,191,36,0.5)]' : 'bg-emerald-400'}`}></div>
                                            <span className="text-zinc-200 font-bold truncate max-w-[150px]">
                                              {tm.name || tm.fullName || tm.email}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-500">
                                            <span>{tm.rollNo}</span>
                                            {tm.branch && (
                                              <>
                                                <span>•</span>
                                                <span className="uppercase text-zinc-400 font-bold">{tm.branch}</span>
                                              </>
                                            )}
                                            <span>•</span>
                                            <span className={`font-black uppercase tracking-wider ${isLeaderMember ? 'text-brand-gold' : 'text-emerald-500'}`}>
                                              {isLeaderMember ? 'Leader' : 'Player'}
                                            </span>
                                          </div>
                                        </div>
                                      );
                                    })}
                                    {event.type !== 'duo' && (teamData.substitutes || []).map((sub: any, idx: number) => (
                                      <div key={`s-${idx}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-blue-950/20 px-3 py-2 rounded-xl border border-blue-900/30">
                                        <div className="flex items-center gap-1.5 truncate">
                                          <div className="w-1.5 h-1.5 rounded-full bg-blue-400 shadow-[0_0_5px_rgba(96,165,250,0.5)]"></div>
                                          <span className="text-blue-100 font-bold truncate max-w-[150px]">
                                            {sub.name || sub.fullName || sub.email}
                                          </span>
                                        </div>
                                        <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-500">
                                          <span>{sub.rollNo}</span>
                                          {sub.branch && (
                                            <>
                                              <span>•</span>
                                              <span className="uppercase text-zinc-400 font-bold">{sub.branch}</span>
                                            </>
                                          )}
                                          <span>•</span>
                                          <span className="font-black uppercase tracking-wider text-blue-400">
                                            Substitute
                                          </span>
                                        </div>
                                      </div>
                                    ))}
                                  </>
                                ) : (
                                  // Fallback to local session detail if not fetched yet
                                  <>
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-900">
                                      <div className="flex items-center gap-1.5 truncate">
                                        <div className={`w-1.5 h-1.5 rounded-full ${isLeader ? 'bg-brand-gold' : 'bg-emerald-400'}`}></div>
                                        <span className="text-zinc-200 font-bold truncate max-w-[130px]">
                                          {session.fullName}
                                        </span>
                                      </div>
                                      <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-500">
                                        <span>{session.rollNo}</span>
                                        <span>•</span>
                                        <span className="font-black uppercase tracking-wider text-zinc-500">
                                          {isLeader ? 'Leader' : 'Player'}
                                        </span>
                                      </div>
                                    </div>
                                    {Array.isArray(detail?.teammates) && detail.teammates.length > 0 && (
                                      detail.teammates.map((tm: any, idx: number) => (
                                        <div key={`tm-fallback-${idx}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[10px] bg-zinc-950/60 px-3 py-2 rounded-xl border border-zinc-900">
                                          <div className="flex items-center gap-1.5 truncate">
                                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400"></div>
                                            <span className="text-zinc-200 font-bold truncate max-w-[130px]">
                                              {tm.name || tm.fullName || tm.email || `Teammate ${idx + 1}`}
                                            </span>
                                          </div>
                                          <div className="flex items-center gap-2 font-mono text-[9px] text-zinc-500">
                                            <span>{tm.rollNo || 'N/A'}</span>
                                            <span>•</span>
                                            <span className="font-black uppercase tracking-wider text-emerald-500">
                                              Player
                                            </span>
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Payment Action at the bottom */}
                      <div className="p-4 pt-0">
                        <div className="pt-2 border-t border-zinc-900/50 space-y-2">

                          {/* ── UNREGISTER BUTTON (only shown when NOT paid) ── */}
                          {!isPaid && (
                            <button
                              type="button"
                              onClick={() => {
                                setUnregisterError(null);
                                setUnregisterEventId(event.id);
                              }}
                              className="w-full py-2 bg-red-950/40 hover:bg-red-950/70 text-red-400 hover:text-red-300 border border-red-900/50 hover:border-red-700/60 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 font-mono"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4h6v2"/></svg>
                              Cancel Registration
                            </button>
                          )}
                          {isPaid ? (
                            <div className="space-y-2">
                              <div className="w-full py-2 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-center text-[10px] font-black uppercase tracking-widest font-mono">
                                PAID (CONFIRMED)
                              </div>
                              {event.whatsappLink && (
                                <a
                                  href={event.whatsappLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 text-xs font-black uppercase tracking-wider font-outfit shadow-[0_4px_12px_rgba(16,185,129,0.3)] hover:scale-[1.02] active:scale-[0.98] text-center"
                                >
                                  💬 Join WhatsApp Group
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  let memberList: any[] = [];
                                  if (event.type !== 'solo' && teamData && teamData.members) {
                                    memberList = teamData.members.map((tm: any, idx: number) => ({
                                      name: tm.name || tm.fullName,
                                      rollNo: tm.rollNo,
                                      role: idx === 0 ? 'Leader' : 'Member' // first is leader
                                    }));
                                    if (teamData.substitutes) {
                                      teamData.substitutes.forEach((sub: any) => {
                                        memberList.push({
                                          name: sub.name || sub.fullName,
                                          rollNo: sub.rollNo,
                                          role: 'Substitute'
                                        });
                                      });
                                    }
                                  } else if (event.type !== 'solo') {
                                    // fallback if teamData didn't load yet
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
                                    registrationId: `REG-${event.id.slice(0, 3).toUpperCase()}-${(teamCode || session.rollNo.slice(-4)).toUpperCase()}`,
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
                          ) : preRegistrationOnly ? (
                            <div className="space-y-2">
                              {!isMainFull ? (
                                <div className="bg-[#141724] border border-amber-500/30 p-3 rounded-2xl space-y-1 text-center">
                                  <div className="text-[11px] font-black text-amber-400 uppercase tracking-wide flex items-center justify-center gap-1.5 font-mono">
                                    <span>Waiting for Teammates ({currentMainCount}/{maxTeamCapacity})</span>
                                  </div>
                                  <p className="text-[10px] text-zinc-400 leading-normal">
                                    Roster incomplete. Share Team Code <strong className="text-amber-300 font-mono select-all">{teamCode}</strong> with your teammates to complete your team.
                                  </p>
                                </div>
                              ) : (
                                <div className="w-full py-2.5 bg-emerald-500/20 border border-emerald-500/50 text-emerald-400 rounded-xl text-center text-[10px] font-black uppercase tracking-widest font-mono">
                                  PRE-REGISTERED (CONFIRMED)
                                </div>
                              )}
                            </div>
                          ) : !isMainFull ? (
                            <div className="bg-[#141724] border border-amber-500/30 p-3 rounded-2xl space-y-1 text-center">
                              <div className="text-[11px] font-black text-amber-400 uppercase tracking-wide flex items-center justify-center gap-1.5 font-mono">
                                <span>Waiting for Teammates ({currentMainCount}/{maxTeamCapacity})</span>
                              </div>
                              <p className="text-[10px] text-zinc-400 leading-normal">
                                Payment options unlock once all <strong className="text-white">{maxTeamCapacity}</strong> main members join using Team Code <strong className="text-amber-300 font-mono select-all">{teamCode}</strong>.
                              </p>
                            </div>
                          ) : !isLeader ? (
                            <div className="bg-[#141724]/90 border border-amber-500/20 p-4.5 rounded-2xl space-y-2 text-center">
                              <div className="text-[11px] font-black text-brand-gold uppercase tracking-widest flex items-center justify-center gap-1.5 font-mono animate-pulse">
                                <span>Pending Captain Payment</span>
                              </div>
                              <p className="text-[10px] text-zinc-450 leading-normal font-sans">
                                Team is assembled! Awaiting online checkout by the team captain <strong className="text-white">({leader?.name || leader?.fullName || 'Leader'})</strong>. Once completed, your registration is fully secured.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {enableOnlinePayment ? (
                                <>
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
                                </>
                              ) : (
                                <div className="bg-amber-500/10 border border-amber-500/35 p-4 rounded-2xl text-center space-y-2">
                                  <span className="text-[11px] font-black text-amber-400 uppercase tracking-widest block font-mono">
                                    Offline Payment Required
                                  </span>
                                  <p className="text-[10px] text-zinc-300 leading-normal font-medium">
                                    Online payment is currently disabled. Please pay <strong className="text-amber-300 font-bold">₹{event.price || 150}</strong> in cash at the registration desk (Degree Foyer, Ground Floor).
                                  </p>
                                </div>
                              )}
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

        {/* ── UNREGISTER CONFIRMATION MODAL ── */}
        {unregisterEventId && (() => {
          const confirmEvent = events.find(e => e.id === unregisterEventId);
          const confirmDetail = session?.registrationDetails?.[unregisterEventId];
          const confirmPaid = confirmDetail?.paymentStatus === 'paid';
          return (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-2xl animate-fadeIn">
              <div className="w-full max-w-sm bg-[#0a0b0f]/95 border-2 border-red-800/50 rounded-3xl p-6 space-y-5 shadow-[0_0_50px_rgba(239,68,68,0.15),0_10px_50px_rgba(0,0,0,0.85)] animate-scaleUp">
                
                {/* Icon */}
                <div className="flex flex-col items-center gap-3 text-center">
                  <div className="w-14 h-14 bg-red-950/50 border border-red-800/50 rounded-full flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-7 h-7 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white uppercase tracking-tight font-outfit">Cancel Registration?</h3>
                    <p className="text-xs text-zinc-400 font-medium mt-1 leading-relaxed">
                      Are you sure you want to cancel your registration for
                      {' '}<strong className="text-white">{confirmEvent?.title || unregisterEventId}</strong>?
                    </p>
                  </div>
                </div>

                {confirmPaid ? (
                  // Paid — block unregister
                  <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl text-center">
                    <p className="text-xs text-amber-300 font-bold leading-relaxed">
                      🔒 Your payment for this event is confirmed. Unregistration is permanently blocked to protect your booking.
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="p-3 bg-red-950/30 border border-red-900/40 rounded-2xl">
                      <p className="text-[11px] text-red-300/80 font-medium leading-relaxed text-center">
                        ⚠️ This will remove you {confirmDetail?.teamCode ? '(and delete your team if you are the leader)' : ''} from this event. You can re-register later if slots are available.
                      </p>
                    </div>

                    {unregisterError && (
                      <div className="p-3 bg-red-950/70 border border-red-800 rounded-2xl text-red-200 text-xs font-semibold text-center">
                        {unregisterError}
                      </div>
                    )}

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        disabled={unregisterLoading}
                        onClick={() => handleUnregister(unregisterEventId)}
                        className="w-full py-3.5 bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-[0_0_20px_rgba(239,68,68,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
                      >
                        {unregisterLoading ? (
                          <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin inline-block" />Cancelling...</span>
                        ) : 'Yes, Cancel My Registration'}
                      </button>
                      <button
                        type="button"
                        disabled={unregisterLoading}
                        onClick={() => { setUnregisterEventId(null); setUnregisterError(null); }}
                        className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider rounded-2xl border border-zinc-800 transition-colors cursor-pointer text-center"
                      >
                        Keep Registration
                      </button>
                    </div>
                  </>
                )}

                {confirmPaid && (
                  <button
                    type="button"
                    onClick={() => { setUnregisterEventId(null); setUnregisterError(null); }}
                    className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 font-bold text-xs uppercase tracking-wider rounded-2xl border border-zinc-800 transition-colors cursor-pointer text-center"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>
          );
        })()}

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

      {/* Dynamic Theme Choice Receipt Modal */}
      {showReceiptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md animate-fadeIn selection:bg-brand-gold selection:text-black overflow-y-auto">
          <div className={`w-full max-w-lg rounded-3xl p-6 sm:p-8 text-left relative flex flex-col justify-between tracking-normal font-sans transition-all duration-300 shadow-2xl border-4 ${
            isDark 
              ? 'bg-[#0f111a] border-amber-500/30 text-zinc-100 shadow-amber-500/5' 
              : 'bg-white border-zinc-900 text-zinc-900 shadow-black/30'
          }`}>
            
            {/* Header Section */}
            <div className={`pb-4 mb-4 border-b-2 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 ${
              isDark ? 'border-zinc-800' : 'border-zinc-900'
            }`}>
              <div>
                <span className={`text-[10px] font-black uppercase tracking-widest ${isDark ? 'text-amber-400' : 'text-zinc-600'}`}>
                  FACES 2026 INVICTUS PASS
                </span>
                <h3 className={`text-xl sm:text-2xl font-black uppercase tracking-tight font-outfit ${isDark ? 'text-white' : 'text-black'}`}>
                  Consolidated Bill
                </h3>
              </div>

              {/* Theme Switcher Toggle */}
              <div className={`flex items-center rounded-xl p-1 gap-0.5 border ${
                isDark ? 'bg-[#07080a] border-zinc-800' : 'bg-zinc-100 border-zinc-300'
              }`}>
                {(['light', 'dark', 'system'] as const).map(t => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setReceiptTheme(t)}
                    className={`text-[9px] font-black uppercase tracking-wider px-2 py-1.5 rounded-lg transition-all capitalize cursor-pointer ${
                      receiptTheme === t
                        ? (isDark 
                            ? 'bg-amber-400 text-black font-extrabold shadow' 
                            : 'bg-[#0f111a] text-white font-extrabold shadow')
                        : (isDark ? 'text-zinc-400 hover:text-white' : 'text-zinc-650 hover:text-black')
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Receipt notched divider stub */}
            <div className="relative my-1">
              <div className={`border-b-2 border-dashed ${isDark ? 'border-zinc-850' : 'border-zinc-300'}`} />
              <div className={`absolute -left-10 sm:-left-12 -top-3 h-6 w-6 rounded-full ${isDark ? 'bg-black' : 'bg-black/90'}`} />
              <div className={`absolute -right-10 sm:-right-12 -top-3 h-6 w-6 rounded-full ${isDark ? 'bg-black' : 'bg-black/90'}`} />
            </div>

            {/* Main Pass Invoice Scrollable Body */}
            <div className={`mt-3 space-y-4 max-h-[360px] overflow-y-auto pr-1 ${
              isDark ? 'scrollbar-thin scrollbar-thumb-zinc-800' : 'scrollbar-thin scrollbar-thumb-zinc-300'
            }`}>
              
              {/* Student Details Card */}
              <div className={`rounded-2xl p-4.5 border space-y-2.5 font-mono text-xs ${
                isDark ? 'bg-zinc-950/70 border-zinc-800/80 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-800'
              }`}>
                <div className="flex justify-between items-center border-b pb-1.5 border-dashed border-zinc-700/30">
                  <span className="font-outfit uppercase tracking-wider font-black opacity-70">Student Candidate</span>
                  <strong className={`font-mono text-sm ${isDark ? 'text-white' : 'text-black'}`}>{session?.fullName}</strong>
                </div>
                <div className="flex justify-between items-center border-b pb-1.5 border-dashed border-zinc-700/30">
                  <span className="font-outfit uppercase tracking-wider font-black opacity-70">FACES UID</span>
                  <strong className="font-mono text-sm text-brand-gold select-all">{session && getFacesId(session.email, session.rollNo)}</strong>
                </div>
                <div className="flex justify-between items-center border-b pb-1.5 border-dashed border-zinc-700/30">
                  <span className="font-outfit uppercase tracking-wider font-black opacity-70">Roll Number / ID</span>
                  <strong className={`font-mono text-sm ${isDark ? 'text-white' : 'text-black'}`}>{session?.rollNo}</strong>
                </div>
                <div className="flex justify-between items-center">
                  <span className="font-outfit uppercase tracking-wider font-black opacity-70">Branch Major</span>
                  <strong className={`font-mono text-sm uppercase ${isDark ? 'text-white' : 'text-black'}`}>{session?.branch || 'GENERAL'}</strong>
                </div>
              </div>

              {/* Registered Events Summary Detail */}
              <div className="space-y-3">
                <h4 className={`text-xs font-black uppercase tracking-widest font-outfit ${isDark ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  Registered Activities Details
                </h4>

                {registeredDetailsList.length === 0 ? (
                  <p className="text-xs text-zinc-500 font-mono italic">No registered events found.</p>
                ) : (
                  registeredDetailsList.map((item, idx) => {
                    const ev = item.event;
                    const detail = item.detail;
                    if (!ev) return null;
                    
                    return (
                      <div
                        key={ev.id}
                        className={`rounded-2xl border p-4.5 relative space-y-3 shadow-sm ${
                          item.isPaid
                            ? (isDark 
                                ? 'bg-emerald-950/20 border-emerald-500/20' 
                                : 'bg-emerald-50/50 border-emerald-250')
                            : (isDark 
                                ? 'bg-amber-950/20 border-amber-500/20' 
                                : 'bg-amber-50/40 border-amber-250')
                        }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h5 className={`font-black text-sm uppercase tracking-tight ${isDark ? 'text-white' : 'text-black'}`}>
                              {idx + 1}. {ev.title}
                            </h5>
                            <span className="text-[10px] font-mono tracking-widest uppercase opacity-75 font-semibold">
                              {ev.category} • {ev.type} Entry
                            </span>
                          </div>
                          <span className={`text-[10px] font-black uppercase font-mono px-2 py-0.5 rounded-full border ${
                            item.isPaid
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                          }`}>
                            {item.isPaid ? 'PAID' : 'PENDING'}
                          </span>
                        </div>

                        <div className={`grid grid-cols-2 gap-2 text-xs font-mono pt-2 border-t border-dashed ${
                          isDark ? 'border-zinc-800' : 'border-zinc-200'
                        } ${isDark ? 'text-zinc-400' : 'text-zinc-650'}`}>
                          <div>
                            <span className="block text-[10px] uppercase opacity-70">Schedule / Date</span>
                            <strong className={isDark ? 'text-zinc-200' : 'text-zinc-800'}>{ev.date || 'TBA'}</strong>
                          </div>
                          <div>
                            <span className="block text-[10px] uppercase opacity-70">Reporting Venue</span>
                            <strong className={isDark ? 'text-zinc-200' : 'text-zinc-800'}>{ev.venue || 'TBA'}</strong>
                          </div>
                          {detail?.teamName && (
                            <div className="col-span-2 mt-1">
                              <span className="block text-[10px] uppercase opacity-70">Team / Code</span>
                              <strong className={isDark ? 'text-white' : 'text-black'}>
                                {detail.teamName} {detail.teamCode ? `(Code: ${detail.teamCode})` : ''}
                              </strong>
                            </div>
                          )}
                        </div>

                        {/* WhatsApp link strictly gated behind payment confirmation */}
                        {item.isPaid && ev.whatsappLink && (
                          <div className="pt-1.5">
                            <a
                              href={ev.whatsappLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] uppercase tracking-wider px-3.5 py-2 rounded-xl transition-all cursor-pointer shadow-md hover:scale-[1.02] active:scale-[0.98]"
                            >
                              💬 Join WhatsApp Group
                            </a>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* Receipt Billing Pass invoice summary */}
              <div className={`rounded-2xl p-4.5 border space-y-3 ${
                isDark ? 'bg-zinc-950/70 border-zinc-800/80' : 'bg-zinc-50 border-zinc-200'
              }`}>
                <h4 className={`text-xs font-black uppercase tracking-widest font-outfit ${isDark ? 'text-zinc-450' : 'text-zinc-600'}`}>
                  Consolidated Bill Invoice
                </h4>
                
                <div className="space-y-1.5 font-mono text-xs">
                  {registeredDetailsList.map(item => {
                    const ev = item.event;
                    if (!ev) return null;
                    return (
                      <div key={ev.id} className="flex justify-between items-center text-zinc-450">
                        <span className="truncate max-w-[240px]">{ev.title}</span>
                        <span className={isDark ? 'text-zinc-250' : 'text-zinc-900 font-bold'}>₹{ev.price || 150}</span>
                      </div>
                    );
                  })}
                  
                  <div className={`pt-2 mt-2 border-t border-dashed ${isDark ? 'border-zinc-800' : 'border-zinc-200'}`}>
                    <div className="flex justify-between items-center text-emerald-400 font-extrabold">
                      <span>Total Paid:</span>
                      <span className={isDark ? 'text-emerald-400' : 'text-emerald-700'}>₹{totalPaid}</span>
                    </div>
                    {totalPending > 0 && (
                      <div className="flex justify-between items-center text-amber-500 font-extrabold mt-1">
                        <span>Pending Balance:</span>
                        <span>₹{totalPending}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

            </div>

            {/* Footer official stamp badge */}
            <div className={`mt-4 pt-3 border-t text-center font-mono text-[9px] uppercase tracking-widest ${
              isDark ? 'border-zinc-800 text-zinc-500' : 'border-zinc-300 text-zinc-550'
            }`}>
              ★ OFFICIAL INTEGRATED INVICTUS BILL PASS ★
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2.5 mt-5">
              <button
                type="button"
                onClick={() => {
                  window.print();
                }}
                className={`flex-1 py-3 bg-[#0d0e15] hover:bg-black text-white font-black text-xs uppercase tracking-widest rounded-2xl shadow-xl transition-all cursor-pointer text-center flex items-center justify-center gap-1.5 border-2 border-[#0d0e15] ${
                  !isDark && 'bg-zinc-900 border-zinc-900 hover:bg-black font-extrabold'
                }`}
              >
                <span>Print Receipt</span>
              </button>
              <button
                type="button"
                onClick={() => setShowReceiptModal(false)}
                className={`py-3 px-5 text-center font-outfit text-xs font-black uppercase tracking-wider rounded-2xl transition-all cursor-pointer border ${
                  isDark 
                    ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-zinc-850 hover:text-white' 
                    : 'bg-zinc-100 border-zinc-350 text-zinc-800 hover:bg-zinc-200 hover:text-zinc-950'
                }`}
              >
                Close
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

      {/* Edit Team Modal (Only accessible by Team Leader) */}
      {showEditTeamModal && editingTeamData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-[#0e1017] border border-amber-500/30 rounded-3xl p-6 w-full max-w-lg space-y-5 text-white shadow-2xl relative max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex justify-between items-center border-b border-zinc-800 pb-4">
              <div>
                <h3 className="text-lg font-black uppercase text-amber-400 font-outfit flex items-center gap-2">
                  <span>✏️</span> Manage Team Roster
                </h3>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {editingTeamData.event.title} • Code: <span className="text-amber-300 font-bold">{editingTeamData.teamCode}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowEditTeamModal(false);
                  setEditingTeamData(null);
                  setEditError(null);
                }}
                className="p-1.5 text-zinc-400 hover:text-white border border-zinc-800 rounded-xl hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Error banner */}
            {editError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs font-mono">
                ⚠️ {editError}
              </div>
            )}

            {/* Section 1: Team Name */}
            <div className="space-y-2 bg-[#141724] border border-zinc-800/80 p-4 rounded-2xl">
              <label className="text-[10px] font-black uppercase text-zinc-400 font-mono">
                Team Name
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  defaultValue={editingTeamData.teamName}
                  onChange={(e) => setEditNewTeamName(e.target.value)}
                  placeholder="Enter new team name"
                  className="flex-1 bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={editSubmitting}
                  onClick={async () => {
                    if (!editNewTeamName.trim()) return;
                    setEditSubmitting(true);
                    setEditError(null);
                    try {
                      const res = await fetch('/api/teams/edit', {
                        method: 'POST',
                        credentials: 'include',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          teamCode: editingTeamData.teamCode,
                          eventId: editingTeamData.event.id,
                          action: 'rename',
                          newTeamName: editNewTeamName
                        })
                      });
                      const data = await res.json();
                      if (!res.ok) throw new Error(data.error || 'Failed to rename team.');
                      alert('Team name updated!');
                      window.location.reload();
                    } catch (err: any) {
                      setEditError(err.message);
                    } finally {
                      setEditSubmitting(false);
                    }
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-black text-xs uppercase rounded-xl transition-all cursor-pointer disabled:opacity-50"
                >
                  Save
                </button>
              </div>
            </div>

            {/* Section 2: Add Player */}
            <div className="space-y-3 bg-[#141724] border border-zinc-800/80 p-4 rounded-2xl">
              <h4 className="text-xs font-black uppercase text-amber-400 font-outfit">
                ➕ Add Player to Team
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="relative sm:col-span-2">
                  <input
                    type="text"
                    value={addMemberRoll}
                    onChange={(e) => handleMemberRollSearch(e.target.value)}
                    placeholder="Search Student Name or Roll No..."
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-3 py-2 text-xs text-white focus:border-amber-400 focus:outline-none uppercase font-mono"
                  />
                  {addMemberSuggestions.length > 0 && (
                    <div className="absolute z-50 left-0 right-0 top-full mt-1 bg-[#141724] border border-amber-500/40 rounded-xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto font-mono text-xs">
                      {addMemberSuggestions.map((stu, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setAddMemberRoll(stu.rollNo);
                            setAddMemberSuggestions([]);
                          }}
                          className="w-full text-left px-3 py-2 hover:bg-amber-500/20 text-white flex justify-between items-center border-b border-zinc-800/60 last:border-none cursor-pointer transition-colors"
                        >
                          <div>
                            <div className="font-bold text-amber-300">{stu.fullName}</div>
                            <div className="text-[10px] text-zinc-400">{stu.rollNo} • <span className="uppercase text-brand-gold">{stu.branch}</span></div>
                          </div>
                          <span className="text-[9px] bg-amber-500/20 text-amber-300 border border-amber-500/30 px-1.5 py-0.5 rounded uppercase font-bold">Select</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {editingTeamData?.event?.type !== 'duo' ? (
                  <select
                    value={addMemberType}
                    onChange={(e) => setAddMemberType(e.target.value as any)}
                    className="bg-zinc-950 border border-zinc-800 rounded-xl px-2 py-2 text-xs text-white focus:border-amber-400 focus:outline-none font-mono"
                  >
                    <option value="main">Main Player</option>
                    <option value="sub">Substitute</option>
                  </select>
                ) : (
                  <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl px-3 py-2 text-[10px] font-mono text-zinc-400 flex items-center justify-center font-bold uppercase">
                    Main Player (Duo)
                  </div>
                )}
              </div>
              <button
                type="button"
                disabled={editSubmitting || !addMemberRoll.trim()}
                onClick={async () => {
                  setEditSubmitting(true);
                  setEditError(null);
                  try {
                    const isDuo = editingTeamData?.event?.type === 'duo';
                    const res = await fetch('/api/teams/edit', {
                      method: 'POST',
                      credentials: 'include',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        teamCode: editingTeamData.teamCode,
                        eventId: editingTeamData.event.id,
                        action: 'add',
                        player: { rollNo: addMemberRoll.trim() },
                        isSubstitute: isDuo ? false : addMemberType === 'sub'
                      })
                    });
                    const data = await res.json();
                    if (!res.ok) throw new Error(data.error || 'Failed to add player.');
                    setAddMemberRoll('');
                    setAddMemberSuggestions([]);
                    alert(data.message || 'Player added! They can now see the team on their account.');
                    window.location.reload();
                  } catch (err: any) {
                    setEditError(err.message);
                  } finally {
                    setEditSubmitting(false);
                  }
                }}
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-black font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer disabled:opacity-50 font-outfit"
              >
                {editSubmitting ? 'Processing...' : 'Add Player'}
              </button>
            </div>

            {/* Section 3: Current Roster Breakdown & Removal */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-black uppercase text-zinc-400 font-mono tracking-wider">
                Current Team Roster & Substitutes
              </h4>
              
              {/* Leader */}
              <div className="flex items-center justify-between p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl text-xs">
                <div>
                  <div className="font-bold text-white">{session.fullName} (Leader)</div>
                  <div className="text-[10px] text-amber-400 font-mono">{session.rollNo} • {session.branch}</div>
                </div>
                <span className="text-[9px] font-black text-amber-400 uppercase bg-amber-500/20 px-2 py-0.5 rounded border border-amber-500/40">
                  Team Leader
                </span>
              </div>

              {/* Main Players */}
              {(editingTeamData.teammates || []).map((m: any, idx: number) => (
                <div key={`tm-${idx}`} className="flex items-center justify-between p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl text-xs">
                  <div>
                    <div className="font-bold text-white">{m.name || m.fullName || m.email}</div>
                    <div className="text-[10px] text-zinc-400 font-mono">{m.rollNo || 'N/A'}</div>
                  </div>
                  <button
                    type="button"
                    disabled={editSubmitting}
                    onClick={async () => {
                      if (!confirm(`Remove ${m.name || m.rollNo} from team?`)) return;
                      setEditSubmitting(true);
                      setEditError(null);
                      try {
                        const res = await fetch('/api/teams/edit', {
                          method: 'POST',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            teamCode: editingTeamData.teamCode,
                            eventId: editingTeamData.event.id,
                            action: 'remove',
                            player: { rollNo: m.rollNo }
                          })
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data.error || 'Failed to remove player.');
                        alert('Player removed!');
                        window.location.reload();
                      } catch (err: any) {
                        setEditError(err.message);
                      } finally {
                        setEditSubmitting(false);
                      }
                    }}
                    className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 border border-rose-500/40 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}

              {/* Substitutes */}
              {editingTeamData?.event?.type !== 'duo' && (editingTeamData.substitutes || []).map((sub: any, idx: number) => (
                <div key={`sub-${idx}`} className="flex items-center justify-between p-3 bg-blue-950/30 border border-blue-500/30 rounded-xl text-xs">
                  <div>
                    <div className="font-bold text-blue-200">{sub.name || sub.fullName || sub.email}</div>
                    <div className="text-[10px] text-blue-400 font-mono">{sub.rollNo || 'N/A'} • Substitute</div>
                  </div>
                  <button
                    type="button"
                    disabled={editSubmitting}
                    onClick={async () => {
                      if (!confirm(`Remove substitute ${sub.name || sub.rollNo} from team?`)) return;
                      setEditSubmitting(true);
                      setEditError(null);
                      try {
                        const res = await fetch('/api/teams/edit', {
                          method: 'POST',
                          credentials: 'include',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            teamCode: editingTeamData.teamCode,
                            eventId: editingTeamData.event.id,
                            action: 'remove',
                            player: { rollNo: sub.rollNo }
                          })
                        });
                        const data = await res.json();
                        if (!res.ok) throw new Error(data.error || 'Failed to remove substitute.');
                        alert('Substitute removed!');
                        window.location.reload();
                      } catch (err: any) {
                        setEditError(err.message);
                      } finally {
                        setEditSubmitting(false);
                      }
                    }}
                    className="px-2.5 py-1 bg-rose-500/20 hover:bg-rose-500/40 text-rose-400 border border-rose-500/40 rounded-lg text-[10px] font-bold uppercase transition-all cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
