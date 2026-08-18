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

/** Helper to compute actual paid registrations/teams size for an event. */
export function getPaidCount(e: EventItem, users?: UserSession[]): number {
  if (!users || users.length === 0) {
    return e.registeredCount || 0;
  }
  const isTeamEvent = e.type === 'team' || e.type === 'duo';
  const paidUsers = users.filter(u => {
    const detail = u.registrationDetails?.[e.id];
    return detail?.paymentStatus === 'paid';
  });

  if (isTeamEvent) {
    const teamCodes = new Set<string>();
    for (const u of paidUsers) {
      const code = u.registrationDetails?.[e.id]?.teamCode;
      if (code) {
        teamCodes.add(code);
      }
    }
    return teamCodes.size;
  } else {
    return paidUsers.length;
  }
}

/** Sum revenue across an array of events based on confirmed payments. */
export function totalRevenue(events: EventItem[], users?: UserSession[]): number {
  return (events || []).reduce(
    (sum, e) => sum + (e?.price || 0) * getPaidCount(e, users),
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
export function computeClubStats(events: EventItem[], users?: UserSession[]): ClubSummary[] {
  const defs: {
    id: string;
    name: string;
    category: string;
    iconKey: ClubSummary['iconKey'];
    pick: (e: EventItem) => boolean;
  }[] = [
    {
      id: 'council',
      name: 'Council',
      category: 'Student Council',
      iconKey: 'council',
      pick: e => (e.club || 'Council').toLowerCase().replace(/\s+/g, '') === 'council',
    },
    {
      id: 'marathi_mandal',
      name: 'Marathi Mandal',
      category: 'Cultural Club',
      iconKey: 'marathi_mandal',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'marathimandal',
    },
    {
      id: 'manthan',
      name: 'Manthan',
      category: 'Cultural Club',
      iconKey: 'manthan',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'manthan',
    },
    {
      id: 'nrityanation',
      name: 'Nrityanation',
      category: 'Dance Club',
      iconKey: 'nrityanation',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'nrityanation',
    },
    {
      id: 'debate_club',
      name: 'Debate Club',
      category: 'Literary Club',
      iconKey: 'debate_club',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'debateclub',
    },
    {
      id: 'green_club',
      name: 'Green Club',
      category: 'Social/Eco Club',
      iconKey: 'green_club',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'greenclub',
    },
    {
      id: 'rhythm_club',
      name: 'Rhythm Club',
      category: 'Music Club',
      iconKey: 'rhythm_club',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'rhythmclub' || (e.club || '').toLowerCase().replace(/\s+/g, '') === 'rhytmclub',
    },
    {
      id: 'drama_club',
      name: 'Drama Club',
      category: 'Dramatics Club',
      iconKey: 'drama_club',
      pick: e => (e.club || '').toLowerCase().replace(/\s+/g, '') === 'dramaclub',
    },
  ];


  const totalGross = totalRevenue(events, users);

  return defs.map(def => {
    const clubEvents = events.filter(def.pick);
    const gross = totalRevenue(clubEvents, users);
    const registrants = clubEvents.reduce(
      (sum, e) => sum + getPaidCount(e, users),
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