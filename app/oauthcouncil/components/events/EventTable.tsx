'use client';

import StatusPill from '../shared/StatusPill';
import { Calendar, MapPin } from 'lucide-react';
import type { EventItem } from '../../lib/adminTypes';

interface EventTableProps {
  events: EventItem[];
  onEdit: (event: EventItem) => void;
  onToggleLock: (event: EventItem) => void;
  onViewParticipants: (event: EventItem) => void;
}

/** Compact table view of the events list. Used as an alternative to the
 *  card grid for admins who prefer a denser scan. */
export default function EventTable({
  events,
  onEdit,
  onToggleLock,
  onViewParticipants,
}: EventTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/[0.06] bg-[#11131a]/80">
      <table className="w-full text-left text-xs">
        <thead className="border-b border-white/[0.06] bg-white/[0.02] text-[11px] uppercase tracking-wider text-zinc-400">
          <tr>
            <th className="px-4 py-3 font-semibold">Event</th>
            <th className="px-4 py-3 font-semibold">Category</th>
            <th className="px-4 py-3 font-semibold">Schedule</th>
            <th className="px-4 py-3 font-semibold">Venue</th>
            <th className="px-4 py-3 font-semibold">Fee</th>
            <th className="px-4 py-3 font-semibold">Filled</th>
            <th className="px-4 py-3 font-semibold">Status</th>
            <th className="px-4 py-3 font-semibold text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-white/[0.04]">
          {events.map(event => {
            const fill = Math.round(
              (event.registeredCount / (event.maxParticipants || 1)) * 100,
            );
            return (
              <tr
                key={event.id}
                className="transition-colors hover:bg-white/[0.02]"
              >
                <td className="px-4 py-3 font-bold text-white">
                  {event.title}
                </td>
                <td className="px-4 py-3">
                  <StatusPill
                    tone={event.category === 'sports' ? 'emerald' : 'gold'}
                  >
                    {event.category}
                  </StatusPill>
                </td>
                <td className="px-4 py-3 text-zinc-300">
                  <div className="flex flex-col">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> Day {event.day}
                    </span>
                    <span className="text-[11px] text-zinc-500">
                      {event.date}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-3 text-zinc-300">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3 w-3" /> {event.venue}
                  </span>
                </td>
                <td className="px-4 py-3 font-mono font-bold text-[#F59E0B]">
                  ₹{event.price ?? 150}
                </td>
                <td className="px-4 py-3">
                  <div className="space-y-1">
                    <span className="font-mono text-[11px] font-bold text-white">
                      {event.registeredCount} / {event.maxParticipants}{' '}
                      ({fill}%)
                    </span>
                    <div className="h-1 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full bg-amber-400"
                        style={{ width: `${Math.min(fill, 100)}%` }}
                      />
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onToggleLock(event)}
                      className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60 rounded"
                    >
                      <StatusPill tone={event.isLocked ? 'rose' : 'emerald'}>
                        {event.isLocked ? 'Locked' : 'Active'}
                      </StatusPill>
                    </button>
                    <StatusPill tone={event.isVisible !== false ? 'sky' : 'zinc'}>
                      {event.isVisible !== false ? 'Visible' : 'Hidden'}
                    </StatusPill>
                  </div>
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-2">
                    <button
                      type="button"
                      onClick={() => onViewParticipants(event)}
                      className="rounded border border-[#E99C05]/30 bg-[#E99C05]/10 px-2.5 py-1 text-xs font-bold text-[#F59E0B] transition-colors hover:bg-[#E99C05]/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
                    >
                      Participants
                    </button>
                    <button
                      type="button"
                      onClick={() => onEdit(event)}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-black uppercase text-amber-300 transition-colors hover:bg-amber-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60"
                    >
                      Edit Event
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}