'use client';

import { CircleDollarSign } from 'lucide-react';
import SectionCard from '../shared/SectionCard';
import ClubGrid from '../clubs/ClubGrid';
import FinancialSummaryTable from '../clubs/FinancialSummaryTable';
import {
  computeClubStats,
  formatINR,
  totalRevenue,
} from '../../lib/adminFilters';
import type { EventItem } from '../../lib/adminTypes';

interface ClubsTabProps {
  events: EventItem[];
}

/** The Clubs & Revenue tab. Master banner up top, club cards in the middle,
 *  financial summary table at the bottom. */
export default function ClubsTab({ events }: ClubsTabProps) {
  const gross = totalRevenue(events);
  const clubTotal = Math.round(gross * 0.8);
  const festTotal = Math.round(gross * 0.2);
  const clubs = computeClubStats(events);

  return (
    <div className="space-y-6">
      <SectionCard>
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="grid h-9 w-9 place-items-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300">
                <CircleDollarSign className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-white">
                  Clubs revenue & Razorpay split
                </h2>
                <p className="text-xs text-zinc-400">
                  80% goes to the running club, 20% to the central fest pool.
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-[#0a0b10] p-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Gross revenue
              </p>
              <p className="mt-1 font-outfit text-xl font-black text-white">
                ₹{formatINR(gross)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0a0b10] p-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Club share 80%
              </p>
              <p className="mt-1 font-outfit text-xl font-black text-emerald-300">
                ₹{formatINR(clubTotal)}
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-[#0a0b10] p-3">
              <p className="text-[10px] font-bold uppercase tracking-widest text-zinc-400">
                Fest pool 20%
              </p>
              <p className="mt-1 font-outfit text-xl font-black text-[#F59E0B]">
                ₹{formatINR(festTotal)}
              </p>
            </div>
          </div>
        </div>
      </SectionCard>

      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
          Department collections
        </h3>
        <ClubGrid clubs={clubs} />
      </div>

      <FinancialSummaryTable clubs={clubs} />
    </div>
  );
}