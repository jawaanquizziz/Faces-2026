'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, LayoutGrid, List, FileSpreadsheet, FileText } from 'lucide-react';
import EventCard from '../events/EventCard';
import EventTable from '../events/EventTable';
import EventFiltersBar from '../events/EventFilters';
import EmptyState from '../shared/EmptyState';
import {
  exportSingleEventExcel,
  exportAllEventsExcel,
  exportAllEventsPDF,
  exportStudentsCSV,
} from '../../lib/adminCsv';
import {
  deleteEvent,
  toggleEventLock,
} from '../../lib/adminData';
import {
  filterEvents,
} from '../../lib/adminFilters';
import type {
  EventFilters,
  EventItem,
  UserSession,
} from '../../lib/adminTypes';

interface EventsTabProps {
  events: EventItem[];
  users: UserSession[];
  onRefresh: () => void;
  onCreateEvent: () => void;
  onEditEvent: (event: EventItem) => void;
  onManageSlots: (event: EventItem) => void;
}

type ViewMode = 'grid' | 'table';

/** The Events tab: filters, view-mode toggle, grid/table render. Modal
 *  state is owned by the parent (page.tsx) so the same modal stays mounted
 *  across tab switches. */
export default function EventsTab({
  events,
  users,
  onRefresh,
  onCreateEvent,
  onEditEvent,
  onManageSlots,
}: EventsTabProps) {
  const router = useRouter();
  const [filters, setFilters] = useState<EventFilters>({
    search: '',
    category: 'all',
    day: 0,
  });
  const [view, setView] = useState<ViewMode>('grid');

  const filtered = filterEvents(events, filters);

  const handleDelete = async (event: EventItem) => {
    if (
      !window.confirm(
        `Delete "${event.title}"? This permanently removes it and un-registers all participating students.`,
      )
    ) {
      return;
    }
    try {
      await deleteEvent(event.id);
      onRefresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'Failed to delete event.',
      );
    }
  };

  const handleToggleLock = async (event: EventItem) => {
    try {
      await toggleEventLock(event.id, !event.isLocked);
      onRefresh();
    } catch (err) {
      window.alert(
        err instanceof Error ? err.message : 'Failed to update lock status.',
      );
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-white">All Events</h2>
          <p className="text-xs text-zinc-400">
            {filtered.length} of {events.length} events
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => exportAllEventsExcel(events, users)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-emerald-400 transition-colors hover:bg-emerald-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/60 shadow-sm"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> All Events Excel
          </button>

          <button
            type="button"
            onClick={() => exportAllEventsPDF(events, users)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-2 text-xs font-black uppercase tracking-wider text-sky-400 transition-colors hover:bg-sky-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500/60 shadow-sm"
          >
            <FileText className="h-3.5 w-3.5" /> All Events PDF
          </button>

          <button
            type="button"
            onClick={() => exportStudentsCSV(users)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-white/[0.04] px-3 py-2 text-xs font-bold text-zinc-300 transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/60"
          >
            <LayoutGrid className="h-3.5 w-3.5" /> Students report
          </button>

          <button
            type="button"
            onClick={onCreateEvent}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 text-xs font-bold text-white transition-colors hover:bg-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E99C05]/60"
          >
            <Plus className="h-3.5 w-3.5" /> Create event
          </button>

          <div className="inline-flex rounded-lg border border-white/[0.08] bg-white/[0.04] p-0.5">
            <button
              type="button"
              onClick={() => setView('grid')}
              aria-pressed={view === 'grid'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold uppercase transition-colors ${
                view === 'grid'
                  ? 'bg-white/[0.1] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" /> Grid
            </button>
            <button
              type="button"
              onClick={() => setView('table')}
              aria-pressed={view === 'table'}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-bold uppercase transition-colors ${
                view === 'table'
                  ? 'bg-white/[0.1] text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <List className="h-3.5 w-3.5" /> Table
            </button>
          </div>
        </div>
      </div>

      {/* Filters */}
      <EventFiltersBar filters={filters} onChange={setFilters} />

      {/* Content */}
      {filtered.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="Try clearing the search filters or create a new event to get started."
        />
      ) : view === 'grid' ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map(event => (
            <EventCard
              key={event.id}
              event={event}
              onEdit={() => onEditEvent(event)}
              onManageSlots={() => onManageSlots(event)}
              onViewParticipants={() =>
                router.push(`/oauthcouncil/events/${event.id}/participants`)
              }
              onExportExcel={() => exportSingleEventExcel(event, users)}
              onDelete={() => handleDelete(event)}
            />
          ))}
        </div>
      ) : (
        <EventTable
          events={filtered}
          onEdit={onEditEvent}
          onToggleLock={handleToggleLock}
          onViewParticipants={event =>
            router.push(`/oauthcouncil/events/${event.id}/participants`)
          }
        />
      )}
    </div>
  );
}