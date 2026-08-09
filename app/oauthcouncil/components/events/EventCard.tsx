'use client';

import { MapPin, Calendar } from 'lucide-react';
import StatusPill from '../shared/StatusPill';
import EventActions from './EventActions';
import type { EventItem } from '../../lib/adminTypes';

function getEventPoster(title: string, category: string, description?: string): string {
  if (description && description.startsWith('[POSTER_URL:')) {
    const endIdx = description.indexOf(']');
    if (endIdx !== -1) {
      return description.substring(12, endIdx);
    }
  }
  const t = title.toLowerCase();
  if (t.includes('basketball')) {
    return 'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('athletics') || t.includes('run') || t.includes('100m')) {
    return 'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('football') || t.includes('soccer')) {
    return 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('cricket')) {
    return 'https://images.unsplash.com/photo-1531415080295-5a79b5a0561a?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('badminton')) {
    return 'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('chess')) {
    return 'https://images.unsplash.com/photo-1529699211952-734e80c4d42b?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('dance')) {
    return 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('music') || t.includes('sing') || t.includes('band')) {
    return 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?q=80&w=400&auto=format&fit=crop';
  }
  if (t.includes('drama') || t.includes('act') || t.includes('theater') || t.includes('fashion') || t.includes('ramp')) {
    return 'https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=400&auto=format&fit=crop';
  }
  if (category === 'sports') {
    return 'https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=400&auto=format&fit=crop';
  }
  return 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?q=80&w=400&auto=format&fit=crop';
}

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

  const posterUrl = getEventPoster(event.title, event.category, event.description);

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-white/[0.06] bg-[#11131a]/85 shadow-[0_1px_0_0_rgba(255,255,255,0.04)_inset,0_8px_24px_-12px_rgba(0,0,0,0.5)] transition-all hover:border-[#E99C05]/40 hover:shadow-[0_12px_30px_-10px_rgba(233,156,5,0.15)] overflow-hidden group">
      <div>
        {/* Event Poster Banner */}
        <div className="relative h-32 w-full overflow-hidden">
          <img 
            src={posterUrl}
            alt={event.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#11131a] via-[#11131a]/30 to-transparent" />
        </div>

        {/* Content Body */}
        <div className="p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[9px] font-black uppercase tracking-wider text-white">
                {typeLabel}
              </span>
              <span className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[9px] font-bold text-zinc-300">
                Day {event.day}
              </span>
            </div>
            <span className="font-mono text-base font-bold text-brand-gold">
              ₹{event.price ?? 0}
            </span>
          </div>

          <h3 className="truncate text-base font-black text-white group-hover:text-brand-gold transition-colors">{event.title}</h3>

          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <div className="flex items-center gap-3 truncate">
              <span className="inline-flex items-center gap-1 font-mono">
                <Calendar className="h-3 w-3 text-brand-gold" /> {event.date}
              </span>
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 text-brand-gold" /> {event.venue}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <StatusPill tone={event.isLocked ? 'rose' : 'emerald'}>
              {event.isLocked ? 'Locked' : 'Published'}
            </StatusPill>
            <div className="flex items-center gap-2">
              <span className="rounded-md border border-white/[0.06] bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-300">
                {event.registeredCount} / {event.maxParticipants}{' '}
                {event.type === 'solo' ? 'reg' : 'teams'}
              </span>
            </div>
          </div>

          <div className="space-y-1 pt-1">
            <div className="flex items-center justify-between text-[9px] font-mono text-zinc-500">
              <span>Capacity</span>
              <span>{fill}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E99C05] to-amber-500"
                style={{ width: `${fill}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="p-5 pt-0">
        <EventActions
          event={event}
          onEdit={onEdit}
          onManageSlots={onManageSlots}
          onViewParticipants={onViewParticipants}
          onExportExcel={onExportExcel}
          onDelete={onDelete}
        />
      </div>
    </article>
  );
}