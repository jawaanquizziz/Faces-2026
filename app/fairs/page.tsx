'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

/* ── Rush Mania Sub-Games Definition ────────────────────────────────── */
const RUSH_MANIA_SUB_GAMES = [
  { id: 'ping-pong', label: 'Ping Pong Challenge', emoji: '🏓' },
  { id: 'can-knockdown', label: 'Can Knockdown Challenge', emoji: '🎯' },
  { id: 'water-bottle-flip', label: 'Water Bottle Flip', emoji: '💧' },
  { id: 'electric-buzz', label: 'Electric Buzz', emoji: '⚡' },
  { id: 'ring-toss', label: 'Ring Toss Challenge', emoji: '⭕' },
  { id: 'basket-toss', label: 'Basket Toss', emoji: '🏀' },
] as const;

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
  rushManiaPoints?: Record<string, number>;
}

interface LeaderboardEntry {
  fullName: string;
  rollNo: string;
  branch: string;
  totalPoints: number;
  subGamePoints: Record<string, number>;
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

  // Sub-game points input per Rush Mania event
  const [subGameInputMap, setSubGameInputMap] = useState<Record<string, Record<string, string>>>({});
  const [savingSubGame, setSavingSubGame] = useState<Record<string, boolean>>({});

  // Legacy Points input per event (non Rush Mania events)
  const [pointsInputMap, setPointsInputMap] = useState<Record<string, string>>({});
  const [savingPointsMap, setSavingPointsMap] = useState<Record<string, boolean>>({});

  // Ticket issuing
  const [issuingTicket, setIssuingTicket] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Leaderboard
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);

  // 1. Authenticate Guard
  useEffect(() => {
    const isFairs = sessionStorage.getItem('faces_fairs') === 'true';
    const isAdmin = sessionStorage.getItem('faces_admin') === 'true';

    if (!isFairs && !isAdmin) {
      router.push('/auth');
    } else {
      setIsAuthenticated(true);
      void fetchStats();
      void fetchLeaderboard();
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

  const fetchLeaderboard = async () => {
    try {
      setLoadingLeaderboard(true);
      const res = await fetch('/api/fairs/leaderboard');
      const data = await res.json();
      if (res.ok && data.success) {
        setLeaderboard(data.leaderboard || []);
      }
    } catch {
      // Ignore
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const isRushManiaEvent = (ev: EnrichedEvent) =>
    ev.title?.toLowerCase().includes('rush mania') || ev.id.includes('rush-mania');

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

        // Initialize sub-game input maps for Rush Mania events
        const sgMap: Record<string, Record<string, string>> = {};
        const pMap: Record<string, string> = {};

        (data.events || []).forEach((ev: EnrichedEvent) => {
          if (isRushManiaEvent(ev)) {
            const existingSubPoints = ev.rushManiaPoints || {};
            sgMap[ev.id] = {};
            RUSH_MANIA_SUB_GAMES.forEach((game) => {
              sgMap[ev.id][game.id] = String(existingSubPoints[game.id] || 0);
            });
          } else {
            pMap[ev.id] = String(ev.winningPoints || 0);
          }
        });

        setSubGameInputMap(sgMap);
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
        await handleSearch(undefined, student.rollNo);
        await fetchStats();
        await fetchLeaderboard();
      } else {
        showToast('error', data.error || 'Failed to issue game pass.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Transaction failed.');
    } finally {
      setIssuingTicket(false);
    }
  };

  const handleSaveSubGamePoints = async (eventId: string, subGameId: string) => {
    if (!student) return;
    const pts = subGameInputMap[eventId]?.[subGameId];
    if (pts === undefined || isNaN(Number(pts))) {
      showToast('error', 'Please enter a valid numeric points value.');
      return;
    }

    const key = `${eventId}:${subGameId}`;
    setSavingSubGame((prev) => ({ ...prev, [key]: true }));

    try {
      const res = await fetch('/api/fairs/assign-points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rollNo: student.rollNo,
          eventId,
          subGameId,
          points: Number(pts),
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        showToast('success', `Points updated for ${subGameId.replace(/-/g, ' ')}!`);
        await handleSearch(undefined, student.rollNo);
        await fetchStats();
        await fetchLeaderboard();
      } else {
        showToast('error', data.error || 'Failed to update points.');
      }
    } catch (err: any) {
      showToast('error', err.message || 'Failed to update points.');
    } finally {
      setSavingSubGame((prev) => ({ ...prev, [key]: false }));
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
        await fetchLeaderboard();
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
              onClick={() => { void fetchStats(); void fetchLeaderboard(); }}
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
                    Student is not currently registered for any specific events. Click &quot;Issue Rush Mania Pass&quot; above to add a ticket session.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {events.map((ev) => {
                      const isRM = isRushManiaEvent(ev);
                      const isPaid = ev.paymentStatus === 'paid' || ev.paymentStatus === 'confirmed';

                      return (
                        <div
                          key={ev.id}
                          className={`p-5 rounded-2xl border transition-all ${
                            isRM
                              ? 'border-[#E99C05]/40 bg-[#E99C05]/[0.03]'
                              : 'border-white/10 bg-black/40'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2 flex-wrap">
                                <span
                                  className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    isRM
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

                            {isRM && (
                              <div className="text-right">
                                <span className="text-[10px] uppercase font-bold text-zinc-400 block">Game Plays</span>
                                <span className="text-xl font-extrabold text-[#E99C05] font-mono">
                                  {ev.gamePlays} Session(s)
                                </span>
                              </div>
                            )}
                          </div>

                          {/* ── Rush Mania: Sub-Games Points Grid ──────────────── */}
                          {isRM && isPaid && (
                            <div className="mt-5 pt-5 border-t border-white/10">
                              <div className="flex items-center gap-2 mb-3">
                                <span className="text-sm">🎮</span>
                                <h5 className="text-[11px] font-extrabold uppercase tracking-wider text-[#E99C05]">
                                  Assign Points per Game
                                </h5>
                                <span className="ml-auto font-mono text-xs font-bold text-amber-300">
                                  Total: {ev.winningPoints} pts
                                </span>
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                {RUSH_MANIA_SUB_GAMES.map((game) => {
                                  const saveKey = `${ev.id}:${game.id}`;
                                  const isSaving = savingSubGame[saveKey] || false;
                                  const currentVal = subGameInputMap[ev.id]?.[game.id] ?? '0';

                                  return (
                                    <div
                                      key={game.id}
                                      className="p-3 rounded-xl border border-white/10 bg-black/40 flex flex-col gap-2"
                                    >
                                      <div className="flex items-center gap-2">
                                        <span className="text-base">{game.emoji}</span>
                                        <span className="text-[11px] font-bold text-white truncate">{game.label}</span>
                                      </div>

                                      <div className="flex items-center gap-2">
                                        <input
                                          type="number"
                                          min="0"
                                          value={currentVal}
                                          onChange={(e) =>
                                            setSubGameInputMap((prev) => ({
                                              ...prev,
                                              [ev.id]: {
                                                ...prev[ev.id],
                                                [game.id]: e.target.value,
                                              },
                                            }))
                                          }
                                          className="w-16 px-2 py-1.5 rounded-lg bg-black/80 border border-white/20 text-white font-mono text-center font-bold text-sm focus:border-[#E99C05] focus:outline-none"
                                        />
                                        <button
                                          type="button"
                                          onClick={() => void handleSaveSubGamePoints(ev.id, game.id)}
                                          disabled={isSaving}
                                          className="flex-1 px-3 py-1.5 rounded-lg bg-[#E99C05] hover:bg-[#d48d04] text-black font-bold text-[10px] uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                                        >
                                          {isSaving ? '…' : 'Save'}
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* ── Rush Mania: Unpaid state ───────────────────────── */}
                          {isRM && !isPaid && (
                            <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3">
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

                          {/* ── Non Rush Mania events: Legacy Points ─────────── */}
                          {!isRM && (
                            <div className="mt-4 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div>
                                <label className="text-[11px] font-bold uppercase text-zinc-400 block">
                                  Assign Winning Points
                                </label>
                                <span className="text-[10px] text-zinc-500">Current: {ev.winningPoints} pts</span>
                              </div>

                              {isPaid ? (
                                <div className="flex items-center gap-2">
                                  <input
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
                                    disabled={savingPointsMap[ev.id] || false}
                                    className="px-4 py-2 rounded-xl bg-[#E99C05] hover:bg-[#d48d04] text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-50 cursor-pointer"
                                  >
                                    {savingPointsMap[ev.id] ? 'Saving…' : 'Save Points'}
                                  </button>
                                </div>
                              ) : (
                                <span className="text-[11px] font-bold text-amber-400/90 italic">
                                  Payment required to assign points
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            LEADERBOARD — Rush Mania (Day 1 + Day 2)
            ═══════════════════════════════════════════════════════════════════ */}
        <section className="p-6 sm:p-8 rounded-3xl border border-[#E99C05]/30 bg-gradient-to-b from-[#14161e]/90 to-[#0a0b10]/90 backdrop-blur-2xl shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-300 flex items-center justify-center text-lg shadow-lg shadow-amber-500/20">
                🏆
              </div>
              <div>
                <h2 className="font-extrabold text-lg text-white tracking-tight">Rush Mania Leaderboard</h2>
                <p className="text-[11px] text-zinc-400">Ranked by total points — Day 1 & Day 2 combined</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void fetchLeaderboard()}
              className="px-4 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              Refresh
            </button>
          </div>

          {loadingLeaderboard ? (
            <div className="text-center py-8 text-zinc-400 text-sm">Loading leaderboard…</div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-8 text-zinc-500 text-sm">
              No points have been awarded yet. Assign points to Rush Mania participants above to populate the leaderboard.
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#11131a]/80">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">#</th>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Roll No</th>
                    <th className="px-4 py-3 font-semibold">Branch</th>
                    {RUSH_MANIA_SUB_GAMES.map((g) => (
                      <th key={g.id} className="px-3 py-3 font-semibold text-center whitespace-nowrap">
                        <span className="mr-1">{g.emoji}</span>
                        <span className="hidden xl:inline">{g.label.split(' ')[0]}</span>
                      </th>
                    ))}
                    <th className="px-4 py-3 font-semibold text-right">Total Pts</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {leaderboard.map((entry, idx) => {
                    const rank = idx + 1;
                    const isTop3 = rank <= 3;
                    const rankColors = ['text-yellow-300', 'text-zinc-300', 'text-amber-600'];
                    const medals = ['🥇', '🥈', '🥉'];

                    return (
                      <tr
                        key={entry.rollNo}
                        className={`transition-colors hover:bg-white/[0.02] ${isTop3 ? 'bg-[#E99C05]/[0.03]' : ''}`}
                      >
                        <td className={`px-4 py-3 text-center font-extrabold text-sm ${isTop3 ? rankColors[rank - 1] : 'text-zinc-500'}`}>
                          {isTop3 ? medals[rank - 1] : rank}
                        </td>
                        <td className="px-4 py-3 font-bold text-white">{entry.fullName}</td>
                        <td className="px-4 py-3 font-mono font-bold uppercase text-amber-300">{entry.rollNo}</td>
                        <td className="px-4 py-3 uppercase text-zinc-400 text-[11px]">{entry.branch}</td>
                        {RUSH_MANIA_SUB_GAMES.map((g) => (
                          <td key={g.id} className="px-3 py-3 text-center font-mono font-bold text-zinc-300">
                            {entry.subGamePoints[g.id] || 0}
                          </td>
                        ))}
                        <td className="px-4 py-3 text-right">
                          <span className="font-mono font-extrabold text-sm text-[#E99C05] px-2 py-0.5 rounded bg-[#E99C05]/10 border border-[#E99C05]/20">
                            {entry.totalPoints}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
