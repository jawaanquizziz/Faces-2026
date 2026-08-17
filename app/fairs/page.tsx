'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface UserStudent {
  fullName: string;
  rollNo: string;
  branch: string;
  email: string;
  phoneNo: string;
  registrationDetails?: Record<string, any>;
}

interface EnrichedEvent {
  id: string;
  title: string;
  category: string;
  day: number;
  date: string;
  time: string;
  venue: string;
  type: string;
  price: number;
  paymentStatus: string;
  winningPoints: number;
  gamePlays: number;
}

export default function FairsPage() {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  // Search state
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);

  // Loaded student & events
  const [student, setStudent] = useState<UserStudent | null>(null);
  const [events, setEvents] = useState<EnrichedEvent[]>([]);

  // Statistics
  const [stats, setStats] = useState({
    totalRushManiaPlays: 0,
    totalCashCollected: 0,
    totalPointsAwarded: 0,
    totalParticipants: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

  // Points input per event
  const [pointsInputMap, setPointsInputMap] = useState<Record<string, string>>({});
  const [savingPointsMap, setSavingPointsMap] = useState<Record<string, boolean>>({});

  // Ticket issuing
  const [issuingTicket, setIssuingTicket] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // 1. Authenticate Guard
  useEffect(() => {
    const isFairs = sessionStorage.getItem('faces_fairs') === 'true';
    const isAdmin = sessionStorage.getItem('faces_admin') === 'true';

    if (!isFairs && !isAdmin) {
      router.push('/auth');
    } else {
      setIsAuthenticated(true);
      void fetchStats();
    }
  }, [router]);

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchStats = async () => {
    try {
      setLoadingStats(true);
      const res = await fetch('/api/fairs/stats');
      const data = await res.json();
      if (res.ok && data.success) {
        setStats({
          totalRushManiaPlays: data.totalRushManiaPlays || 0,
          totalCashCollected: data.totalCashCollected || 0,
          totalPointsAwarded: data.totalPointsAwarded || 0,
          totalParticipants: data.totalParticipants || 0,
        });
      }
    } catch {
      // Ignore background stats error
    } finally {
      setLoadingStats(false);
    }
  };

  const handleSearch = async (e?: React.FormEvent, overrideQuery?: string) => {
    if (e) e.preventDefault();
    const queryToUse = (overrideQuery ?? searchQuery).trim();
    if (!queryToUse) return;

    setSearching(true);
    setSuggestions([]);
    setStudent(null);
    setEvents([]);

    try {
      const res = await fetch(`/api/fairs/student?query=${encodeURIComponent(queryToUse)}`);
      const data = await res.json();

      if (!res.ok) {
        showToast('error', data.error || 'Student not found.');
        return;
      }

      if (data.suggestions) {
        setSuggestions(data.suggestions);
      } else if (data.user) {
        setStudent(data.user);
        setEvents(data.events || []);

        // Initialize points inputs
        const pMap: Record<string, string> = {};
        (data.events || []).forEach((ev: EnrichedEvent) => {
          pMap[ev.id] = String(ev.winningPoints || 0);
        });
        setPointsInputMap(pMap);
      }
    } catch (err: any) {
      showToast('error', err.message || 'Search failed.');
    } finally {
      setSearching(false);
    }
  };

  const handleIssuePass = async (count: number = 1) => {
    if (!student) return;
    setIssuingTicket(true);

    try {
      const res = await fetch('/api/fairs/mark-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNo: student.rollNo,
          eventId: 'rush-mania-day1',
          count,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', data.message);
        // Refresh loaded student & global stats
        await handleSearch(undefined, student.rollNo);
        await fetchStats();
      } else {
        showToast('error', data.error || 'Failed to issue game pass.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Transaction failed.');
    } finally {
      setIssuingTicket(false);
    }
  };

  const handleSavePoints = async (eventId: string) => {
    if (!student) return;
    const pts = pointsInputMap[eventId];
    if (pts === undefined || isNaN(Number(pts))) {
      showToast('error', 'Please enter a valid numeric points value.');
      return;
    }

    setSavingPointsMap((prev) => ({ ...prev, [eventId]: true }));

    try {
      const res = await fetch('/api/fairs/assign-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNo: student.rollNo,
          eventId,
          points: Number(pts),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', `Winning points updated for ${student.fullName}!`);
        await handleSearch(undefined, student.rollNo);
        await fetchStats();
      } else {
        showToast('error', data.error || 'Failed to update points.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to update points.');
    } finally {
      setSavingPointsMap((prev) => ({ ...prev, [eventId]: false }));
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('faces_fairs');
    sessionStorage.removeItem('faces_fairs_token');
    router.push('/auth');
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen bg-[#07080b] flex items-center justify-center text-white">
        <div className="flex items-center gap-3 text-zinc-400">
          <svg className="animate-spin h-6 w-6 text-[#E99C05]" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          <span className="font-medium text-sm">Authenticating Fairs Console…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#07080b] text-white selection:bg-[#E99C05] selection:text-black pb-16">
      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-5 py-3.5 rounded-2xl shadow-2xl backdrop-blur-xl border text-xs font-semibold flex items-center gap-3 transition-all animate-bounce ${
            toast.type === 'success'
              ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300'
              : 'bg-red-950/90 border-red-500/30 text-red-300'
          }`}
        >
          <span>{toast.type === 'success' ? '✅' : '⚠️'}</span>
          <span>{toast.text}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <header className="border-b border-white/[0.08] bg-[#0c0e14]/80 backdrop-blur-2xl sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-[#E99C05] to-amber-300 flex items-center justify-center text-black font-extrabold text-lg shadow-lg shadow-[#E99C05]/20">
              🎡
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-bold text-base tracking-tight text-white">FACES 2026</h1>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#E99C05]/20 text-[#E99C05] border border-[#E99C05]/30 uppercase tracking-wider">
                  FAIRS DESK
                </span>
              </div>
              <p className="text-xs text-zinc-400">Rush Mania Gaming Desk & Winning Points Manager</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => void fetchStats()}
              title="Refresh Stats"
              className="p-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 transition-colors cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* STATS METRICS GRID */}
        <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0d0f17]/60 backdrop-blur-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Play Sessions</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-white mt-1">
              {loadingStats ? '…' : stats.totalRushManiaPlays}
            </div>
            <span className="text-[10px] text-[#E99C05] mt-1 block">Rush Mania Games Played</span>
          </div>

          <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0d0f17]/60 backdrop-blur-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Cash Collected</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 mt-1">
              ₹{loadingStats ? '…' : stats.totalCashCollected}
            </div>
            <span className="text-[10px] text-zinc-400 mt-1 block">₹30 per session</span>
          </div>

          <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0d0f17]/60 backdrop-blur-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Points Awarded</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 mt-1">
              {loadingStats ? '…' : stats.totalPointsAwarded} <span className="text-xs font-normal text-amber-500/80">pts</span>
            </div>
            <span className="text-[10px] text-zinc-400 mt-1 block">Assigned by OCs</span>
          </div>

          <div className="p-5 rounded-2xl border border-white/[0.08] bg-[#0d0f17]/60 backdrop-blur-xl">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Participants</span>
            <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400 mt-1">
              {loadingStats ? '…' : stats.totalParticipants}
            </div>
            <span className="text-[10px] text-zinc-400 mt-1 block">Unique Players</span>
          </div>
        </section>

        {/* SEARCH BOX */}
        <section className="p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-[#0d0f17]/90 backdrop-blur-2xl shadow-2xl space-y-4">
          <div>
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <span>🔍</span>
              <span>Find Student / Participant</span>
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Enter Roll Number (e.g. 5024125), Full Name, or Phone Number to issue tickets or assign winning points.
            </p>
          </div>

          <form onSubmit={(e) => handleSearch(e)} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Roll No, Name, or Phone…"
              className="flex-1 px-5 py-3.5 rounded-2xl bg-black/50 border border-white/10 text-white placeholder-zinc-500 font-mono text-sm focus:border-[#E99C05] focus:outline-none focus:ring-1 focus:ring-[#E99C05] transition-all"
            />
            <button
              type="submit"
              disabled={searching || !searchQuery.trim()}
              className="px-7 py-3.5 rounded-2xl bg-[#E99C05] hover:bg-[#d48d04] disabled:opacity-50 text-black font-bold text-xs uppercase tracking-wider shadow-lg shadow-[#E99C05]/20 transition-all cursor-pointer"
            >
              {searching ? 'Searching…' : 'Search Student'}
            </button>
          </form>

          {/* Suggestions Dropdown */}
          {suggestions.length > 0 && (
            <div className="mt-4 border border-white/10 rounded-2xl bg-black/80 overflow-hidden divide-y divide-white/5">
              <div className="px-4 py-2.5 text-[11px] font-bold uppercase text-zinc-400 bg-white/[0.02]">
                Matching Profiles ({suggestions.length})
              </div>
              {suggestions.map((s) => (
                <button
                  key={s.rollNo}
                  type="button"
                  onClick={() => {
                    setSearchQuery(s.rollNo);
                    void handleSearch(undefined, s.rollNo);
                  }}
                  className="w-full px-4 py-3 text-left hover:bg-[#E99C05]/10 flex items-center justify-between transition-colors cursor-pointer"
                >
                  <div>
                    <span className="font-bold text-white text-sm">{s.fullName}</span>
                    <div className="text-xs text-zinc-400 space-x-2 font-mono">
                      <span>Roll: {s.rollNo}</span>
                      <span>•</span>
                      <span>Branch: {s.branch}</span>
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-[#E99C05]">Select →</span>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* LOADED STUDENT CARD & GAME CONTROLLER */}
        {student && (
          <section className="space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl border border-[#E99C05]/30 bg-gradient-to-b from-[#12141d]/90 to-[#0a0b10]/90 backdrop-blur-2xl shadow-2xl space-y-6">
              {/* Profile Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#E99C05]/20 text-[#E99C05] border border-[#E99C05]/30">
                      {student.rollNo}
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/10 text-zinc-300">
                      {student.branch}
                    </span>
                  </div>
                  <h2 className="text-2xl font-extrabold text-white mt-2 tracking-tight">{student.fullName}</h2>
                  <p className="text-xs text-zinc-400 font-mono mt-0.5">
                    Email: {student.email} {student.phoneNo ? `• Phone: ${student.phoneNo}` : ''}
                  </p>
                </div>

                {/* Instant Ticket Purchase Widget */}
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => void handleIssuePass(1)}
                    disabled={issuingTicket}
                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 disabled:opacity-50 text-black font-extrabold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all cursor-pointer flex items-center gap-2"
                  >
                    <span>🎟️</span>
                    <span>{issuingTicket ? 'Processing Pass…' : 'Issue Rush Mania Pass (₹30)'}</span>
                  </button>
                </div>
              </div>

              {/* Registered Events & Points Assignment Board */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-2">
                  <span>🏆</span>
                  <span>Registered Events & Points Board</span>
                </h3>

                {events.length === 0 ? (
                  <div className="p-6 rounded-2xl border border-white/5 bg-black/40 text-center text-xs text-zinc-400">
                    Student is not currently registered for any specific events. Click "Issue Rush Mania Pass" above to add a ticket session.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {events.map((ev) => {
                      const isRushMania = ev.title?.toLowerCase().includes('rush mania') || ev.id.includes('rush-mania');
                      const isPaid = ev.paymentStatus === 'paid' || ev.paymentStatus === 'confirmed';
                      const saving = savingPointsMap[ev.id] || false;

                      return (
                        <div
                          key={ev.id}
                          className={`p-5 rounded-2xl border transition-all ${
                            isRushMania
                              ? 'border-[#E99C05]/40 bg-[#E99C05]/[0.03]'
                              : 'border-white/10 bg-black/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    isRushMania
                                      ? 'bg-[#E99C05]/20 text-[#E99C05]'
                                      : 'bg-white/10 text-zinc-300'
                                  }`}
                                >
                                  Day {ev.day} • {ev.category}
                                </span>

                                <span
                                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                                    isPaid
                                      ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                      : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  }`}
                                >
                                  <span className={`h-1.5 w-1.5 rounded-full ${isPaid ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
                                  {isPaid ? 'PAID' : 'UNPAID / PENDING'}
                                </span>
                              </div>

                              <h4 className="font-bold text-white text-base mt-2.5">{ev.title}</h4>
                              <p className="text-xs text-zinc-400 mt-0.5">
                                Fee: ₹{ev.price} • Venue: {ev.venue}
                              </p>
                            </div>

                            {isRushMania && (
                              <div className="text-right">
                                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Game Plays</span>
                                <span className="text-xl font-extrabold text-[#E99C05] font-mono">
                                  {ev.gamePlays} Session(s)
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Points Assignment Box */}
                          <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <label htmlFor={`points-input-${ev.id}`} className="text-[11px] font-bold uppercase text-zinc-400 block">
                                Assign Winning Points
                              </label>
                              <span className="text-[10px] text-zinc-500">Current: {ev.winningPoints} pts</span>
                            </div>

                            {isPaid ? (
                              <div className="flex items-center gap-2">
                                <input
                                  id={`points-input-${ev.id}`}
                                  type="number"
                                  min="0"
                                  value={pointsInputMap[ev.id] ?? '0'}
                                  onChange={(e) =>
                                    setPointsInputMap((prev) => ({
                                      ...prev,
                                      [ev.id]: e.target.value,
                                    }))
                                  }
                                  className="w-20 px-3 py-1.5 rounded-xl bg-black/80 border border-white/20 text-white font-mono text-center font-bold text-sm focus:border-[#E99C05] focus:outline-none"
                                />
                                <button
                                  type="button"
                                  onClick={() => void handleSavePoints(ev.id)}
                                  disabled={saving}
                                  className="px-4 py-2 rounded-xl bg-[#E99C05] hover:bg-[#d48d04] text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                                >
                                  {saving ? 'Saving…' : 'Save Points'}
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2">
                                <span className="text-[11px] font-bold text-amber-400/90 italic">
                                  Payment required to assign points
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void handleIssuePass(1)}
                                  disabled={issuingTicket}
                                  className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-[11px] uppercase tracking-wider transition-all cursor-pointer"
                                >
                                  Issue Pass (₹30)
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}

                  </div>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
