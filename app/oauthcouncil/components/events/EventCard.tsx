'use client';

import { MapPin, Calendar } from 'lucide-react';
import StatusPill from '../shared/StatusPill';
import EventActions from './EventActions';
import type { EventItem } from '../../lib/adminTypes';

interface EventCardProps {
  event: EventItem;
  onEdit: () => void;
  onManageSlots: () => void;
  onViewParticipants: () => void;
  onExportExcel: () => void;
  onDelete: () => void;
}

/** Single event card for the grid view. */
export default function EventCard({
  event,
  onEdit,
  onManageSlots,
  onViewParticipants,
  onExportExcel,
  onDelete,
}: EventCardProps) {
  const fill = event.maxParticipants
    ? Math.min(100, Math.round((event.registeredCount / event.maxParticipants) * 100))
    : 0;

  const typeLabel =
    event.type === 'team'
      ? 'Group'
      : event.type === 'duo'
        ? 'Duo'
        : 'Solo';

  return (
    <article className="flex flex-col justify-between gap-4 rounded-2xl border border-white/[0.06] bg-[#11131a]/80 p-5 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.5)] transition-colors hover:border-white/[0.12]">
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-1 text-[10px] font-black uppercase tracking-wider text-white">
              {typeLabel}
            </span>
            <span className="rounded-md bg-white/[0.04] px-2 py-1 text-[10px] font-bold text-zinc-300">
              Day {event.day}
            </span>
          </div>
          <span className="font-mono text-base font-bold text-zinc-200">
            ₹{event.price ?? 0}
          </span>
        </div>

        <h3 className="truncate text-lg font-bold text-white">{event.title}</h3>

        <div className="flex items-center justify-between text-[11px] text-zinc-400">
          <div className="flex items-center gap-3 truncate">
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" /> {event.date}
            </span>
            <span className="inline-flex items-center gap-1 truncate">
              <MapPin className="h-3 w-3" /> {event.venue}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <StatusPill tone={event.isLocked ? 'rose' : 'emerald'}>
            {event.isLocked ? 'Locked' : 'Published'}
          </StatusPill>
          <div className="flex items-center gap-2">
            <span className="rounded-md border border-white/[0.06] bg-white/[0.04] px-2 py-0.5 font-mono text-[11px] font-bold text-zinc-300">
              {event.registeredCount} / {event.maxParticipants}{' '}
              {event.type === 'solo' ? 'reg' : 'teams'}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] text-zinc-500">
            <span>Capacity</span>
            <span className="font-mono">{fill}%</span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#E99C05] to-amber-500"
              style={{ width: `${fill}%` }}
            />
          </div>
        </div>
      </div>

      <EventActions
        event={event}
        onEdit={onEdit}
        onManageSlots={onManageSlots}
        onViewParticipants={onViewParticipants}
        onExportExcel={onExportExcel}
        onDelete={onDelete}
      />
    </article>
  );
}