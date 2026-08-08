'use client';

import type { EventFilters } from '../../lib/adminTypes';

interface EventFiltersProps {
  filters: EventFilters;
  onChange: (next: EventFilters) => void;
}

/** Search + category + day filters for the events tab. Pure controlled
 *  component — the parent owns the state. */
export default function EventFiltersBar({
  filters,
  onChange,
}: EventFiltersProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* Search */}
      <div className="relative flex-1 min-w-[180px]">
        <svg
          viewBox="0 0 24 24"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={filters.search}
          onChange={e =>
            onChange({ ...filters, search: e.target.value })
          }
          placeholder="Search events or venues…"
          aria-label="Search events"
          className="w-full rounded-lg border border-white/[0.08] bg-[#0a0b10] py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
        />
      </div>

      {/* Category */}
      <select
        aria-label="Filter by category"
        value={filters.category}
        onChange={e =>
          onChange({
            ...filters,
            category: e.target.value as EventFilters['category'],
          })
        }
        className="rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 text-xs font-bold text-white focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
      >
        <option value="all">All domains</option>
        <option value="sports">Sports</option>
        <option value="cultural">Cultural</option>
      </select>

      {/* Day */}
      <select
        aria-label="Filter by day"
        value={filters.day}
        onChange={e =>
          onChange({
            ...filters,
            day: Number(e.target.value) as EventFilters['day'],
          })
        }
        className="rounded-lg border border-white/[0.08] bg-[#0a0b10] px-3 py-2 text-xs font-bold text-white focus:border-[#E99C05]/60 focus:outline-none focus:ring-2 focus:ring-[#E99C05]/30"
      >
        <option value={0}>All days</option>
        <option value={1}>Day 1</option>
        <option value={2}>Day 2</option>
        <option value={3}>Day 3</option>
      </select>
    </div>
  );
}