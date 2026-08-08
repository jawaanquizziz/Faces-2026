'use client';

import { formatINR } from '../../lib/adminFilters';
import StatusPill from '../shared/StatusPill';
import ClubIcon from './ClubIcon';
import type { ClubSummary } from '../../lib/adminTypes';

interface FinancialSummaryTableProps {
  clubs: ClubSummary[];
}

/** Bottom master table on the Clubs tab. One row per club with the full
 *  financial split so an admin can copy-paste into a sheet. */
export default function FinancialSummaryTable({
  clubs,
}: FinancialSummaryTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#11131a]/80">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Club</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Domain</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">Events</th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">
              Registrants
            </th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">
              Gross
            </th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">
              Club 80%
            </th>
            <th className="whitespace-nowrap px-4 py-3 font-semibold">
              Fest 20%
            </th>
            <th className="whitespace-nowrap px-4 py-3 text-right font-semibold">
              Status
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {clubs.map(club => (
            <tr
              key={club.id}
              className="transition-colors hover:bg-white/[0.02]"
            >
              <td className="whitespace-nowrap px-4 py-3">
                <div className="flex items-center gap-2">
                  <ClubIcon iconKey={club.iconKey} />
                  <span className="font-bold text-white">{club.name}</span>
                </div>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-zinc-300">
                {club.category}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-bold text-white">
                {club.events.length}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-amber-300">
                {club.registrants}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-emerald-300">
                ₹{formatINR(club.gross)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-emerald-200">
                ₹{formatINR(club.clubShare)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-[#F59E0B]">
                ₹{formatINR(club.centralShare)}
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-right">
                <StatusPill tone="emerald">Ready</StatusPill>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}