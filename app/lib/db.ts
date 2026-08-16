/**
 * app/lib/db.ts
 *
 * Data Access Layer — Compatibility Facade
 * 
 * Re-exports from dedicated domain modules under ./db, ./sync, and ./utils
 * to maintain 100% backward compatibility for all existing API routes and scripts.
 */

import { EventItem, UserSession, Announcement, TeamItem } from './mockDb';

// Re-export utility functions
export * from './utils/sanitize';

// Re-export cloud backup & synchronization
export * from './sync/supabase-sync';

// Re-export domain database modules
export * from './db/index';

// ── Legacy Compatibility Types & Exports ────────────────────────────────

export interface DbData {
  events: EventItem[];
  users: UserSession[];
  announcements?: Announcement[];
  teams?: TeamItem[];
  settings?: Record<string, any>;
}

/** @deprecated — PostgreSQL is primary. */
export async function syncLocalDbToSupabase(): Promise<void> {}

/** @deprecated — No longer used. */
export function shouldRealtimeSyncToCloud(): boolean {
  return false;
}