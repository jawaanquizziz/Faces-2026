'use client';

import { useState } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  IndianRupee,
  CheckCircle2,
  Users,
  User,
  CreditCard,
  Loader2,
  ChevronDown,
  ChevronUp,
  Crown,
  Hash,
  Zap,
  Banknote,
  Receipt,
  Printer,
  Sparkles,
} from 'lucide-react';
import type { OfflineEventInfo, OfflineStudentInfo } from './StudentLookup';
import RazorpayModal from './RazorpayModal';

interface EventPaymentCardProps {
  event: OfflineEventInfo;
  student: OfflineStudentInfo;
  onPaymentSuccess: (eventId: string) => void;
}

export default function EventPaymentCard({ event, student, onPaymentSuccess }: EventPaymentCardProps) {
  const [markingPaid, setMarkingPaid] = useState(false);
  const [razorpayOpen, setRazorpayOpen] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);
  const [localPayStatus, setLocalPayStatus] = useState(event.paymentStatus);

  const isPaid = localPayStatus === 'paid';
  const isSolo = event.type === 'solo';
  const hasFee = event.price > 0;

  const receiptNumber = `POS-2026-${event.id.slice(-4).toUpperCase()}-${student.rollNo.slice(-3)}`;

  const handleMarkOfflinePaid = async () => {
    setMarkingPaid(true);
    try {
      const res = await fetch('/api/offline/mark-paid', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rollNo: student.rollNo, eventId: event.id, method: 'offline' }),
      });
      const data = await res.json();
      if (data.success) {
        setLocalPayStatus('paid');
        onPaymentSuccess(event.id);
      } else {
        alert(data.error || 'Failed to mark as paid.');
      }
    } catch {
      alert('Network error. Please try again.');
    } finally {
      setMarkingPaid(false);
    }
  };

  const handleRazorpaySuccess = () => {
    setRazorpayOpen(false);
    setLocalPayStatus('paid');
    onPaymentSuccess(event.id);
  };

  const typeColors = {
    solo: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    duo: 'bg-violet-500/15 text-violet-300 border-violet-500/30',
    team: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  };

  const categoryColors = {
    sports: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    cultural: 'bg-pink-500/15 text-pink-300 border-pink-500/30',
  };

  const leaderName = event.teamLeader?.fullName || (isSolo ? student.fullName : 'Team Leader');
  const leaderRoll = event.teamLeader?.rollNo || (isSolo ? student.rollNo : '');

  return (
    <div
      className={`rounded-3xl border-2 transition-all duration-200 shadow-2xl relative overflow-hidden ${
        isPaid
          ? 'border-emerald-500/50 bg-[#091510]'
          : 'border-amber-500/30 bg-[#0d0e16] hover:border-amber-500/60'
      }`}
    >
      {/* POS Top Ticket Stub Header */}
      <div className="p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                  typeColors[event.type]
                }`}
              >
                {event.type === 'solo' && <User className="h-3 w-3" />}
                {event.type === 'duo' && <Users className="h-3 w-3" />}
                {event.type === 'team' && <Users className="h-3 w-3" />}
                {event.type}
              </span>
              <span
                className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-black uppercase tracking-widest ${
                  categoryColors[event.category as 'sports' | 'cultural'] ||
                  'bg-zinc-500/15 text-zinc-300 border-zinc-500/30'
                }`}
              >
                {event.category}
              </span>
              {isPaid ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300 shadow-lg">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  RECEIPT ISSUED (PAID)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/40 bg-rose-500/20 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-rose-300 shadow-lg animate-pulse">
                  <Banknote className="h-3.5 w-3.5" />
                  CASH PAYMENT PENDING
                </span>
              )}
            </div>

            <h3 className="text-xl font-black text-white leading-tight tracking-tight">{event.title}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-zinc-400 font-medium">
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <Calendar className="h-3.5 w-3.5" />
                Day {event.day} · {event.date}
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-zinc-500" />
                {event.time}
              </span>
              <span className="flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                {event.venue}
              </span>
            </div>
          </div>

          {/* POS Bill High-Contrast Cash Denomination Callout */}
          {hasFee && (
            <div className={`shrink-0 text-right rounded-2xl p-4 border-2 shadow-xl ${
              isPaid
                ? 'bg-emerald-500/10 border-emerald-500/40'
                : 'bg-gradient-to-br from-amber-500/20 to-amber-600/10 border-amber-500/50'
            }`}>
              <div className="text-[10px] font-black uppercase tracking-widest text-amber-400">
                {isPaid ? 'AMOUNT RECEIVED' : 'CASH TO COLLECT'}
              </div>
              <div className="flex items-center justify-end gap-0.5 text-3xl font-black text-white">
                <IndianRupee className="h-5 w-5 text-[#E99C05]" />
                {event.price}
              </div>
              <div className="text-[9px] text-zinc-400 font-mono">EXACT CASH IN HAND</div>
            </div>
          )}
        </div>

        {/* Dash Receipt Cut Line */}
        <div className="relative border-b-2 border-dashed border-white/15 my-2">
          <div className="absolute -left-8 -top-3 h-6 w-6 rounded-full bg-[#07080a] border-r-2 border-white/10" />
          <div className="absolute -right-8 -top-3 h-6 w-6 rounded-full bg-[#07080a] border-l-2 border-white/10" />
        </div>

        {/* PROMINENT 1-CLICK CASH PAYMENT POS BUTTON */}
        {!isPaid && hasFee && (
          <div className="space-y-3 pt-1">
            <button
              id={`fast-pay-cash-${event.id}`}
              onClick={handleMarkOfflinePaid}
              disabled={markingPaid}
              className="w-full inline-flex items-center justify-center gap-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 px-6 py-4 text-base font-black uppercase tracking-wider text-white shadow-[0_8px_30px_-6px_rgba(16,185,129,0.6)] transition-all hover:brightness-110 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {markingPaid ? (
                <Loader2 className="h-6 w-6 animate-spin" />
              ) : (
                <Banknote className="h-6 w-6 text-amber-300 fill-amber-300" />
              )}
              <span>
                {markingPaid ? 'RECORDING CASH IN DATABASE…' : `[ 💵 COLLECT ₹${event.price} CASH & MARK PAID ]`}
              </span>
            </button>

            <div className="flex items-center justify-between text-xs px-1">
              <span className="text-zinc-400">Alternative online payment:</span>
              <button
                type="button"
                onClick={() => setRazorpayOpen(true)}
                className="text-[#E99C05] hover:underline font-bold flex items-center gap-1"
              >
                <CreditCard className="h-3.5 w-3.5" />
                <span>Show Online Payment Modal</span>
              </button>
            </div>
          </div>
        )}

        {/* OFFICIAL CASH RECEIPT STAMP WHEN PAID */}
        {isPaid && (
          <div className="rounded-2xl border-2 border-emerald-500/50 bg-emerald-500/15 p-4 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-emerald-200 font-extrabold text-sm">
                <Receipt className="h-5 w-5 text-emerald-400 shrink-0" />
                <span>OFFICIAL CASH RECEIPT VERIFIED</span>
              </div>
              <span className="font-mono text-[11px] bg-emerald-500/30 px-2.5 py-1 rounded-lg border border-emerald-500/40 text-emerald-200 font-black">
                {receiptNumber}
              </span>
            </div>
            <div className="flex flex-wrap items-center justify-between text-[11px] text-emerald-300/90 font-mono pt-1 border-t border-emerald-500/30">
              <span>Status: Cash In Hand Collected</span>
              <span>Desk Agent Verified ✓</span>
            </div>
          </div>
        )}

        {/* Roster & Participant Details Accordion Toggle */}
        <div className="pt-2">
          <button
            type="button"
            onClick={() => setDetailsExpanded(!detailsExpanded)}
            className="w-full flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.03] text-xs font-bold text-zinc-300 hover:bg-white/[0.08] hover:text-white transition-all"
          >
            <span className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[#E99C05]" />
              {isSolo ? (
                <span>Participant: <strong className="text-white">{student.fullName}</strong> ({student.rollNo})</span>
              ) : (
                <span>Team: <strong className="text-violet-300">{event.teamName || 'Team'}</strong> (Leader & Roster)</span>
              )}
            </span>
            {detailsExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
        </div>

        {/* Expanded Participant / Roster Box */}
        {detailsExpanded && (
          <div className="space-y-3 rounded-2xl border border-white/10 bg-black/60 p-4 text-xs animate-fadeIn">
            {isSolo ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-zinc-300">
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">Participant Name</span>
                  <strong className="text-white text-sm">{student.fullName}</strong>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">Roll Number</span>
                  <strong className="text-amber-400 font-mono text-sm">{student.rollNo}</strong>
                </div>
                <div>
                  <span className="text-zinc-500 block text-[10px] uppercase font-bold">Branch</span>
                  <span>{student.branch}</span>
                </div>
                {student.phoneNo && (
                  <div>
                    <span className="text-zinc-500 block text-[10px] uppercase font-bold">Phone</span>
                    <span>{student.phoneNo}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
                  <span className="font-bold text-white flex items-center gap-1.5 text-sm">
                    <Users className="h-4 w-4 text-violet-400" />
                    Team: <strong className="text-violet-300">{event.teamName || 'Team'}</strong>
                  </span>
                  {event.teamCode && (
                    <span className="font-mono text-xs text-amber-300 bg-white/10 px-2 py-0.5 rounded border border-white/10 font-bold">
                      Team Code: <strong>{event.teamCode}</strong>
                    </span>
                  )}
                </div>

                {/* Team Leader Badge */}
                <div className="flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3">
                  <Crown className="h-5 w-5 text-[#E99C05] shrink-0" />
                  <div className="flex flex-wrap items-center justify-between gap-2 w-full">
                    <div>
                      <span className="text-[10px] font-black uppercase tracking-wider text-[#E99C05]">Team Leader</span>
                      <p className="font-bold text-white text-sm leading-tight">{leaderName}</p>
                    </div>
                    {leaderRoll && (
                      <span className="font-mono text-xs text-amber-200 bg-amber-500/20 px-2.5 py-1 rounded-lg border border-amber-500/40 font-black">
                        Roll: {leaderRoll}
                      </span>
                    )}
                  </div>
                </div>

                {/* Teammates List */}
                {event.teammates && event.teammates.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-black text-zinc-400 uppercase tracking-wider">
                      Teammates ({event.teammates.length}):
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {event.teammates.map((m, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between p-3 rounded-xl border border-white/10 bg-white/[0.04] text-zinc-200"
                        >
                          <span className="font-bold text-white truncate">{m.name}</span>
                          <span className="font-mono text-xs text-amber-300 font-black shrink-0">
                            {m.rollNo}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Razorpay Modal */}
      {razorpayOpen && (
        <RazorpayModal
          isOpen={razorpayOpen}
          studentName={student.fullName}
          studentPhone={student.phoneNo}
          rollNo={student.rollNo}
          eventId={event.id}
          eventTitle={event.title}
          amount={event.price}
          onSuccess={handleRazorpaySuccess}
          onClose={() => setRazorpayOpen(false)}
        />
      )}
    </div>
  );
}
