'use client';

import { formatINR } from '../../lib/adminFilters';
import ClubIcon from './ClubIcon';
import type { ClubSummary } from '../../lib/adminTypes';

interface ClubGridProps {
  clubs: ClubSummary[];
}

/** Cards summarising each festival club/cluster: events, registrants, gross
 *  revenue, and the 80/20 split. */
export default function ClubGrid({ clubs }: ClubGridProps) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {clubs.map(club => (
        <article
          key={club.id}
          className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-[#11131a]/80 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.5)]"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <ClubIcon iconKey={club.iconKey} />
                <div>
                  <h3 className="font-bold text-white">{club.name}</h3>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    {club.category}
                  </p>
                </div>
              </div>
              <span className="rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                ₹{formatINR(club.gross)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Events
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  {club.events.length}
                </p>
              </div>
              <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Paid slots
                </p>
                <p className="mt-0.5 font-mono text-base font-bold text-amber-300">
                  {club.registrants}
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold text-zinc-400">
                  Share of fest revenue
                </span>
                <span className="font-mono font-bold text-emerald-300">
                  {club.percentOfTotal}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400"
                  style={{ width: `${club.percentOfTotal}%` }}
                />
              </div>
            </div>

            <div className="space-y-1.5 rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-zinc-300">Club share (80%)</span>
                <span className="font-mono font-bold text-emerald-300">
                  ₹{formatINR(club.clubShare)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-white/[0.06] pt-1.5">
                <span className="text-zinc-300">Fest pool (20%)</span>
                <span className="font-mono font-bold text-[#F59E0B]">
                  ₹{formatINR(club.centralShare)}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-3 text-[10px] font-bold text-zinc-400">
            <span>Sub-merchant account</span>
            <span className="inline-flex items-center gap-1 text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Route connected
            </span>
          </div>
        </article>
      ))}
    </div>
  );
}