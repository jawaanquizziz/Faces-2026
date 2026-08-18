'use client';

import { useMemo, useState } from 'react';
import { Building2, Users, Receipt, Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import type { EventItem, UserSession } from '../../lib/adminTypes';
import { computeClubStats, formatINR, getPaidCount } from '../../lib/adminFilters';

interface ClubsTabProps {
  events: EventItem[];
  users: UserSession[];
}

export default function ClubsTab({ events, users }: ClubsTabProps) {
  const [expandedClubId, setExpandedClubId] = useState<string | null>(null);

  const clubStats = useMemo(() => {
    return computeClubStats(events, users);
  }, [events, users]);

  const totalRegistrationsAllClubs = useMemo(() => {
    return clubStats.reduce((sum, c) => sum + c.registrants, 0);
  }, [clubStats]);

  const totalGrossAllClubs = useMemo(() => {
    return clubStats.reduce((sum, c) => sum + c.gross, 0);
  }, [clubStats]);

  return (
    <div className="space-y-6">
      {/* Overview Metric Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#0c0d12]/80 backdrop-blur-xl p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[#E99C05] flex items-center justify-center">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Active Clubs</span>
              <p className="text-xl font-extrabold text-white mt-0.5">{clubStats.length} Clubs</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0c0d12]/80 backdrop-blur-xl p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Club Registrations</span>
              <p className="text-xl font-extrabold text-white mt-0.5">{totalRegistrationsAllClubs} Total Seats</p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#0c0d12]/80 backdrop-blur-xl p-5">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Receipt className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">Total Club Revenue</span>
              <p className="text-xl font-extrabold text-emerald-400 mt-0.5">₹{formatINR(totalGrossAllClubs)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Clubs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {clubStats.map((club) => {
          const isExpanded = expandedClubId === club.id;

          return (
            <div
              key={club.id}
              className="rounded-2xl border border-white/[0.08] bg-[#0c0d12]/80 backdrop-blur-xl p-6 transition-all hover:border-[#E99C05]/30 space-y-4"
            >
              {/* Header */}
              <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] pb-4">
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-[#E99C05]/10 text-[#E99C05] border border-[#E99C05]/20">
                    {club.category}
                  </span>
                  <h3 className="text-lg font-extrabold text-white mt-1.5">{club.name}</h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {club.events.length} Event(s) associated
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 block">Total Revenue</span>
                  <span className="text-lg font-mono font-extrabold text-emerald-400">
                    ₹{formatINR(club.gross)}
                  </span>
                </div>
              </div>

              {/* Quick Summary Row */}
              <div className="grid grid-cols-2 gap-3 bg-black/40 p-3 rounded-xl border border-white/5 text-xs">
                <div>
                  <span className="text-zinc-400 text-[11px] block">Registrations</span>
                  <span className="font-bold text-white text-sm">{club.registrants} Seats</span>
                </div>
                <div>
                  <span className="text-zinc-400 text-[11px] block">Share of Total</span>
                  <span className="font-bold text-[#E99C05] text-sm">{club.percentOfTotal}%</span>
                </div>
              </div>

              {/* Events Toggle */}
              {club.events.length > 0 && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => setExpandedClubId(isExpanded ? null : club.id)}
                    className="w-full py-2 px-3 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 font-semibold text-xs flex items-center justify-between transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-[#E99C05]" />
                      <span>{isExpanded ? 'Hide Events' : 'View Club Events'} ({club.events.length})</span>
                    </span>
                    {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>

                  {isExpanded && (
                    <div className="mt-3 space-y-2 divide-y divide-white/5 border border-white/10 rounded-xl bg-black/60 p-3">
                      {club.events.map((e) => {
                        const paidCount = getPaidCount(e, users);
                        return (
                          <div key={e.id} className="pt-2 first:pt-0 flex items-center justify-between text-xs">
                            <div>
                              <span className="font-bold text-white">{e.title}</span>
                              <span className="text-[10px] text-zinc-400 block">
                                Day {e.day} • {e.type.toUpperCase()} • ₹{e.price || 0}/seat
                              </span>
                            </div>
                            <div className="text-right">
                              <span className="font-mono font-bold text-amber-300">
                                {paidCount} / {e.maxParticipants} Paid
                              </span>
                              <span className="text-[10px] text-emerald-400 block font-mono">
                                ₹{formatINR((e.price || 0) * paidCount)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
