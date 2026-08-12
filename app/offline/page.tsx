'use client';

import { useEffect, useState, useCallback } from 'react';
import { LogOut, RefreshCw, User, Phone, BookOpen, Hash, Users, Zap, Banknote, Receipt, AlertCircle, ShieldCheck, BarChart3 } from 'lucide-react';
import OfflineLoginGate from './components/OfflineLoginGate';
import StudentLookup, {
  type OfflineStudentInfo,
  type OfflineEventInfo,
} from './components/StudentLookup';
import EventPaymentCard from './components/EventPaymentCard';

interface OfflineStats {
  totalCashCollected: number;
  totalOfflineCashCollected: number;
  totalPaidCount: number;
  totalPendingCash: number;
  totalPendingCount: number;
  eventBreakdown: Array<{
    id: string;
    title: string;
    price: number;
    paidCount: number;
    cashCollected: number;
    pendingCount: number;
    pendingCash: number;
  }>;
}

export default function OfflineDeskPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [student, setStudent] = useState<OfflineStudentInfo | null>(null);
  const [events, setEvents] = useState<OfflineEventInfo[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<OfflineStats | null>(null);
  const [showAuditBreakdown, setShowAuditBreakdown] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch('/api/offline/stats');
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch {
      // silent fail
    }
  }, []);

  // Restore session on mount & fetch live stats
  useEffect(() => {
    if (sessionStorage.getItem('faces_offline_desk') === 'true') {
      setIsAuthenticated(true);
    }
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      void fetchStats();
    }
  }, [isAuthenticated, fetchStats]);

  // Listen for Escape key to quickly clear and process next student
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && student) {
        handleClear();
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [student]);

  const handleLogout = () => {
    sessionStorage.removeItem('faces_offline_desk');
    setIsAuthenticated(false);
    setStudent(null);
    setEvents([]);
  };

  const handleResult = (s: OfflineStudentInfo, e: OfflineEventInfo[]) => {
    setStudent(s);
    setEvents(e);
  };

  const handleClear = () => {
    setStudent(null);
    setEvents([]);
  };

  // Re-fetch student data & update live desk stats after a payment
  const handlePaymentSuccess = useCallback(
    async (paidEventId: string) => {
      if (!student) return;
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === paidEventId ? { ...ev, paymentStatus: 'paid' } : ev,
        ),
      );
      void fetchStats();
    },
    [student, fetchStats],
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      void fetchStats();
      if (student) {
        const res = await fetch(
          `/api/offline/student?rollNo=${encodeURIComponent(student.rollNo)}`,
        );
        const data = await res.json();
        if (data.user && data.events) {
          setStudent(data.user);
          setEvents(data.events);
        }
      }
    } catch {
      // silently fail
    } finally {
      setRefreshing(false);
    }
  };

  if (!isAuthenticated) {
    return <OfflineLoginGate onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  const soloEvents = events.filter((e) => e.type === 'solo');
  const otherEvents = events.filter((e) => e.type !== 'solo');
  const totalDue = events
    .filter((e) => e.paymentStatus !== 'paid' && e.price > 0)
    .reduce((sum, e) => sum + e.price, 0);
  const totalPaid = events
    .filter((e) => e.paymentStatus === 'paid' && e.price > 0)
    .reduce((sum, e) => sum + e.price, 0);

  return (
    <div className="min-h-screen bg-[#06070a] text-white" style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}>
      {/* Top Ambient Glow */}
      <div
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -10%, rgba(233,156,5,0.15) 0%, transparent 70%)',
        }}
      />

      {/* POS Terminal Header Bar */}
      <header className="relative z-10 border-b border-amber-500/20 bg-[#08090f]/90 backdrop-blur-2xl shadow-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl border border-amber-500/40 bg-gradient-to-br from-amber-500/20 to-amber-700/10 shadow-[0_0_15px_rgba(233,156,5,0.2)]">
              <Banknote className="h-5 w-5 text-[#E99C05]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-black uppercase tracking-widest text-white"
                  style={{ fontFamily: 'Outfit, sans-serif' }}>
                  FACES 2026 POS DESK
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                  COUNTER #1 LIVE
                </span>
              </div>
              <p className="text-[10px] text-zinc-400 font-mono">Degree Foyer Registration & Cash Collection Terminal</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {student && (
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-bold text-zinc-300 transition-all hover:border-white/20 hover:text-white"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Sync POS</span>
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-bold text-rose-300 transition-all hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Close Shift</span>
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl space-y-6 px-4 py-6 sm:px-6">
        {/* LIVE FINANCIAL AUDIT SUMMARY FOR MULTI-AGENT DESK MANAGERS */}
        <section className="bg-gradient-to-r from-zinc-950 via-[#0e111a] to-zinc-950 border border-amber-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-amber-400" />
                <h3 className="text-base sm:text-lg font-black text-white uppercase tracking-tight font-outfit">
                  Offline Desk Financial Cash Audit
                </h3>
                <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[10px] font-black uppercase font-mono px-2.5 py-0.5 rounded-full">
                  Live Desk Ledger
                </span>
              </div>
              <p className="text-xs text-zinc-400 font-medium mt-0.5">
                Real-time cash collection & event pricing audit synced across all desk managers
              </p>
            </div>

            <button
              onClick={() => setShowAuditBreakdown(!showAuditBreakdown)}
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-500/40 px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-amber-300 hover:bg-amber-500/25 transition-all shadow-md active:scale-95"
            >
              <BarChart3 className="h-4 w-4 text-amber-400" />
              <span>{showAuditBreakdown ? 'Hide Event Breakdown' : 'View Event Breakdown'}</span>
            </button>
          </div>

          {/* KPI STAT CARDS */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 space-y-1 shadow-lg">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 font-mono">
                Total Cash Collected
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                ₹{stats?.totalOfflineCashCollected || 0}
              </div>
              <span className="text-[10px] font-bold text-emerald-300 block font-mono">
                ✓ {stats?.totalPaidCount || 0} Payments Received
              </span>
            </div>

            <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 space-y-1 shadow-lg">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400 font-mono">
                Pending Cash Due
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                ₹{stats?.totalPendingCash || 0}
              </div>
              <span className="text-[10px] font-bold text-amber-300 block font-mono">
                ⏳ {stats?.totalPendingCount || 0} Pending Passes
              </span>
            </div>

            <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-4 space-y-1">
              <span className="text-[10px] font-black uppercase tracking-widest text-zinc-400 font-mono">
                Active Events
              </span>
              <div className="text-2xl sm:text-3xl font-black text-white font-mono">
                {stats?.eventBreakdown?.length || 0}
              </div>
              <span className="text-[10px] font-medium text-zinc-400 block font-mono">
                Fixed Pricing Active
              </span>
            </div>
          </div>

          {/* DETAILED EVENT BREAKDOWN TABLE */}
          {showAuditBreakdown && stats?.eventBreakdown && (
            <div className="pt-3 border-t border-zinc-800/80 animate-fadeIn space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 font-mono">
                Live Event Price & Cash Collection Audit Breakdown
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {stats.eventBreakdown.map((ev) => (
                  <div key={ev.id} className="bg-zinc-950/80 border border-zinc-900 p-3.5 rounded-2xl space-y-2">
                    <div className="flex justify-between items-start">
                      <span className="text-xs font-black text-white uppercase truncate max-w-[170px]">{ev.title}</span>
                      <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black font-mono px-2 py-0.5 rounded-lg border border-amber-500/30">
                        ₹{ev.price} / pass
                      </span>
                    </div>
                    <div className="flex justify-between text-[11px] font-mono pt-1 border-t border-zinc-900">
                      <span className="text-emerald-400 font-bold">Paid: {ev.paidCount} (₹{ev.cashCollected})</span>
                      <span className="text-amber-400 font-bold">Due: {ev.pendingCount} (₹{ev.pendingCash})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* POS Scanner Search Terminal */}
        <section className="rounded-3xl border border-amber-500/25 bg-[#0b0c14]/90 p-6 shadow-2xl backdrop-blur-xl">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2" style={{ fontFamily: 'Outfit, sans-serif' }}>
                <Zap className="h-5 w-5 text-[#E99C05]" />
                Cash Desk POS Scanner & Live Lookup
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Scan Student Pass or type <strong className="text-amber-400">Roll Number</strong>, <strong className="text-white">Full Name</strong>, or <strong className="text-white">Phone Number</strong>.
              </p>
            </div>

            {student && (
              <button
                onClick={handleClear}
                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500/15 border-2 border-amber-500/40 px-5 py-2.5 text-xs font-black uppercase tracking-wider text-amber-300 hover:bg-amber-500/25 transition-all shadow-lg active:scale-95"
              >
                <Zap className="h-4 w-4 text-amber-400 fill-amber-400" />
                <span>⚡ NEXT STUDENT IN QUEUE (ESC)</span>
              </button>
            )}
          </div>

          <StudentLookup
            onResult={handleResult}
            onClear={handleClear}
            hasResult={!!student}
          />
        </section>

        {/* Loaded Student POS Pass Header Card */}
        {student && (
          <section className="animate-fadeIn">
            <div className="rounded-3xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/[0.08] via-transparent to-black p-6 shadow-2xl">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-500/40 bg-amber-500/15 text-[#E99C05] shadow-lg">
                    <User className="h-7 w-7" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-xl font-extrabold text-white">{student.fullName}</h3>
                      <span className="rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-black uppercase">
                        VERIFIED STUDENT
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-300 font-mono">
                      <span className="flex items-center gap-1 font-bold text-amber-300">
                        <Hash className="h-3.5 w-3.5" />
                        Roll: {student.rollNo}
                      </span>
                      <span className="flex items-center gap-1">
                        <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                        {student.branch}
                      </span>
                      {student.phoneNo && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-zinc-500" />
                          {student.phoneNo}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Counter Payment Summary Pills */}
                <div className="flex flex-wrap items-center gap-3">
                  {totalDue > 0 && (
                    <div className="rounded-2xl border-2 border-rose-500/40 bg-rose-500/15 px-4 py-2.5 text-center shadow-lg">
                      <div className="text-[10px] font-black uppercase tracking-wider text-rose-300">CASH DUE AT DESK</div>
                      <div className="text-xl font-black text-white">₹{totalDue}</div>
                    </div>
                  )}
                  {totalPaid > 0 && (
                    <div className="rounded-2xl border-2 border-emerald-500/40 bg-emerald-500/15 px-4 py-2.5 text-center shadow-lg">
                      <div className="text-[10px] font-black uppercase tracking-wider text-emerald-300">CASH RECEIVED</div>
                      <div className="text-xl font-black text-emerald-200">₹{totalPaid}</div>
                    </div>
                  )}
                  {totalDue === 0 && totalPaid === 0 && (
                    <div className="rounded-2xl border border-zinc-700 bg-white/[0.04] px-4 py-2.5 text-center">
                      <div className="text-[10px] font-bold text-zinc-400">FEE STATUS</div>
                      <div className="text-sm font-bold text-zinc-200">NO CASH DUE</div>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-white/10 pt-3 flex flex-wrap items-center justify-between text-xs text-zinc-400">
                <p>
                  <span className="font-bold text-white">{events.length}</span> event(s) registered for student
                </p>
                <div className="flex items-center gap-2 text-[11px] text-amber-300/80 font-mono">
                  <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
                  <span>Click [ 💵 COLLECT CASH ] to process payment instantly</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Registered Events List */}
        {student && events.length > 0 && (
          <section className="space-y-6 animate-fadeIn">
            {/* Solo events section */}
            {soloEvents.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4 text-[#E99C05]" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-200">
                      Solo Event Registrations
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {soloEvents.length} Event(s)
                  </span>
                </div>

                <div className="space-y-4">
                  {soloEvents.map((event) => (
                    <EventPaymentCard
                      key={event.id}
                      event={event}
                      student={student}
                      onPaymentSuccess={handlePaymentSuccess}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Duo/Team events section */}
            {otherEvents.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-white/10 pb-2">
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-violet-400" />
                    <h3 className="text-sm font-black uppercase tracking-widest text-zinc-200">
                      Duo / Team Event Registrations
                    </h3>
                  </div>
                  <span className="text-xs text-zinc-400 font-mono">
                    {otherEvents.length} Event(s)
                  </span>
                </div>

                <div className="space-y-4">
                  {otherEvents.map((event) => (
                    <EventPaymentCard
                      key={event.id}
                      event={event}
                      student={student}
                      onPaymentSuccess={handlePaymentSuccess}
                    />
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* Empty states */}
        {student && events.length === 0 && (
          <section className="animate-fadeIn rounded-3xl border border-dashed border-white/15 bg-[#0a0b12] p-10 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04]">
              <BookOpen className="h-5 w-5 text-zinc-500" />
            </div>
            <p className="text-base font-bold text-zinc-300">No Events Registered</p>
            <p className="mt-1 text-xs text-zinc-500">
              {student.fullName} has not registered for any events yet.
            </p>
          </section>
        )}

        {!student && (
          <section className="rounded-3xl border-2 border-dashed border-amber-500/20 bg-[#08090f]/60 p-12 text-center space-y-3">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl border border-amber-500/30 bg-amber-500/10 text-amber-400 shadow-xl">
              <Banknote className="h-8 w-8" />
            </div>
            <h3 className="text-lg font-black uppercase tracking-wider text-zinc-300">READY FOR NEXT QUEUE STUDENT</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Scan student pass or type Roll No / Name above. Participant details & cash amounts will appear here for 1-click cash receipt processing.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}
