// Pure filtering + aggregation helpers used by the admin tabs.
// Keeping these here means the UI components just render; the rules of
// "what counts as a match" live in one place.

import type {
  ClubSummary,
  EventFilters,
  EventItem,
  StudentFilters,
  UserSession,
} from './adminTypes';

/** Apply search + category + day filters to the events list. */
export function filterEvents(
  events: EventItem[],
  filters: EventFilters,
): EventItem[] {
  const q = (filters?.search || '').trim().toLowerCase();
  return (events || []).filter(e => {
    if (!e) return false;
    if (filters.category !== 'all' && e.category !== filters.category) {
      return false;
    }
    if (filters.day !== 0 && e.day !== filters.day) {
      return false;
    }
    if (q.length === 0) return true;
    return (
      (e.title || '').toLowerCase().includes(q) ||
      (e.venue || '').toLowerCase().includes(q)
    );
  });
}

/** Apply the search filter to the students list. Matches name / roll / email
 *  / branch (case-insensitive). */
export function filterStudents(
  users: UserSession[],
  filters: StudentFilters,
): UserSession[] {
  const q = (filters?.search || '').trim().toLowerCase();
  if (q.length === 0) return users || [];
  return (users || []).filter(
    u =>
      Boolean(u) && (
        (u.fullName || '').toLowerCase().includes(q) ||
        (u.rollNo || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.branch || '').toLowerCase().includes(q)
      ),
  );
}

/** Format an Indian-rupee number with thousand separators. */
const inr = new Intl.NumberFormat('en-IN');
export function formatINR(value: number): string {
  return inr.format(Math.round(value || 0));
}

/** Sum revenue across an array of events. */
export function totalRevenue(events: EventItem[]): number {
  return (events || []).reduce(
    (sum, e) => sum + (e?.price || 0) * (e?.registeredCount || 0),
    0,
  );
}

/** Sum every seat a user has reserved across all events. */
export function totalRegistrations(users: UserSession[]): number {
  return (users || []).reduce(
    (acc, u) => acc + (u?.registeredEvents?.length || 0),
    0,
  );
}

/** Build the ClubsTab dataset from the raw events list. Each club is a
 *  curated cluster of events so the revenue split per department reads
 *  cleanly to an admin. */
export function computeClubStats(events: EventItem[]): ClubSummary[] {
  const includesAny = (title: string, words: string[]) =>
    words.some(w => (title || '').toLowerCase().includes(w));

  const defs: {
    id: string;
    name: string;
    category: string;
    iconKey: ClubSummary['iconKey'];
    pick: (e: EventItem) => boolean;
  }[] = [
    {
      id: 'sports',
      name: 'Sports Club',
      category: 'Sports Domain',
      iconKey: 'sports',
      pick: e => e.category === 'sports',
    },
    {
      id: 'music',
      name: 'Music & Bands Club',
      category: 'Cultural Domain',
      iconKey: 'music',
      pick: e =>
        e.category === 'cultural' &&
        includesAny(e.title, ['sing', 'band', 'voice', 'instrument']),
    },
    {
      id: 'dance',
      name: 'Dance & Vogue Club',
      category: 'Cultural Domain',
      iconKey: 'dance',
      pick: e =>
        e.category === 'cultural' &&
        includesAny(e.title, ['dance', 'fashion', 'vogue']),
    },
    {
      id: 'dramatics',
      name: 'Dramatics & Stage Club',
      category: 'Cultural Domain',
      iconKey: 'dramatics',
      pick: e =>
        e.category === 'cultural' &&
        includesAny(e.title, ['natak', 'standup', 'film', 'street']),
    },
    {
      id: 'esports',
      name: 'Esports & Gaming Club',
      category: 'Tech / Gaming',
      iconKey: 'esports',
      pick: e =>
        includesAny(e.title, ['bgmi', 'fifa', 'valorant', 'rocket', 'chess']),
    },
    {
      id: 'finearts',
      name: 'Fine Arts & Media Club',
      category: 'Creative Domain',
      iconKey: 'finearts',
      pick: e =>
        e.category === 'cultural' &&
        includesAny(e.title, ['art', 'paint', 'photo', 'graffiti']),
    },
  ];

  const totalGross = totalRevenue(events);

  return defs.map(def => {
    const clubEvents = events.filter(def.pick);
    const gross = totalRevenue(clubEvents);
    const registrants = clubEvents.reduce(
      (sum, e) => sum + (e.registeredCount || 0),
      0,
    );
    return {
      id: def.id,
      name: def.name,
      category: def.category,
      iconKey: def.iconKey,
      events: clubEvents,
      registrants,
      gross,
      clubShare: Math.round(gross * 0.8),
      centralShare: Math.round(gross * 0.2),
      percentOfTotal: totalGross > 0 ? Math.round((gross / totalGross) * 100) : 0,
    };
  });
}