// Shared types for the admin panel.
// The real definitions live in app/lib/mockDb.ts (so the student app and the
// admin panel agree on shape). Re-exported here so admin-side imports stay
// scoped to `app/admin/...`.

import type {
  EventItem,
  UserSession,
  EventRegistrationDetail,
  Teammate,
  TimeSlot,
  TeamItem,
  Announcement,
} from '../../lib/mockDb';

export type {
  EventItem,
  UserSession,
  EventRegistrationDetail,
  Teammate,
  TimeSlot,
  TeamItem,
  Announcement,
};

/** Top-level admin tab identifiers. */
export type AdminTabId = 'events' | 'students' | 'registrations' | 'clubs' | 'settings';


/** Visual accent for KPI cards, pills, and section headers. */
export type AccentTone =
  | 'gold'
  | 'emerald'
  | 'rose'
  | 'sky'
  | 'violet'
  | 'zinc';

/** Filter shape for the Events tab. */
export interface EventFilters {
  search: string;
  category: 'all' | 'sports' | 'cultural';
  day: 0 | 1 | 2 | 3;
}

/** Filter shape for the Students tab. */
export interface StudentFilters {
  search: string;
}

/** Derived stats for a single club/cluster used by ClubsTab. */
export interface ClubSummary {
  id: string;
  name: string;
  category: string;
  iconKey: ClubIconKey;
  events: EventItem[];
  registrants: number;
  gross: number;
  clubShare: number;
  centralShare: number;
  percentOfTotal: number;
}

/** The handful of club icons the Clubs tab knows how to render. */
export type ClubIconKey =
  | 'council'
  | 'marathi_mandal'
  | 'manthan'
  | 'nrityanation'
  | 'debate_club'
  | 'green_club'
  | 'rhythm_club'
  | 'drama_club';